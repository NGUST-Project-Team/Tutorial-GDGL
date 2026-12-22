---
title: GDGL CommandRegistry
tagline: 指令與實作的對應表
description: 一個以名稱管理指令處理函式的註冊表。Runtime 只依賴這個介面，因此可以自由替換成 CLI、Godot 或任何自訂的指令集。
pubDate: 2026-10-24
updatedDate: 2026-12-06
author: NGUST Project Team
category: extension
tags: [registry, extensibility, csharp, dotnet]
translationKey: gdgl-commandregistry
locale: zh-tw
draft: false
featured: true
order: 3
version: 0.1.0
license: Apache-2.0
platforms:
  - .NET 8
  - .NET 10
repoUrl: https://github.com/NGUST-Project-Team/GDGL
features:
  - 以名稱註冊指令，比對時不分大小寫
  - 支援一般與可變參數兩種註冊方式
  - 缺少指令時輸出警告並回傳 null，不中斷腳本
  - 可查詢已註冊的指令清單
  - 處理函式能取得 CommandContext 的輸入與輸出
pros:
  - Runtime 不需要知道任何遊戲引擎或畫面 API
  - 可以依情境替換整組指令，例如 CLI、編輯器預覽與正式遊戲
  - 註冊表本身很小，容易測試與除錯
  - 指令可以回傳值，讓 Runtime 處理選擇或狀態
cons:
  - 沒有依賴注入或生命週期管理，需自行保存遊戲狀態
  - 指令名稱重複時會直接拋出例外
  - 缺少指令只會輸出訊息，可能讓錯誤延後發現
  - 處理函式是同步的，非同步演出要自行包裝
---

## 模組定位

`GDGL.CommandRegistry` 是 Runtime 與實際行為之間的橋樑。Runtime 在執行腳本時，只會做一件事：

```csharp
registry.Execute(commandName, context, arguments);
```

至於 `say` 要印在 Console、顯示在 Godot 的 `RichTextLabel`，還是送到網路另一端的播放器，完全由註冊的處理函式決定。這就是 GDGL 能夠保持引擎無關的原因。

## 基本用法

```csharp
using GDGL.CommandRegistry;
using GDGL.Runtime;

var registry = new CommandRegistry();

registry.Register("say", (context, arguments) =>
{
    var speaker = arguments[0];
    var message = string.Join(" ", arguments.Skip(1));
    context.Output.WriteLine($"{speaker}: {message}");
    return null;
});

var interpreter = new Interpreter(registry);
interpreter.LoadFromString("""
character alice
alice: "Hello" "world"
""");
interpreter.Run();
```

輸出：

```text
alice: Hello world
```

## 處理函式簽章

```csharp
public delegate object? CommandHandler(
    CommandContext context,
    IReadOnlyList<object?> arguments
);
```

- `context.Output` 是 `TextWriter`，預設為 `Console.Out`。
- `context.Input` 是 `TextReader`，預設為 `Console.In`。
- `arguments` 由 Runtime 依語句內容組成，例如 `say` 會收到角色名稱與所有字串。
- 回傳值會交回 Runtime。`choose` 會把回傳值視為選項索引。

## Register 與 RegisterVariadic

兩者目前都會把指令加入同一張表，差別在於語意：

- `Register` 適合固定參數的指令。
- `RegisterVariadic` 表示參數數量不固定，例如 `say` 與 `choose`。

Runtime 並不會檢查參數數量，所以處理函式應自行驗證 `arguments.Count`，並在錯誤時拋出 `CommandException` 或回傳明確的結果。

## 自訂選擇指令

`choose` 是一個特別的指令。若處理函式回傳 `null`，Runtime 會進入 `WaitInput`，等待外部呼叫 `SelectChoice(index)`。若回傳整數，Runtime 會直接套用該選項。

```csharp
registry.RegisterVariadic("choose", (context, arguments) =>
{
    for (var i = 0; i < arguments.Count; i++)
    {
        context.Output.WriteLine($"{i + 1}. {arguments[i]}");
    }

    var input = context.Input.ReadLine();
    return int.TryParse(input, out var selected)
        ? Math.Clamp(selected - 1, 0, arguments.Count - 1)
        : 0;
});
```

回傳值是 **0 起始索引**。上面的範例把玩家輸入的 1 起始編號轉成 0 起始索引，這是最不容易出錯的做法。

## 查詢與錯誤處理

```csharp
if (registry.TryGet("say", out var command))
{
    Console.WriteLine(command.Name);
}
```

- 重複註冊同名指令會拋出 `CommandException`。
- 執行未註冊的指令時，`Execute` 會寫入「指令尚未註冊」並回傳 `null`。這讓腳本可以繼續執行，但也可能掩蓋拼字錯誤，建議在開發時開啟日誌檢查。
- 指令名稱比對不分大小寫，`Say` 與 `say` 會被視為同一個指令。

## 設計建議

1. 讓指令處理函式保持短小，把真正的遊戲邏輯放到獨立的服務或節點。
2. 若指令需要等待動畫或玩家輸入，回傳 `null` 讓 Runtime 停下來，再由外部繼續。
3. 不要在不同執行緒直接操作 Godot 節點；請把結果排回主執行緒。
4. 以 `CommandException` 表達可預期的腳本錯誤，讓呼叫端能統一處理。

## 與 CommandSet 的差別

`GDGL.CommandSet` 是一套已經註冊好所有標準指令的實作，輸出以文字為主，適合 CLI 與測試。`CommandRegistry` 則是介面本身；在正式遊戲中，你通常會自己註冊一組專屬於遊戲的指令，而不會直接使用 CommandSet。
