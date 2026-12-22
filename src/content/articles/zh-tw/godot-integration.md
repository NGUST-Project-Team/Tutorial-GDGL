---
title: 在 Godot 4 中使用 GDGL
description: 把 GDGL 的 Runtime 與指令集接進 Godot 4 .NET 專案，使用節點顯示對話、載入背景，並以按鈕處理分支選擇。
pubDate: 2026-12-10
updatedDate: 2026-12-12
author: NGUST Project Team
category: advanced
tags: [godot, integration, csharp, choose]
translationKey: godot-integration
locale: zh-tw
draft: false
featured: false
software: [gdgl-runtime, gdgl-commandregistry]
order: 8
---

GDGL 的名稱來自 Godot GalGame Language，但核心並未直接引用 Godot。要在 Godot 4 中使用它，需要你自己建立一層指令集，把 GDGL 的指令轉換成節點操作。這篇文章會建立一個最小可用的執行器。

## 前置條件

- Godot 4.x .NET 版本。
- 一個可建置的 C# 專案（Godot 會自動產生 `.csproj`）。
- GDGL 的專案參考或組件。

除了透過 NuGet 安裝 `GDGL`（`v0.1.0`）套件外，若需要直接使用原始碼，也可以把專案放在外部並加入專案參考：

```xml
<ItemGroup>
  <ProjectReference Include="..\GDGL\src\GDGL\GDGL.csproj" />
</ItemGroup>
```

Godot 在匯出時會一併編譯專案參考，但請確認目標框架與 Godot 使用的 .NET 版本一致。

## 場景結構

建立一個場景，包含：

```text
GdglRunner (Node)
├── UI (CanvasLayer)
│   ├── Background (TextureRect)
│   ├── TextBar (PanelContainer)
│   │   └── Dialogue (RichTextLabel)
│   └── Choices (VBoxContainer)
```

將 `Background`、`TextBar`、`Dialogue`、`Choices` 拖到 `GdglRunner` 的匯出欄位。

## 執行器程式碼

```csharp
using System.Linq;
using GDGL.CommandRegistry;
using GDGL.Runtime;
using Godot;

public partial class GdglRunner : Node
{
    [Export] public TextureRect Background;
    [Export] public Control TextBar;
    [Export] public RichTextLabel Dialogue;
    [Export] public VBoxContainer Choices;

    private readonly Interpreter _interpreter = new();
    private bool _waitingForAdvance;

    public override void _Ready()
    {
        RegisterCommands();
        _interpreter.LoadFromFile("res://scripts/chapter1.gdgl");
        StepOnce();
    }

    public override void _Process(double delta)
    {
        if (_waitingForAdvance || _interpreter.IsWaitingForChoice)
        {
            return;
        }

        if (_interpreter.State.State is ExecutionState.Ready or ExecutionState.Running)
        {
            StepOnce();
        }
    }

    private void StepOnce()
    {
        _interpreter.Step();

        if (_interpreter.IsWaitingForChoice)
        {
            ShowChoices();
        }
    }

    private void RegisterCommands()
    {
        var registry = _interpreter.Registry;

        registry.Register("character", (_, _) => null);
        registry.Register("image", (_, _) => null);
        registry.Register("part", (_, _) => null);
        registry.Register("to", (_, _) => null);

        registry.Register("named", (_, arguments) =>
        {
            GD.Print($"{arguments[0]} 的顯示名稱：{arguments[1]}");
            return null;
        });

        registry.RegisterVariadic("say", (_, arguments) =>
        {
            var speaker = arguments[0]?.ToString() ?? "unknown";
            var text = string.Join(" ", arguments.Skip(1));
            Dialogue.Text = $"{speaker}：{text}";
            TextBar.Visible = true;
            _waitingForAdvance = true;
            return null;
        });

        registry.Register("load", (_, arguments) =>
        {
            var path = arguments[1]?.ToString() ?? "";
            Background.Texture = ResourceLoader.Load<Texture2D>(path);
            return null;
        });

        registry.Register("place", (_, arguments) =>
        {
            Background.Position = new Vector2(
                (int)arguments[1]!,
                (int)arguments[2]!
            );
            return null;
        });

        registry.Register("show", (_, arguments) =>
        {
            var target = arguments[0]?.ToString();
            if (target == "textbar")
            {
                TextBar.Visible = true;
            }
            else
            {
                Background.Visible = true;
            }
            return null;
        });

        registry.Register("hide", (_, arguments) =>
        {
            var target = arguments[0]?.ToString();
            if (target == "textbar")
            {
                TextBar.Visible = false;
            }
            else
            {
                Background.Visible = false;
            }
            return null;
        });

        registry.RegisterVariadic("choose", (_, arguments) =>
        {
            ClearChoices();

            for (var i = 0; i < arguments.Count; i++)
            {
                var index = i;
                var button = new Button
                {
                    Text = arguments[i]?.ToString() ?? $"選項 {i + 1}",
                };
                button.Pressed += () => OnChoicePressed(index);
                Choices.AddChild(button);
            }

            Choices.Visible = true;
            return null;
        });
    }

    private void ShowChoices()
    {
        Choices.Visible = true;
    }

    private void OnChoicePressed(int index)
    {
        Choices.Visible = false;
        ClearChoices();
        _interpreter.SelectChoice(index);
    }

    private void ClearChoices()
    {
        foreach (var child in Choices.GetChildren())
        {
            child.QueueFree();
        }
    }

    public override void _UnhandledInput(InputEvent @event)
    {
        if (_waitingForAdvance && @event.IsActionPressed("ui_accept"))
        {
            _waitingForAdvance = false;
        }
    }
}
```

