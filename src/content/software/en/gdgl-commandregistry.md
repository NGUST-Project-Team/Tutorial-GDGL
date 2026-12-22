---
title: GDGL CommandRegistry
tagline: Mapping command names to handlers
description: A registry that manages command handlers by name. Because the runtime depends only on this interface, you can swap in a CLI, a Godot implementation, or any custom command set.
pubDate: 2026-10-24
updatedDate: 2026-12-06
author: NGUST Project Team
category: extension
tags: [registry, extensibility, csharp, dotnet]
translationKey: gdgl-commandregistry
locale: en
draft: false
featured: true
order: 3
version: 0.1.0
license: Apache-2.0
platforms:
  - .NET 8
  - .NET 10
repoUrl: https://github.com/NGUST-Project-Team/GDGL
features:
  - Register commands by name with case-insensitive matching
  - Fixed and variadic registration methods
  - Missing commands warn and return null instead of aborting
  - Inspect the list of registered commands
  - Handlers receive a CommandContext with input and output
pros:
  - The runtime knows nothing about a game engine or rendering API
  - Swap entire command sets for CLI, editor previews, or the shipping game
  - The registry is small and easy to test
  - Handlers can return values for choices and state changes
cons:
  - No dependency injection or lifetime management
  - Duplicate command names throw immediately
  - Missing commands only log, which can hide typos
  - Handlers are synchronous; asynchronous presentation needs a wrapper
---

## Role

`GDGL.CommandRegistry` is the bridge between the runtime and real behavior. While executing a script, the runtime does exactly one thing:

```csharp
registry.Execute(commandName, context, arguments);
```

Whether `say` prints to the console, updates a Godot `RichTextLabel`, or sends data to a remote player is entirely up to the registered handler. That is what keeps GDGL engine-agnostic.

## Basic usage

```csharp
using GDGL.CommandRegistry;
using GDGL.Runtime;

var registry = new CommandRegistry();

registry.Register("say", (context, arguments) =>
{
    var speaker = arguments[0];
    var message = string.Join(" ", arguments.Skip(1));
    context.Output.WriteLine($"{speaker}: {message}");
    return null;
});

var interpreter = new Interpreter(registry);
interpreter.LoadFromString("""
character alice
alice: "Hello" "world"
""");
interpreter.Run();
```

## Handler signature

```csharp
public delegate object? CommandHandler(
    CommandContext context,
    IReadOnlyList<object?> arguments
);
```

- `context.Output` is a `TextWriter`, defaulting to `Console.Out`.
- `context.Input` is a `TextReader`, defaulting to `Console.In`.
- `arguments` are assembled by the runtime. For `say`, that means the speaker followed by every string.
- The return value goes back to the runtime. `choose` treats it as an option index.

## Register vs. RegisterVariadic

Both add a command to the same table. The distinction is semantic:

- `Register` is for commands with a fixed argument shape.
- `RegisterVariadic` signals that the argument count varies, as with `say` and `choose`.

The runtime does not validate argument counts, so handlers should check `arguments.Count` and throw `CommandException` when something is wrong.

## Custom choice command

`choose` is special. If a handler returns `null`, the runtime enters `WaitInput` and waits for `SelectChoice(index)`. If it returns an integer, that option is applied immediately.

```csharp
registry.RegisterVariadic("choose", (context, arguments) =>
{
    for (var i = 0; i < arguments.Count; i++)
    {
        context.Output.WriteLine($"{i + 1}. {arguments[i]}");
    }

    var input = context.Input.ReadLine();
    return int.TryParse(input, out var selected)
        ? Math.Clamp(selected - 1, 0, arguments.Count - 1)
        : 0;
});
```

The return value is a **zero-based index**. Converting the player's one-based number above is the least surprising approach.

## Inspection and errors

```csharp
if (registry.TryGet("say", out var command))
{
    Console.WriteLine(command.Name);
}
```

- Registering the same name twice throws `CommandException`.
- Executing an unregistered command writes a warning and returns `null`. The script keeps running, but typos can go unnoticed; watch the log during development.
- Names are case-insensitive: `Say` and `say` are the same command.

## Design guidance

1. Keep handlers short and move real game logic into services or nodes.
2. Return `null` when a command needs animation or player input, then continue from the host.
3. Never touch Godot nodes from another thread; marshal results back to the main thread.
4. Use `CommandException` for expected script errors so the host can handle them consistently.

## Compared with CommandSet

`GDGL.CommandSet` is a ready-made implementation of every standard command that prints text, suitable for CLI use and tests. `CommandRegistry` is the interface itself. In a real game you will usually register a game-specific command set rather than using CommandSet directly.
