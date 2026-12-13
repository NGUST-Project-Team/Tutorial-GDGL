---
title: 'Branches and parts: multi-route stories with part, to, and choose'
description: Learn GDGL part labels, jumps, and choices, and how a game can take over player input with SelectChoice.
pubDate: 2026-12-02
updatedDate: 2026-12-08
author: NGUST Project Team
category: usage
tags: [branch, part, choose, state]
translationKey: branches-and-parts
locale: en
draft: false
featured: false
software: [gdgl-runtime, gdgl-commandset, gdgl-commandregistry]
order: 6
---

Choices are central to GalGame storytelling. GDGL uses `part` for labels, `to` for jumps, and `choose` for options. Together they form the branch structure of a script.

## Declaring parts

```gdgl
part start
part route_a
part route_b
```

`part` declares a jump target. The runtime scans every `part` while loading, so you can jump to a label before it is declared:

```gdgl
to ending

part ending
```

Part names must be unique within a script. Duplicates throw "part has already been declared".

## Jumping

```gdgl
to route_a
```

`to` moves execution to the statement after `route_a`. It does not execute the `part route_a` declaration itself, avoiding a duplicate declaration.

If the target does not exist, the runtime throws "part not found". This check happens when `to` or `choose` executes, not at load time.

## Choices

The simplest form has text only:

```gdgl
choose "Sure" "No thanks"
```

After the player chooses, execution continues with the next statement.

Add `to` to jump to different parts:

```gdgl
choose "Take a walk" to walk "Maybe later" to stay
```

- Each option is a string.
- `to` belongs to the option, not a separate statement.
- There is no limit on the number of options.
- An option without `to` continues to the next line.

## How choices return

A `choose` handler has two ways to respond:

1. **Return an integer**: the runtime applies that option index immediately.
2. **Return `null`**: the runtime enters `WaitInput` and waits for `SelectChoice(index)`.

Indices are **zero-based**. With three options, the indices are 0, 1, and 2.

### Synchronous console implementation

```csharp
registry.RegisterVariadic("choose", (context, arguments) =>
{
    for (var i = 0; i < arguments.Count; i++)
    {
        context.Output.WriteLine($"{i}. {arguments[i]}");
    }

    while (true)
    {
        var line = context.Input.ReadLine();
        if (int.TryParse(line, out var index)
            && index >= 0
            && index < arguments.Count)
        {
            return index;
        }

        context.Output.WriteLine("Enter a valid index.");
    }
});
```

### Asynchronous game implementation

In Godot you do not want the script blocked on `ReadLine`. Return `null` instead and call `SelectChoice` from the button handler:

```csharp
registry.RegisterVariadic("choose", (_, _) => null);

// From a UI button:
interpreter.SelectChoice(selectedIndex);
```

The interpreter stays in `WaitInput` until you make a selection.

## Complete two-route example

```gdgl
character alice
alice named "Alice"

part start
alice: "Do you have time after school?"

choose "Take a walk" to walk "Maybe later" to stay

part walk
alice: "Great, I know a beautiful path."
alice: "Let's go!"

to ending

part stay
alice: "No problem. Next time."
alice: "Get some rest."

part ending
alice: "See you tomorrow."
```

Execution flow:

1. Start at `part start`.
2. Play the dialogue.
3. Execute `choose` and wait for input.
4. Jump to `walk` or `stay`.
5. `walk` ends with `to ending`; `stay` falls through to `ending`.
6. Play the ending and finish.

## Running in a game loop

```csharp
while (interpreter.State.State == ExecutionState.Ready
    || interpreter.State.State == ExecutionState.Running)
{
    interpreter.Step();

    if (interpreter.IsWaitingForChoice)
    {
        ShowChoiceButtons(interpreter.PendingOptions!);
        break;
    }
}
```

After the player chooses:

```csharp
interpreter.SelectChoice(index);
```

Then resume the loop. Never call `Step()` while in `WaitInput` or `Pause`; it throws.

## Common errors

| Message | Cause |
|---|---|
| `Part 'route_a' has already been declared` | Duplicate `part` name. |
| `Part 'route_a' not found` | A `to` or `choose` target is missing or misspelled. |
| `Option index out of range` | The returned index is below 0 or above the option count. |
| The script stops | `choose` returned `null` but nothing called `SelectChoice`. |
| The wrong route is chosen | Indices are zero-based, not one-based. |

## Design guidance

- Use meaningful names such as `route_alice_good` or `ending_true`, not `a`, `b`, `c`.
- Put shared endings in one part and jump to them.
- With many routes, adopt a convention like `route_<character>_<result>`.
- In a real game, prefer returning `null` from `choose` and let the UI own input.

## Next steps

- [Custom command sets](/en/articles/custom-command-set/): implement your own `choose` and other commands.
- [Godot integration](/en/articles/godot-integration/): turn options into buttons in a Godot scene.
