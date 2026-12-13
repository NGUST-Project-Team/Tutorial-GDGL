---
title: 圖片、場景與文字列
description: 使用 image、load、place、show、hide 與 textbar 建立 GalGame 場景，並理解 GDGL 只負責下指令、不負責實際載入圖片。
pubDate: 2026-11-26
updatedDate: 2026-12-04
author: NGUST Project Team
category: usage
tags: [image, scene, textbar, syntax]
translationKey: images-and-scene
locale: zh-tw
draft: false
featured: false
software: [gdgl-runtime, gdgl-commandset]
order: 5
---

GDGL 的場景由圖片與文字列組成。圖片可以是背景、立繪或 UI 元件；文字列則是對話框本身。這一章會把角色對話放進一個完整的場景。

## 宣告圖片

```gdgl
image bg_room
image alice_sprite
```

`image` 後面接識別字，規則與 `character` 相同。圖片與角色共用同一個命名空間，因此不能有相同名稱。

## 載入圖片

```gdgl
load bg_room from "res://bg/room.png"
```

`load` 需要一個已宣告的 `image`，後面接 `from` 與字串路徑。**GDGL 不會自己開啟檔案**；路徑只是傳給指令集的參數。內建的 `CommandSet` 會把它印出來，你的遊戲則可以拿它去呼叫 `ResourceLoader`。

這代表你可以使用任何格式的路徑：

```gdgl
load bg_room from "res://bg/room.png"
load alice_sprite from "user://characters/alice_happy.webp"
load ui_frame from "https://example.com/ui/frame.png"
```

是否支援網路路徑、絕對路徑或壓縮檔，完全取決於指令集的實作。

## 放置圖片

```gdgl
place bg_room at 0 0
place alice_sprite at 320 180
```

`place` 使用 `at`，後面接兩個整數座標。座標可以是負數：

```gdgl
place alice_sprite at -120 40
```

GDGL 不規定座標原點或單位。它們可能是像素、Godot 的區域座標，或你自己定義的虛擬畫布座標。請在指令集裡統一解釋。

## 顯示與隱藏

```gdgl
show bg_room
hide alice_sprite
show textbar
hide textbar
```

`show` 與 `hide` 可以作用在圖片或 `textbar` 上。`textbar` 是保留關鍵字，代表對話框，不需要宣告。

常見的場景流程是：

1. `load` 背景。
2. `show` 背景並 `place`。
3. 載入、放置並顯示角色立繪。
4. 顯示 `textbar`。
5. 播放對話。

## 完整範例

```gdgl
character alice
alice named "愛麗絲"

image bg_room
image alice_sprite

load bg_room from "res://bg/room.png"
place bg_room at 0 0
show bg_room

load alice_sprite from "res://characters/alice_happy.png"
place alice_sprite at 360 160
show alice_sprite

show textbar

alice: "這裡就是我們的教室。"
alice: "從今天開始，這裡就是故事開始的地方。"

hide alice_sprite
hide textbar

load bg_room from "res://bg/rooftop.png"
place bg_room at 0 0

show textbar
alice: "放學後，我們在屋頂上見。"
```

## 清除場景

圖片可以像角色一樣刪除：

```gdgl
delete alice_sprite
```

刪除後，該識別字就不能再使用。若只是暫時不想顯示，使用 `hide` 即可，不需要刪除。

## 常見錯誤

| 訊息 | 原因 |
|---|---|
| `識別字 'bg_room' 必須先被宣告` | 忘記 `image bg_room`。 |
| `識別字 'bg_room' 的型別必須是 image` | 把 `character` 當成圖片使用。 |
| `識別字 'bg_room' 已經被宣告過了` | 重複宣告同一張圖片。 |
| 圖片沒有出現 | 只 `load` 而沒有 `show`，或指令集沒有實作載入。 |
| 位置不正確 | 座標單位由指令集決定，請確認換算方式。 |

## 設計提醒

Runtime 只會檢查「識別字是否已宣告」與「型別是否正確」，不會追蹤圖片是否真的載入成功。若 `load` 的處理函式失敗，請在指令集裡拋出 `CommandException`，或自行記錄錯誤狀態，否則腳本會繼續執行，直到 `show` 時才發現問題。

## 下一步

- [分支與段落](/zh-tw/articles/branches-and-parts/)：讓場景依照選擇改變。
- [自訂指令集](/zh-tw/articles/custom-command-set/)：把 `load` 與 `place` 接到 Godot。
- [Godot 整合](/zh-tw/articles/godot-integration/)：完整的引擎端範例。