## 運作方式

1. `_Ready` 註冊指令並載入腳本。
2. `StepOnce` 執行一個語句。
3. `say` 更新 `RichTextLabel`，並把 `_waitingForAdvance` 設為 `true`，讓 `_Process` 暫停推進。
4. 玩家按下確認鍵後，`_waitingForAdvance` 變回 `false`，下一幀繼續執行。
5. `choose` 建立按鈕並回傳 `null`，Runtime 進入 `WaitInput`。
6. 按下按鈕後呼叫 `SelectChoice(index)`，Runtime 跳躍到對應段落。

## 顯示名稱與角色屬性

上面的範例只把 `named` 印出來。實際專案中，建議把角色資料存進字典：

```csharp
private readonly Dictionary<string, string> _displayNames = new();

registry.Register("named", (_, arguments) =>
{
    var id = arguments[0]?.ToString() ?? "";
    var name = arguments[1]?.ToString() ?? id;
    _displayNames[id] = name;
    return null;
});
```

在 `say` 時查表：

```csharp
var speakerId = arguments[0]?.ToString() ?? "unknown";
var speaker = _displayNames.GetValueOrDefault(speakerId, speakerId);
```

角色屬性則可從 `_interpreter.Symbols` 讀取，或由你自己的指令集保存。

## 存檔與讀檔

符號表保存了角色與圖片的屬性，可以用來建立簡單的存檔：

```csharp
public Godot.Collections.Dictionary SaveSymbols()
{
    var data = new Godot.Collections.Dictionary();

    foreach (var symbol in _interpreter.Symbols.Symbols)
    {
        var properties = new Godot.Collections.Dictionary();
        foreach (var (key, value) in symbol.Properties)
        {
            properties[key] = value?.ToString() ?? "";
        }
        data[symbol.Name] = properties;
    }

    return data;
}
```

讀檔時仍需重新載入腳本，再從儲存點或段落跳躍。GDGL 目前沒有內建的存檔格式，這部分必須由遊戲端設計。

## 注意事項

- **不要封鎖主執行緒**：`choose` 回傳 `null` 後就讓 Runtime 停下來，不要用 `Thread.Sleep` 等待玩家。
- **非同步載入**：`ResourceLoader.Load` 在正式專案中可能造成卡頓，建議改用背景載入，完成後再繼續執行。
- **執行緒安全**：Godot 節點只能在主執行緒操作。若你的指令來自其他執行緒，請使用 `CallDeferred`。
- **沒有官方 Godot 外掛**：目前的整合需要自行實作指令集，GDGL 核心不會自動建立節點。
- **錯誤處理**：腳本錯誤會讓 Runtime 進入 `Failed`，建議在 UI 顯示錯誤訊息，並提供重新載入按鈕。

## 下一步

- [自訂指令集](/zh-tw/articles/custom-command-set/)：更完整的指令集設計。
- [GDGL Runtime API](/zh-tw/software/gdgl-runtime/)：狀態機與執行流程。
- [GDGL 專案原始碼](https://github.com/NGUST-Project-Team/GDGL)：實際的實作與測試。
