---
title: Using GDGL in Godot 4
description: Connect GDGL's runtime and command set to a Godot 4 .NET project, display dialogue with nodes, load backgrounds, and handle choices with buttons.
pubDate: 2026-12-10
updatedDate: 2026-12-12
author: NGUST Project Team
category: advanced
tags: [godot, integration, csharp, choose]
translationKey: godot-integration
locale: en
draft: false
featured: false
software: [gdgl-runtime, gdgl-commandregistry]
order: 8
---

GDGL is named after Godot GalGame Language, but the core does not reference Godot. To use it in Godot 4, build a command layer that translates GDGL commands into node operations. This article builds a minimal runner.

## Requirements

- Godot 4.x .NET.
- A buildable C# project (Godot generates the `.csproj`).
- A GDGL project reference or assembly.

In addition to installing the `GDGL` (`v0.1.0`) NuGet package, you can also keep the repository outside your project and add a project reference if you want to build from source:

```xml
<ItemGroup>
  <ProjectReference Include="..\GDGL\src\GDGL\GDGL.csproj" />
</ItemGroup>
```

Godot compiles project references during export, but make sure the target framework matches the .NET version used by Godot.

## Scene structure

Create a scene with:

```text
GdglRunner (Node)
├── UI (CanvasLayer)
│   ├── Background (TextureRect)
│   ├── TextBar (PanelContainer)
│   │   └── Dialogue (RichTextLabel)
│   └── Choices (VBoxContainer)
```

Drag `Background`, `TextBar`, `Dialogue`, and `Choices` into the runner's exported fields.

## Runner code

```csharp
using System.Linq;
using GDGL.CommandRegistry;
using GDGL.Runtime;
using Godot;

public partial class GdglRunner : Node
{
    [Export] public TextureRect Background;
    [Export] public Control TextBar;
    [Export] public RichTextLabel Dialogue;
    [Export] public VBoxContainer Choices;

    private readonly Interpreter _interpreter = new();
    private bool _waitingForAdvance;

    public override void _Ready()
    {
        RegisterCommands();
        _interpreter.LoadFromFile("res://scripts/chapter1.gdgl");
        StepOnce();
    }

    public override void _Process(double delta)
    {
        if (_waitingForAdvance || _interpreter.IsWaitingForChoice)
        {
            return;
        }

        if (_interpreter.State.State is ExecutionState.Ready or ExecutionState.Running)
        {
            StepOnce();
        }
    }

    private void StepOnce()
    {
        _interpreter.Step();

        if (_interpreter.IsWaitingForChoice)
        {
            ShowChoices();
        }
    }

    private void RegisterCommands()
    {
        var registry = _interpreter.Registry;

        registry.Register("character", (_, _) => null);
        registry.Register("image", (_, _) => null);
        registry.Register("part", (_, _) => null);
        registry.Register("to", (_, _) => null);

        registry.Register("named", (_, arguments) =>
        {
            GD.Print($"{arguments[0]} display name: {arguments[1]}");
            return null;
        });

        registry.RegisterVariadic("say", (_, arguments) =>
        {
            var speaker = arguments[0]?.ToString() ?? "unknown";
            var text = string.Join(" ", arguments.Skip(1));
            Dialogue.Text = $"{speaker}: {text}";
            TextBar.Visible = true;
            _waitingForAdvance = true;
            return null;
        });

        registry.Register("load", (_, arguments) =>
        {
            var path = arguments[1]?.ToString() ?? "";
            Background.Texture = ResourceLoader.Load<Texture2D>(path);
            return null;
        });

        registry.Register("place", (_, arguments) =>
        {
            Background.Position = new Vector2(
                (int)arguments[1]!,
                (int)arguments[2]!
            );
            return null;
        });

        registry.Register("show", (_, arguments) =>
        {
            var target = arguments[0]?.ToString();
            if (target == "textbar")
            {
                TextBar.Visible = true;
            }
            else
            {
                Background.Visible = true;
            }
            return null;
        });

        registry.Register("hide", (_, arguments) =>
        {
            var target = arguments[0]?.ToString();
            if (target == "textbar")
            {
                TextBar.Visible = false;
            }
            else
            {
                Background.Visible = false;
            }
            return null;
        });

        registry.RegisterVariadic("choose", (_, arguments) =>
        {
            ClearChoices();

            for (var i = 0; i < arguments.Count; i++)
            {
                var index = i;
                var button = new Button
                {
                    Text = arguments[i]?.ToString() ?? $"Option {i + 1}",
                };
                button.Pressed += () => OnChoicePressed(index);
                Choices.AddChild(button);
            }

            Choices.Visible = true;
            return null;
        });
    }

    private void ShowChoices()
    {
        Choices.Visible = true;
    }

    private void OnChoicePressed(int index)
    {
        Choices.Visible = false;
        ClearChoices();
        _interpreter.SelectChoice(index);
    }

    private void ClearChoices()
    {
        foreach (var child in Choices.GetChildren())
        {
            child.QueueFree();
        }
    }

    public override void _UnhandledInput(InputEvent @event)
    {
        if (_waitingForAdvance && @event.IsActionPressed("ui_accept"))
        {
            _waitingForAdvance = false;
        }
    }
}
```

