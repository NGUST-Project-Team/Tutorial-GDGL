---
title: GDGL CommandSet
tagline: 現成的命令列指令集
description: GDGL 內建的標準指令集實作，適合在 Console 中測試腳本、除錯與製作原型，不適合作為正式遊戲的畫面層。
pubDate: 2026-10-26
updatedDate: 2026-12-06
author: NGUST Project Team
category: extension
tags: [cli, commandset, testing, dotnet]
translationKey: gdgl-commandset
locale: zh-tw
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
  - 一次註冊所有 GDGL 標準指令
  - 以文字輸出角色、圖片、段落與選擇結果
  - choose 會從標準輸入讀取編號
  - 可直接搭配 Interpreter 執行範例腳本
  - 適合單元測試、CI 與快速原型
pros:
  - 不需要任何遊戲引擎就能執行完整腳本
  - 輸出格式單純，方便比對測試結果
  - 可作為自訂指令集的參考實作
  - 註冊流程只有一行 CommandSet.Register
cons:
  - 只輸出文字，沒有畫面、音效或動畫
  - choose 的輸入介面非常陽春
  - 所有處理函式都是同步的
  - 不適合直接放進正式遊戲
---

## 模組定位

`GDGL.CommandSet` 是一套以 Console 為目標的標準指令集。它把 GDGL 語法中的每個指令都實作成文字輸出，讓你可以不用寫任何遊戲程式碼，就先驗證腳本邏輯。

```csharp
using GDGL.CommandSet;
using GDGL.Runtime;

var interpreter = new Interpreter();
CommandSet.Register(interpreter.Registry);
interpreter.LoadFromString("""
character alice
alice named "愛麗絲"
alice: "你好！"
""");
interpreter.Run();
```

## 指令行為

| 語法 | 文字輸出 |
|---|---|
| `character alice` | `[character] alice` |
| `image bg_room` | `[image] bg_room` |
| `part start` | `[part] start` |
| `alice named "愛麗絲"` | `[named] alice = 愛麗絲` |
| `alice's affection is 10` | `[set] alice.affection = 10` |
| `alice: "你好"` | `alice: 你好` |
| `delete alice` | `[delete] alice` |
| `load bg_room from "res://bg/room.png"` | `[load] bg_room from res://bg/room.png` |
| `place bg_room at 0 0` | `[place] bg_room to 0 0` |
| `show bg_room` / `hide bg_room` | `[show] bg_room` / `[hide] bg_room` |
| `show textbar` | `[show] textbar` |
| `to start` | `[jump] start` |
| `choose "A" to route_a "B" to route_b` | 列出選項並讀取編號 |

## 完整範例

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
alice named "愛麗絲"

part start
alice: "要一起去散步嗎？"

choose "好啊" to walk "下次吧" to stay

part walk
alice: "太好了！"

part stay
alice: "沒關係，下次再約。"
""");

interpreter.Run();
```

`Interpreter` 的建構子可以傳入 `TextWriter` 與 `TextReader`，方便在測試中替換輸入輸出，而不需要真的從 Console 讀取。

## choose 的輸入

`CommandSet` 的 `choose` 會列出選項，然後從 `context.Input` 讀取一整行整數。測試時最常見的寫法是傳入 `new StringReader("1\n")`，讓腳本自動選擇第一個選項。

若指令集沒有註冊 `choose`，Runtime 會預設選擇第一個選項。這個行為適合在不需要互動的環境中執行腳本。

## 為什麼不直接用於遊戲

CommandSet 的每個處理函式都只是 `Console.WriteLine`。它沒有辦法：

- 把對話顯示在 `RichTextLabel`。
- 載入圖片或播放語音。
- 等待動畫結束。
- 提供可點擊的選項按鈕。
- 保存遊戲進度。

因此在正式遊戲中，你會以 `CommandRegistry` 自行註冊指令，或參考 CommandSet 的實作，把輸出替換成 Godot 的節點操作。CommandSet 的價值在於：它是一個完整、可執行、容易閱讀的參考範例。
