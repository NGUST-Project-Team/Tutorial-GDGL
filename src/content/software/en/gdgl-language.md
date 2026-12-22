---
title: GDGL Language
tagline: Lexer, parser, and AST
description: The language layer of GDGL. It defines tokens and AST nodes, implements the lexer and parser with Superpower, and executes nothing.
pubDate: 2026-10-22
updatedDate: 2026-12-08
author: NGUST Project Team
category: core
tags: [parser, lexer, syntax, dotnet]
translationKey: gdgl-language
locale: en
draft: false
featured: true
order: 2
version: 0.1.0
license: Apache-2.0
platforms:
  - .NET 8
  - .NET 10
repoUrl: https://github.com/NGUST-Project-Team/GDGL
docsUrl: https://github.com/NGUST-Project-Team/GDGL/blob/main/docs/AST.md
features:
  - Tokenizer and TokenListParser built with Superpower
  - Case-insensitive keywords while preserving identifier and string content
  - Single-line comments and LF, CRLF, or CR line endings
  - Complete AST output for the runtime or other tools
  - Newlines separate statements; indentation is insignificant
pros:
  - Language and runtime are separate, enabling syntax checks and editor tooling
  - Grammar rules are centralized and easy to extend
  - Superpower results report where parsing failed
  - No engine dependency, so unit testing is easy
cons:
  - Assignments currently accept only integer literals and strings
  - Newline-delimited syntax limits multi-line statements
  - Error messages are not localized yet
  - Some AST documentation may differ slightly from the parser
---

## Role

`GDGL.Language` defines the token types and AST nodes, and exposes two entry points:

- `Lexer.Build()` creates a Superpower `Tokenizer<TokenType>`.
- `Parser` turns a token list into an `ASTNode`.

This layer never executes commands and never touches files or the console. It only answers one question: **is this text a valid GDGL script?**

## Lexing

The lexer ignores spaces and tabs but keeps newlines. Keywords are matched case-insensitively and only as whole words, so `character1` remains an identifier rather than becoming `character` plus `1`.

| Category | Examples |
|---|---|
| Object types | `character`, `image`, `part` |
| Commands | `delete`, `load`, `from`, `place`, `at`, `show`, `hide` |
| Assignment | `named`, `is`, `'s` |
| Branching | `to`, `choose`, `textbar` |
| Literals | `"text"`, `42`, `-1` |
| Comments | `// to end of line` |

Strings use C-style quoting and support escapes such as `"He said: \"hello\""`. Comments only apply outside strings, so `//` inside a string is preserved.

## Parsing

The parser composes `TokenListParser` rules. Every statement ends with a newline; the final statement may omit it. Indentation and spacing do not affect the grammar.

```text
character alice
alice named "Alice"
alice's affection is 10
alice: "Hello" "How are you today?"
image bg_room
load bg_room from "res://bg/room.png"
place bg_room at 0 0
show bg_room
part start
choose "Stay" to stay "Leave" to leave
```

## Using the language layer directly

If you only need syntax validation, or want to interpret the AST yourself, use the language layer on its own:

```csharp
using GDGL.Language;

var tokenizer = Lexer.Build();
var tokens = tokenizer.Tokenize("character alice\nalice: \"Hello\"");

var parser = new Parser();
var result = parser.Parse(tokens);

if (!result.HasValue)
{
    Console.Error.WriteLine(result.FormatErrorMessageFragment());
    return;
}

Console.WriteLine(result.Value.GetType().Name); // StmtsNode
```

`TryTokenize` and `TryParse` provide the same information without throwing, which is useful in editors and tests.

## Grammar summary

| Statement | Form |
|---|---|
| Declaration | `character <id>`, `image <id>`, `part <id>` |
| Naming | `<character> named "<name>"` |
| Property | `<character>'s <property> is <integer or string>` |
| Dialogue | `<character>: "<text>" ["<text>" ...]` |
| Delete | `delete <character or image>` |
| Load image | `load <image> from "<path>"` |
| Place image | `place <image> at <x> <y>` |
| Display | `show <image>`, `show textbar` |
| Hide | `hide <image>`, `hide textbar` |
| Jump | `to <part>` |
| Choice | `choose "<text>" [to <part>] ...` |

> Parts of `docs/AST.md` are still evolving. `Parser.cs` is the source of truth; for example, `place` uses `at`, not `to`.

## Current limitations

- Assignments support integer literals and strings, not expressions such as `alice's affection is alice's affection + 1`.
- Statements are newline-delimited, making long expressions awkward.
- Dialogue can concatenate several strings, but they must be on the same line.
- `choose` options are strings, each optionally followed by `to <part>`.

These constraints keep the parser small and the runtime predictable. For richer computation, implement it in a command handler or in the game rather than expanding the script grammar.
