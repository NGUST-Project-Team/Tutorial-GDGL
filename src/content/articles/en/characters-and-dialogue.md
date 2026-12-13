---
title: Characters, properties, and dialogue
description: Declare characters, set display names and custom properties, use multi-string dialogue, and manage character lifetimes with delete.
pubDate: 2026-11-20
updatedDate: 2026-12-05
author: NGUST Project Team
category: usage
tags: [character, dialogue, syntax]
translationKey: characters-and-dialogue
locale: en
draft: false
featured: false
software: [gdgl-runtime, gdgl-commandset]
order: 4
---

Characters are the basic unit of a GDGL script. Every character has an identifier, an optional display name, and a freely extensible property table.

## Declaring a character

```gdgl
character alice
```

`character` is followed by an identifier. Identifiers may contain letters, digits, and underscores, but must start with a letter or underscore. Lowercase English names such as `alice`, `narrator`, or `teacher_01` are conventional.

The same identifier cannot be declared twice:

```gdgl
character alice
character alice  // error: already declared
```

## Setting a display name

```gdgl
character alice
alice named "Alice"
```

`named` stores the string in the character's `name` property. The runtime does not display it automatically; the command set or game reads it. The built-in `CommandSet` prints:

```text
[named] alice = Alice
```

A display name can be any string, including spaces, punctuation, and emoji. Calling `named` again overwrites the previous value.

## Custom properties

Use `'s` and `is` to assign properties:

```gdgl
alice's affection is 10
alice's mood is "happy"
alice's route is "true"
```

- Property names are up to you and need no declaration.
- Values can be integers or strings.
- Reassigning overwrites the previous value.
- Properties live in the symbol table and can be read by command handlers or the game.

From C#:

```csharp
using GDGL.Runtime;

var interpreter = new Interpreter();
interpreter.LoadFromString("""
character alice
alice's affection is 10
""");

if (interpreter.Symbols.TryGet("alice", out var symbol))
{
    Console.WriteLine(symbol.Properties["affection"]); // 10
}
```

> Assignments currently accept integer literals or strings. Expressions such as `alice's affection is alice's affection + 1` are not supported. Do arithmetic in a command handler or the game instead.

## Dialogue

Dialogue uses "character identifier + colon + string":

```gdgl
alice: "Hello."
alice: "How was your day?"
```

Multiple strings on the same line are joined with spaces:

```gdgl
alice: "I" "am" "happy."
```

Output:

```text
alice: I am happy.
```

This is useful for composing text, but every string must be on the same line.

## A complete scene

```gdgl
character narrator
character alice

narrator named "Narrator"
alice named "Alice"

alice's affection is 0
alice's mood is "neutral"

narrator: "After school, only two people remain in the classroom."
alice: "You haven't gone home yet?"
alice: "Want to walk together?"

alice's affection is 1
alice's mood is "happy"

alice: "Then it's settled."
```

## Deleting characters

```gdgl
delete alice
```

`delete` removes a character or image from the symbol table. Using `alice` afterward produces an "identifier must be declared" error. This is useful for flashbacks or exits, but usually it is better to keep the character and change properties.

`delete` cannot remove a `part`:

```gdgl
part start
delete start  // error: not a character or image
```

## Common errors

| Message | Cause |
|---|---|
| `Identifier 'alice' must be declared first` | Using a character before `character alice`. |
| `Identifier 'alice' has already been declared` | Declaring the same character twice. |
| `Identifier 'alice' is not a character or image` | Trying to delete a `part`. |
| Dialogue does not appear | Misspelled identifier or missing colon. |
| Property value has the wrong type | Integers and strings are distinct; convert when reading. |

## Next steps

- [Images and scenes](/en/articles/images-and-scene/): put sprites into the scene.
- [Branches and parts](/en/articles/branches-and-parts/): change dialogue based on choices.
- [Custom command sets](/en/articles/custom-command-set/): connect character properties to your UI.
