---
title: GDGL CommandSet
tagline: The built-in command-line command set
description: GDGL's standard command implementation for testing scripts in a console, debugging, and prototyping. It is not a presentation layer for a shipping game.
pubDate: 2026-10-26
updatedDate: 2026-12-06
author: NGUST Project Team
category: extension
tags: [cli, commandset, testing, dotnet]
translationKey: gdgl-commandset
locale: en
draft: false
featured: true
order: 4
version: 0.1.0
license: Apache-2.0
platforms:
  - .NET 8
  - .NET 10
repoUrl: https://github.com/NGUST-Project-Team/GDGL
features:
  - Registers every standard GDGL command in one call
  - Prints characters, images, parts, assignments, and choices as text
  - Reads choice numbers from standard input
  - Runs example scripts directly with Interpreter
  - Useful for unit tests, CI, and quick prototypes
pros:
  - Run complete scripts without a game engine
  - Plain output is easy to assert in tests
  - A readable reference implementation for custom command sets
  - Registration is a single CommandSet.Register call
cons:
  - Text only; no graphics, audio, or animation
  - Very basic choice input
  - All handlers are synchronous
  - Not suitable as-is for a production game
---

## Role

`GDGL.CommandSet` is a standard command set targeting the console. It implements every GDGL command as text output, so you can validate script logic before writing any game code.

```csharp
using GDGL.CommandSet;
using GDGL.Runtime;

var interpreter = new Interpreter();
CommandSet.Register(interpreter.Registry);
interpreter.LoadFromString("""
character alice
alice named "Alice"
alice: "Hello!"
""");
interpreter.Run();
```

## Command behavior

| Syntax | Output |
|---|---|
| `character alice` | `[character] alice` |
| `image bg_room` | `[image] bg_room` |
| `part start` | `[part] start` |
| `alice named "Alice"` | `[named] alice = Alice` |
| `alice's affection is 10` | `[set] alice.affection = 10` |
| `alice: "Hello"` | `alice: Hello` |
| `delete alice` | `[delete] alice` |
| `load bg_room from "res://bg/room.png"` | `[load] bg_room from res://bg/room.png` |
| `place bg_room at 0 0` | `[place] bg_room to 0 0` |
| `show bg_room` / `hide bg_room` | `[show] bg_room` / `[hide] bg_room` |
| `show textbar` | `[show] textbar` |
| `to start` | `[jump] start` |
| `choose "A" to route_a "B" to route_b` | Lists options and reads a number |

## Complete example

```csharp
using GDGL.CommandSet;
using GDGL.Runtime;

var interpreter = new Interpreter(
    null,
    Console.Out,
    new StringReader("1\n")
);

CommandSet.Register(interpreter.Registry);

interpreter.LoadFromString("""
character alice
alice named "Alice"

part start
alice: "Want to take a walk?"

choose "Sure" to walk "Maybe later" to stay

part walk
alice: "Great!"

part stay
alice: "No problem. Next time."
""");

interpreter.Run();
```

The `Interpreter` constructor accepts a `TextWriter` and a `TextReader`, making it easy to feed deterministic input in tests.

## Choice input

The `choose` command lists options and reads one line from `context.Input`. For tests, pass `new StringReader("1\n")` to select the first option automatically.

If no `choose` command is registered, the runtime selects the first option by default. That makes non-interactive execution possible.

## Why it is not a game layer

Every handler in CommandSet only calls `Console.WriteLine`. It cannot:

- Display dialogue in a `RichTextLabel`.
- Load images or play voice lines.
- Wait for an animation.
- Provide clickable choice buttons.
- Persist save data.

A real game registers its own commands through `CommandRegistry`, or borrows the structure of CommandSet while replacing output with Godot node operations. CommandSet's value is that it is a complete, runnable, easy-to-read reference.
