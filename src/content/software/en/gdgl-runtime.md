---
title: GDGL Runtime
tagline: State machine, symbol table, and interpreter
description: The execution core of GDGL. It turns an AST into commands, tracks symbols and position, and dispatches work through the CommandRegistry.
pubDate: 2026-10-20
updatedDate: 2026-12-10
author: NGUST Project Team
category: core
tags: [runtime, interpreter, state, dotnet]
translationKey: gdgl-runtime
locale: en
draft: false
featured: true
order: 1
version: 0.1.0
license: Apache-2.0
platforms:
  - .NET 8
  - .NET 10
repoUrl: https://github.com/NGUST-Project-Team/GDGL
docsUrl: https://github.com/NGUST-Project-Team/GDGL/tree/main/docs
features:
  - Executes StmtsNode input one statement at a time
  - Built-in state machine with running, paused, waiting, and jump states
  - Symbol table for characters, images, and parts
  - Dispatches every command through CommandRegistry with no engine dependency
  - Step, Run, and SelectChoice APIs for embedding in a game loop
pros:
  - Completely decoupled from Godot or any other engine
  - Small state-machine surface makes pausing, saving, and branching straightforward
  - Missing commands log a warning instead of crashing the script
  - Part labels are collected before execution, so jumps can target later declarations
cons:
  - No rendering, audio, or file loading
  - Execution is synchronous; asynchronous presentation must be wrapped
  - User-defined expressions are not supported yet
  - Error messages are primarily written in Chinese
---

## Role

`GDGL.Runtime` is the execution core of the language. It takes a `StmtsNode` produced by `GDGL.Language`, builds a state machine and a symbol table, and executes statements in order. Whenever it encounters a command, it does not touch the screen directly. Instead it hands the command name and arguments to `CommandRegistry`, where your handlers decide what actually happens.

The runtime does not:

- Read script files (the caller chooses strings, files, or another source).
- Parse syntax (that belongs to `GDGL.Language`).
- Render dialogue, load images, or play audio (that belongs to `GDGL.CommandSet` or your game code).

## Execution flow

1. `LoadFromString` or `LoadFromFile` receives the script.
2. The runtime invokes the lexer and parser to produce a `StmtsNode`.
3. All `part` declarations are collected into a label table.
4. `Run` or `Step` executes statements and dispatches commands.
5. When `choose` returns `null`, the runtime enters `WaitInput` and waits for the host to select an option.

## Quick start

```csharp
using GDGL.CommandSet;
using GDGL.Runtime;

var interpreter = new Interpreter();
CommandSet.Register(interpreter.Registry);

interpreter.LoadFromString("""
character alice
alice named "Alice"
alice: "Welcome back."
""");

interpreter.Run();
```

With `CommandSet` registered, the output is:

```text
[character] alice
[named] alice = Alice
alice: Welcome back.
```

## Common API

| Member | Purpose |
|---|---|
| `LoadFromString(string)` | Loads a script from a string and resets symbols and labels. |
| `LoadFromFile(string)` | Loads a script from a file. |
| `Run()` | Executes until completion, a choice, or a pause. |
| `Step()` | Executes one statement, ideal for a game loop. |
| `Pause()` / `Continue()` | Pauses and resumes execution. |
| `SelectChoice(int)` | Selects a pending option using a zero-based index. |
| `Reset()` | Clears state and returns to the start of the script. |
| `State` | The current state machine; `State.State` is the `ExecutionState`. |
| `Symbols` | The current symbol table, useful for saves and debugging. |
| `IsWaitingForChoice` | Whether the runtime is waiting for a choice. |
| `PendingOptions` | The options currently waiting for input. |

## States

| State | Meaning |
|---|---|
| `Idle` | No script has been loaded. |
| `Ready` | Loaded and ready to run. |
| `Running` | Executing a statement. |
| `WaitInput` | Waiting for a `choose` result. |
| `Pause` | Paused. |
| `Completed` | The script finished. |
| `Failed` | An exception occurred. |

Calling `Step()` while in `WaitInput` or `Pause` throws. Check `IsWaitingForChoice` and `State` before stepping. This is the most important detail when integrating GDGL with Godot.

## Relationship to other modules

- [`GDGL.Language`](/en/software/gdgl-language/) produces the AST and executes nothing.
- [`GDGL.CommandRegistry`](/en/software/gdgl-commandregistry/) maps command names to handlers.
- [`GDGL.CommandSet`](/en/software/gdgl-commandset/) is a ready-made command-line command set for tests and prototypes, not a game presentation layer.

## Trade-offs

The runtime is deliberately synchronous and dependency-free. It can run in a CLI, a unit test, or a game engine, but presentation, voice playback, and animation timing must be implemented by the command set. For asynchronous sequences, return `null` from a command so the runtime waits, then call `Continue()` or `SelectChoice()` when the host is ready.
