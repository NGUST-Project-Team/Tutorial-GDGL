---
title: 分支與段落：用 part、to、choose 建立多路線劇情
description: 了解 GDGL 的段落標籤、跳躍與選擇機制，並學會在遊戲端以 SelectChoice 接手玩家選擇。
pubDate: 2026-12-02
updatedDate: 2026-12-08
author: NGUST Project Team
category: usage
tags: [branch, part, choose, state]
translationKey: branches-and-parts
locale: zh-tw
draft: false
featured: false
software: [gdgl-runtime, gdgl-commandset, gdgl-commandregistry]
order: 6
---

GalGame 的核心樂趣之一是選擇。GDGL 用 `part` 定義段落，用 `to` 跳躍，用 `choose` 提供選項。這三者組成腳本的分支結構。

## 宣告段落

```gdgl
part start
part route_a
part route_b
```

`part` 宣告一個可跳躍的標籤。Runtime 在載入腳本時會先掃描所有 `part`，因此你可以先跳躍、後宣告：

```gdgl
to ending

part ending
```

每個段落名稱在同一份腳本中必須唯一。重複宣告會拋出「段落已經被宣告過了」。

## 跳躍

```gdgl
to route_a
```

`to` 會把執行位置移到 `route_a` 的下一個語句。它不會執行 `part route_a` 本身，避免重複宣告。

若目標不存在，Runtime 會拋出「找不到段落」。這個檢查發生在實際執行 `to` 或 `choose` 時，而不是載入時。

## 選擇

最簡單的形式是只有文字，沒有跳躍目標：

```gdgl
choose "好啊" "不要"
```

玩家選擇後，腳本會繼續執行下一行。

加上 `to` 則可以跳到不同段落：

```gdgl
choose "一起去散步" to walk "下次再說" to stay
```

- 每個選項都是一個字串。
- `to` 是選項的一部分，不是獨立的語句。
- 選項數量沒有上限。
- 若某個選項沒有 `to`，選擇後會繼續往下執行。

## 選擇如何回傳

`choose` 的處理函式有兩種回傳方式：

1. **回傳整數**：直接指定選項索引，Runtime 會立刻跳躍。
2. **回傳 `null`**：Runtime 進入 `WaitInput`，等待外部呼叫 `SelectChoice(index)`。

索引都是 **0 起始**。例如三個選項的索引是 0、1、2。

### 同步的 Console 實作

```csharp
registry.RegisterVariadic("choose", (context, arguments) =>
{
    for (var i = 0; i < arguments.Count; i++)
    {
        context.Output.WriteLine($"{i}. {arguments[i]}");
    }

    while (true)
    {
        var line = context.Input.ReadLine();
        if (int.TryParse(line, out var index)
            && index >= 0
            && index < arguments.Count)
        {
            return index;
        }

        context.Output.WriteLine("請輸入有效索引。");
    }
});
```

### 非同步的遊戲實作

在 Godot 中，你不會希望腳本卡在 `ReadLine`。可以讓處理函式回傳 `null`，並在玩家點擊按鈕時呼叫 `SelectChoice`：

```csharp
registry.RegisterVariadic("choose", (_, _) => null);

// 在 UI 按鈕事件中：
interpreter.SelectChoice(selectedIndex);
```

這種模式下，`Interpreter` 會停在 `WaitInput`，直到你做出選擇。

## 完整的雙路線範例

```gdgl
character alice
alice named "愛麗絲"

part start
alice: "今天放學後，你有空嗎？"

choose "一起去散步" to walk "改天吧" to stay

part walk
alice: "太好了，我知道一條很漂亮的路。"
alice: "走吧！"
to ending

part stay
alice: "沒關係，那就下次吧。"
alice: "記得早點休息。"

part ending
alice: "明天見。"
```

執行流程：

1. 從 `part start` 開始。
2. 顯示對話。
3. 執行 `choose`，等待玩家選擇。
4. 依選擇跳到 `walk` 或 `stay`。
5. `walk` 最後執行 `to ending`；`stay` 則自然往下執行到 `ending`。
6. 執行 `ending` 的對話，腳本結束。

## 在遊戲主迴圈中執行

```csharp
while (interpreter.State.State == ExecutionState.Ready
    || interpreter.State.State == ExecutionState.Running)
{
    interpreter.Step();

    if (interpreter.IsWaitingForChoice)
    {
        ShowChoiceButtons(interpreter.PendingOptions!);
        break;
    }
}
```

玩家選擇後：

```csharp
interpreter.SelectChoice(index);
```

再次進入迴圈即可。別忘了在 `WaitInput` 或 `Pause` 狀態下不要呼叫 `Step()`，否則會拋出例外。

## 常見錯誤

| 訊息 | 原因 |
|---|---|
| `段落 'route_a' 已經被宣告過了` | 同一個 `part` 名稱重複。 |
| `找不到段落 'route_a'` | `to` 或 `choose` 的目標不存在，或拼錯。 |
| `選項索引超出範圍` | 回傳的索引小於 0 或大於等於選項數量。 |
| 腳本停在原地 | `choose` 回傳 `null`，但沒有呼叫 `SelectChoice`。 |
| 選擇後跳到錯誤位置 | 索引從 0 開始，不是 1。 |

## 設計建議

- 用有意義的段落名稱，例如 `route_alice_good`、`ending_true`，避免 `a`、`b`、`c`。
- 把共同結尾集中在一個段落，用 `to` 統一進入。
- 若分支很多，考慮用標籤命名慣例（`route_<角色>_<結果>`）方便搜尋。
- 在正式遊戲中，盡量讓 `choose` 回傳 `null`，把 UI 與輸入交給遊戲端。

## 下一步

- [自訂指令集](/zh-tw/articles/custom-command-set/)：實作自己的 `choose` 與其他指令。
- [Godot 整合](/zh-tw/articles/godot-integration/)：把選項做成按鈕，接進 Godot 場景。
