---
title: 認識 GDGL：為 GalGame 而生的腳本語言
description: GDGL（Godot GalGame Language）是一套專為 GalGame 劇本設計的腳本語言。本文介紹它的設計理念、四個核心模組，以及它適合與不適合解決的問題。
pubDate: 2026-11-02
updatedDate: 2026-12-10
author: NGUST Project Team
category: getting-started
tags: [overview, galgame, architecture, dotnet]
translationKey: what-is-gdgl
locale: zh-tw
draft: false
featured: true
software: [gdgl-runtime, gdgl-language, gdgl-commandregistry, gdgl-commandset]
order: 1
---

GalGame 的劇本通常包含大量對話、角色表情、背景切換與分支選項。把這些內容直接寫在 C# 或 GDScript 裡不是不行，但當劇情規模變大，程式碼與文本會越來越難分開維護。

GDGL（Godot GalGame Language，又稱 GDG Language）就是為了解決這個問題而設計的腳本語言。它把「劇本長什麼樣子」與「劇本執行時要做什麼」拆開，讓文字創作者與程式開發者可以各自專注。

## 為什麼需要一套劇本語言

一個典型的 GalGame 場景可能需要：

- 宣告角色並設定顯示名稱。
- 載入背景與立繪，設定位置。
- 顯示或隱藏文字列。
- 依照玩家的選擇跳到不同段落。
- 在特定時間播放語音、音效或動畫。

如果這些全部寫成程式碼，劇本會變成一連串函式呼叫。GDGL 的目標是讓劇本讀起來仍然像劇本：

```gdgl
character alice
alice named "愛麗絲"

image bg_room
load bg_room from "res://bg/room.png"
show bg_room

alice: "歡迎回來。"
alice: "今天過得怎麼樣？"
```

這段文字可以被 Lexer 與 Parser 解析成 AST，再由 Runtime 執行。實際要把背景顯示在哪裡、對話框長什麼樣子，則由指令集決定。

## 四個模組，各自負責一件事

GDGL 刻意把功能拆成四個模組：

| 模組 | 負責 | 不負責 |
|---|---|---|
| [GDGL.Language](/zh-tw/software/gdgl-language/) | Token、AST、Lexer、Parser | 執行任何指令 |
| [GDGL.Runtime](/zh-tw/software/gdgl-runtime/) | 狀態機、符號表、直譯器 | 解析語法、畫面呈現 |
| [GDGL.CommandRegistry](/zh-tw/software/gdgl-commandregistry/) | 指令名稱與處理函式的對應 | 決定指令要顯示什麼 |
| [GDGL.CommandSet](/zh-tw/software/gdgl-commandset/) | 標準指令的實作 | 成為正式遊戲的畫面層 |

這樣的拆分帶來一個關鍵特性：**Runtime 只依賴 CommandRegistry**。你可以使用內建的 CommandSet 在 Console 裡跑腳本，也可以註冊一組 Godot 專用的指令，讓同一份劇本在遊戲中呈現。

## 一個最小範例

以下程式碼載入腳本、註冊標準指令，然後執行：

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

輸出：

```text
[character] alice
[named] alice = 愛麗絲
alice: 你好！
```

如果你想看更完整的流程，可以接著閱讀[安裝與設定](/zh-tw/articles/installation/)與[撰寫第一個腳本](/zh-tw/articles/first-script/)。

## 設計原則

1. **語言與執行分離**：Language 只產生 AST，不執行指令。
2. **引擎無關**：Runtime 不引用 Godot，也不假設任何畫面 API。
3. **指令可替換**：CommandRegistry 讓同一份劇本適配 CLI、編輯器與遊戲。
4. **靜態且可預測**：沒有資料庫、沒有背景服務，執行流程由狀態機控制。
5. **最小依賴**：核心只依賴 .NET 與 Superpower。

## 適合誰

- 想快速驗證 GalGame 劇本流程的開發者。
- 想把劇本從程式碼中抽離的 Godot 專案。
- 想學習直譯器、解析器與狀態機設計的人。
- 需要以文字為基礎，自動測試劇本分支的團隊。

## 目前不適合做什麼

GDGL 目前不是一套完整的遊戲框架。它沒有內建畫面渲染、存檔格式、語音管理或編輯器。這些都必須由指令集或遊戲端實作。此外，語法目前不支援運算式，複雜的數值計算需要交由指令處理。

如果你需要的是「打開就能做視覺小說」的引擎，GDGL 不是那個答案；但如果你想要一個輕量、可嵌入、可理解的劇本執行層，它會是很好的起點。

## 下一步

- [安裝與設定](/zh-tw/articles/installation/)：建立可執行的 Console 專案。
- [撰寫第一個腳本](/zh-tw/articles/first-script/)：從角色與對話開始。
- [自訂指令集](/zh-tw/articles/custom-command-set/)：把 GDGL 接進自己的遊戲。
