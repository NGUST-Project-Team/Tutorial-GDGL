---
title: GDGL Runtime
tagline: 狀態機、符號表與直譯器
description: GDGL 的執行核心，負責把 AST 轉成指令、維護符號與執行位置，並透過 CommandRegistry 分派到實際的處理函式。
pubDate: 2026-10-20
updatedDate: 2026-12-10
author: NGUST Project Team
category: core
tags: [runtime, interpreter, state, dotnet]
translationKey: gdgl-runtime
locale: zh-tw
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
  - 以 StmtsNode 為輸入，逐條執行語句
  - 內建狀態機，支援執行、暫停、等待選擇與跳躍
  - 符號表保存角色、圖片與段落的屬性
  - 指令一律透過 CommandRegistry 分派，不綁定任何遊戲引擎
  - 提供 Step、Run 與 SelectChoice，方便嵌入遊戲主迴圈
pros:
  - 與 Godot 或其他引擎完全解耦，可在任何 .NET 環境執行
  - 狀態機介面簡單，容易整合暫停、存檔與分支
  - 缺少指令時只輸出警告，不會讓整個腳本崩潰
  - 段落標籤在載入時統一收集，跳躍目標可先使用後宣告
cons:
  - 不包含畫面渲染、音效或檔案讀取
  - 執行流程是同步的，非同步演出需要自行包裝
  - 目前不支援使用者自訂語法運算式
  - 錯誤訊息以中文為主，尚未提供多語系訊息
---

## 模組定位

`GDGL.Runtime` 是整個語言的執行核心。它接收 `GDGL.Language` 產生的 `StmtsNode`，建立狀態機與符號表，然後逐條執行語句。每當遇到指令，Runtime 不會直接操作畫面，而是把指令名稱與參數交給 `CommandRegistry`，由你註冊的處理函式決定實際行為。

這代表 Runtime 本身不負責：

- 讀取腳本檔案（由呼叫端決定要用檔案、字串或資料庫）。
- 解析語法（由 `GDGL.Language` 負責）。
- 顯示對話框、載入圖片或播放音效（由 `GDGL.CommandSet` 或你的遊戲程式負責）。

## 執行流程

1. `LoadFromString` 或 `LoadFromFile` 取得腳本內容。
2. Runtime 呼叫 Lexer 與 Parser，產生 `StmtsNode`。
3. 掃描所有 `part` 宣告，建立段落標籤表。
4. `Run` 或 `Step` 依序執行語句，必要時透過 `CommandRegistry` 分派。
5. 遇到 `choose` 且指令集回傳 `null` 時，狀態切換為 `WaitInput`，等待呼叫端提供選擇。

## 快速開始

```csharp
using GDGL.CommandSet;
using GDGL.Runtime;

var interpreter = new Interpreter();
CommandSet.Register(interpreter.Registry);

interpreter.LoadFromString("""
character alice
alice named "愛麗絲"
alice: "歡迎回來。"
""");

interpreter.Run();
```

執行後會透過 `CommandSet` 輸出：

```text
[character] alice
[named] alice = 愛麗絲
alice: 歡迎回來。
```

## 常用 API

| 成員 | 說明 |
|---|---|
| `LoadFromString(string)` | 從字串載入腳本，會先重設符號表與標籤。 |
| `LoadFromFile(string)` | 讀取檔案後載入。 |
| `Run()` | 執行到腳本結束、等待選擇或暫停為止。 |
| `Step()` | 執行單一語句，適合搭配遊戲主迴圈。 |
| `Pause()` / `Continue()` | 暫停與繼續執行。 |
| `SelectChoice(int)` | 以 0 起始的索引選擇目前等待中的選項。 |
| `Reset()` | 清除符號與等待狀態，回到腳本開頭。 |
| `State` | 目前的狀態機；`State.State` 是 `ExecutionState`。 |
| `Symbols` | 目前符號表，可用於存檔或除錯。 |
| `IsWaitingForChoice` | 是否正在等待玩家選擇。 |
| `PendingOptions` | 等待中的選項清單。 |

## 狀態機

`ExecutionState` 包含下列狀態：

| 狀態 | 意義 |
|---|---|
| `Idle` | 尚未載入腳本。 |
| `Ready` | 已載入，可以開始執行。 |
| `Running` | 正在執行語句。 |
| `WaitInput` | 等待 `choose` 的選擇結果。 |
| `Pause` | 已暫停。 |
| `Completed` | 腳本執行完畢。 |
| `Failed` | 執行過程中發生例外。 |

`Step()` 在 `WaitInput` 或 `Pause` 狀態下會拋出例外，因此在遊戲迴圈中應先檢查 `IsWaitingForChoice` 與 `State`。這也是把 GDGL 接進 Godot 時最重要的一個細節。

## 與其他模組的關係

- [`GDGL.Language`](/zh-tw/software/gdgl-language/) 只負責產生 AST，不執行任何指令。
- [`GDGL.CommandRegistry`](/zh-tw/software/gdgl-commandregistry/) 提供指令與處理函式的對應表。
- [`GDGL.CommandSet`](/zh-tw/software/gdgl-commandset/) 是一套現成的命令列用指令集，適合測試與原型，不適合直接當成遊戲畫面層。

## 設計上的取捨

Runtime 刻意保持同步與最小依賴。這讓它可以在 CLI、單元測試與遊戲引擎中重用，但也代表畫面演出、語音播放與等待動畫都必須由指令集自行處理。若你需要複雜的非同步流程，建議在指令集裡回傳 `null` 讓 Runtime 進入等待狀態，再由遊戲端呼叫 `Continue()` 或 `SelectChoice()` 繼續。