## How it works

1. `_Ready` registers commands and loads the script.
2. `StepOnce` executes one statement.
3. `say` updates the `RichTextLabel` and sets `_waitingForAdvance`, pausing `_Process`.
4. Pressing the accept action clears the flag and execution continues next frame.
5. `choose` creates buttons and returns `null`, so the runtime enters `WaitInput`.
6. Pressing a button calls `SelectChoice(index)`, jumping to the matching part.

## Display names and character properties

The example only prints `named`. In a real project, store the data:

```csharp
private readonly Dictionary<string, string> _displayNames = new();

registry.Register("named", (_, arguments) =>
{
    var id = arguments[0]?.ToString() ?? "";
    var name = arguments[1]?.ToString() ?? id;
    _displayNames[id] = name;
    return null;
});
```

Look it up in `say`:

```csharp
var speakerId = arguments[0]?.ToString() ?? "unknown";
var speaker = _displayNames.GetValueOrDefault(speakerId, speakerId);
```

Character properties are available through `_interpreter.Symbols`, or you can keep them in your own command set.

## Saving and loading

The symbol table holds character and image properties, which is enough for a simple save:

```csharp
public Godot.Collections.Dictionary SaveSymbols()
{
    var data = new Godot.Collections.Dictionary();

    foreach (var symbol in _interpreter.Symbols.Symbols)
    {
        var properties = new Godot.Collections.Dictionary();
        foreach (var (key, value) in symbol.Properties)
        {
            properties[key] = value?.ToString() ?? "";
        }
        data[symbol.Name] = properties;
    }

    return data;
}
```

On load, reload the script and jump to a saved part. GDGL has no built-in save format; that design belongs to the game.

## Things to watch out for

- **Never block the main thread**: when `choose` returns `null`, let the runtime wait instead of using `Thread.Sleep`.
- **Asynchronous loading**: `ResourceLoader.Load` can stutter in a real project. Load in the background and continue when ready.
- **Thread safety**: Godot nodes are main-thread only. Use `CallDeferred` if a command originates elsewhere.
- **No official Godot addon**: integration requires your own command set; the core will not create nodes.
- **Error handling**: script errors put the runtime in `Failed`. Show the error and offer a reload.

## Next steps

- [Custom command sets](/en/articles/custom-command-set/): a deeper command-set design.
- [GDGL Runtime API](/en/software/gdgl-runtime/): the state machine and execution flow.
- [GDGL source code](https://github.com/NGUST-Project-Team/GDGL): implementation and tests.
