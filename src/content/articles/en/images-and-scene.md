---
title: Images, scenes, and the text bar
description: Build a GalGame scene with image, load, place, show, hide, and textbar — and understand why GDGL issues commands but never loads files itself.
pubDate: 2026-11-26
updatedDate: 2026-12-04
author: NGUST Project Team
category: usage
tags: [image, scene, textbar, syntax]
translationKey: images-and-scene
locale: en
draft: false
featured: false
software: [gdgl-runtime, gdgl-commandset]
order: 5
---

A GDGL scene is made of images and a text bar. Images can be backgrounds, sprites, or UI elements; the text bar is the dialogue box. This chapter puts character dialogue into a complete scene.

## Declaring images

```gdgl
image bg_room
image alice_sprite
```

`image` is followed by an identifier with the same rules as `character`. Images and characters share one namespace, so names must be unique.

## Loading images

```gdgl
load bg_room from "res://bg/room.png"
```

`load` takes a declared `image`, the keyword `from`, and a string path. **GDGL never opens the file**; the path is just an argument for the command set. The built-in `CommandSet` prints it, while your game can pass it to `ResourceLoader`.

Any path format works:

```gdgl
load bg_room from "res://bg/room.png"
load alice_sprite from "user://characters/alice_happy.webp"
load ui_frame from "https://example.com/ui/frame.png"
```

Whether URLs, absolute paths, or archives are supported is entirely up to your command set.

## Placing images

```gdgl
place bg_room at 0 0
place alice_sprite at 320 180
```

`place` uses `at` followed by two integers. Negative coordinates are allowed:

```gdgl
place alice_sprite at -120 40
```

GDGL does not define the origin or units. They might be pixels, Godot region coordinates, or your own virtual canvas. Interpret them consistently in the command set.

## Showing and hiding

```gdgl
show bg_room
hide alice_sprite
show textbar
hide textbar
```

`show` and `hide` work on images or on `textbar`. `textbar` is a reserved keyword representing the dialogue box and needs no declaration.

A typical scene flow:

1. `load` the background.
2. `show` and `place` it.
3. Load, place, and show the character sprite.
4. `show textbar`.
5. Play dialogue.

## Complete example

```gdgl
character alice
alice named "Alice"

image bg_room
image alice_sprite

load bg_room from "res://bg/room.png"
place bg_room at 0 0
show bg_room

load alice_sprite from "res://characters/alice_happy.png"
place alice_sprite at 360 160
show alice_sprite

show textbar

alice: "This is our classroom."
alice: "This is where the story begins."

hide alice_sprite
hide textbar

load bg_room from "res://bg/rooftop.png"
place bg_room at 0 0

show textbar
alice: "Let's meet on the rooftop after school."
```

## Cleaning up

Images can be deleted like characters:

```gdgl
delete alice_sprite
```

After deletion the identifier can no longer be used. If you only want to stop showing it, use `hide` instead.

## Common errors

| Message | Cause |
|---|---|
| `Identifier 'bg_room' must be declared first` | Missing `image bg_room`. |
| `Identifier 'bg_room' must be of type image` | Using a `character` as an image. |
| `Identifier 'bg_room' has already been declared` | Declaring the same image twice. |
| The image does not appear | You loaded but never showed it, or the command set does not implement loading. |
| The image is in the wrong place | Coordinate units are defined by the command set. |

## Design note

The runtime only checks that an identifier exists and has the right type. It does not track whether loading actually succeeded. If a `load` handler fails, throw `CommandException` or record the error, otherwise the script continues until `show` exposes the problem.

## Next steps

- [Branches and parts](/en/articles/branches-and-parts/): make scenes react to choices.
- [Custom command sets](/en/articles/custom-command-set/): connect `load` and `place` to Godot.
- [Godot integration](/en/articles/godot-integration/): a complete engine-side example.
