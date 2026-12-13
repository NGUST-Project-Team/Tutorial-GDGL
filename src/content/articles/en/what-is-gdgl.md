---
title: 'What is GDGL? A scripting language built for GalGames'
description: GDGL (Godot GalGame Language) is a scripting language designed for GalGame scripts. This article covers its design philosophy, four core modules, and the problems it does and does not solve.
pubDate: 2026-11-02
updatedDate: 2026-12-10
author: NGUST Project Team
category: getting-started
tags: [overview, galgame, architecture, dotnet]
translationKey: what-is-gdgl
locale: en
draft: false
featured: true
software: [gdgl-runtime, gdgl-language, gdgl-commandregistry, gdgl-commandset]
order: 1
---

A GalGame script is mostly dialogue, character expressions, background changes, and branching choices. You can write all of that directly in C# or GDScript, but as the story grows, code and prose become hard to maintain separately.

GDGL (Godot GalGame Language, also called GDG Language) exists to separate **what the script looks like** from **what the script does at runtime**, so writers and programmers can each focus on their part.

## Why a dedicated scripting language

A typical GalGame scene needs to:

- Declare characters and set display names.
- Load backgrounds and sprites, then position them.
- Show or hide the text bar.
- Jump to different parts based on player choices.
- Trigger voice, sound effects, or animation at specific moments.

If all of that is code, the script becomes a long list of function calls. GDGL aims to keep the script readable as a script:

```gdgl
character alice
alice named "Alice"

image bg_room
load bg_room from "res://bg/room.png"
show bg_room

alice: "Welcome back."
alice: "How was your day?"
```

This text can be parsed into an AST by the lexer and parser, then executed by the runtime. Where the background appears and what the dialogue box looks like is up to the command set.

## Four modules with one responsibility each

GDGL deliberately separates functionality into four modules:

| Module | Responsible for | Not responsible for |
|---|---|---|
| [GDGL.Language](/en/software/gdgl-language/) | Tokens, AST, lexer, parser | Executing anything |
| [GDGL.Runtime](/en/software/gdgl-runtime/) | State machine, symbol table, interpreter | Parsing or rendering |
| [GDGL.CommandRegistry](/en/software/gdgl-commandregistry/) | Mapping command names to handlers | Deciding how a command looks |
| [GDGL.CommandSet](/en/software/gdgl-commandset/) | Implementing standard commands | Being a production UI layer |

The key property is that **the runtime depends only on the command registry**. You can run scripts in a console with the built-in command set, or register a Godot-specific set so the same script drives a real game.

## A minimal example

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

Output:

```text
[character] alice
[named] alice = Alice
alice: Hello!
```

For the full setup, continue with [Installation](/en/articles/installation/) and [Your first script](/en/articles/first-script/).

## Design principles

1. **Language and execution are separate**: the language layer only produces an AST.
2. **Engine-agnostic**: the runtime does not reference Godot or assume any rendering API.
3. **Commands are replaceable**: the registry adapts one script to a CLI, an editor, or a game.
4. **Static and predictable**: no database, no background service, execution driven by a state machine.
5. **Minimal dependencies**: the core needs only .NET and Superpower.

## Who it is for

- Developers who want to validate GalGame script flow quickly.
- Godot projects that want to move scripts out of code.
- People learning interpreter, parser, and state-machine design.
- Teams that want text-based automated tests for story branches.

## What it is not

GDGL is not a complete game framework. It has no renderer, save format, voice manager, or editor. Those belong in a command set or the game itself. The current grammar also has no expressions, so nontrivial arithmetic belongs in command handlers.

If you want an engine that lets you build a visual novel immediately, GDGL is not that. If you want a lightweight, embeddable, understandable script execution layer, it is a good starting point.

## Next steps

- [Installation](/en/articles/installation/): create a runnable console project.
- [Your first script](/en/articles/first-script/): start with characters and dialogue.
- [Custom command sets](/en/articles/custom-command-set/): connect GDGL to your game.
