---
title: 角色、屬性與對話
description: 學會宣告角色、設定顯示名稱與自訂屬性，並使用多字串對話與 delete 管理角色生命週期。
pubDate: 2026-11-20
updatedDate: 2026-12-05
author: NGUST Project Team
category: usage
tags: [character, dialogue, syntax]
translationKey: characters-and-dialogue
locale: zh-tw
draft: false
featured: false
software: [gdgl-runtime, gdgl-commandset]
order: 4
---

角色是 GDGL 腳本中最基本的單位。每個角色都有一個識別字、一個可選的顯示名稱，以及一個可以自由擴充的屬性表。

## 宣告角色

```gdgl
character alice
```

`character` 後面接識別字。識別字可以使用英文字母、數字與底線，但必須以字母或底線開頭。慣例上使用小寫英文，例如 `alice`、`narrator`、`teacher_01`。

同一個識別字不能重複宣告：

```gdgl
character alice
character alice  // 錯誤：已經被宣告過了
```

## 設定顯示名稱

```gdgl
character alice
alice named "愛麗絲"
```

`named` 會把字串存進角色的 `name` 屬性。這個屬性不會自動顯示，必須由指令集或遊戲端讀取。內建的 `CommandSet` 會輸出：

```text
[named] alice = 愛麗絲
```

顯示名稱可以是任何字串，包含空白、標點與表情符號。若之後再次 `named`，會覆蓋舊值。

## 自訂屬性

GDGL 允許用 `'s` 與 `is` 指定角色屬性：

```gdgl
alice's affection is 10
alice's mood is "happy"
alice's route is "true"
```

- 屬性名稱由你決定，不需要事先宣告。
- 值可以是整數或字串。
- 同一個屬性再次賦值會覆蓋舊值。
- 屬性會存在符號表中，可被指令集或遊戲端讀取。

在 C# 中可以直接檢查符號表：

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

> 目前賦值只接受整數字面量或字串，不支援 `alice's affection is alice's affection + 1` 這類運算式。若需要累加，請在指令集或遊戲端處理。

## 對話

對話使用「角色識別字 + 冒號 + 字串」：

```gdgl
alice: "你好。"
alice: "今天過得好嗎？"
```

同一行可以串接多個字串，執行時會以空格連接：

```gdgl
alice: "我" "很" "開心。"
```

輸出為：

```text
alice: 我 很 開心。
```

這對於需要分段組合文字的情況很方便，例如把角色名稱或變數插進句子。但所有字串必須在同一行。

## 一次完整的場景

```gdgl
character narrator
character alice

narrator named "旁白"
alice named "愛麗絲"

alice's affection is 0
alice's mood is "neutral"

narrator: "放學後的教室裡，只剩下兩個人。"
alice: "你還沒回去嗎？"
alice: "要不要一起走？"

alice's affection is 1
alice's mood is "happy"

alice: "那就這麼說定了。"
```

## 刪除角色

```gdgl
delete alice
```

`delete` 會從符號表移除角色或圖片。之後若再使用 `alice`，會得到「識別字必須先被宣告」的錯誤。這個指令適合用在回憶場景或角色退場，但不建議頻繁使用；多數情況下保留角色並改變屬性即可。

`delete` 不能用來刪除 `part`：

```gdgl
part start
delete start  // 錯誤：不是 character 或 image
```

## 常見錯誤

| 訊息 | 原因 |
|---|---|
| `識別字 'alice' 必須先被宣告` | 在 `character alice` 之前就使用角色。 |
| `識別字 'alice' 已經被宣告過了` | 重複宣告同一個角色。 |
| `識別字 'alice' 不是 character 或 image，無法刪除` | 嘗試刪除 `part`。 |
| 對話沒有出現 | 角色名稱拼錯，或忘記冒號。 |
| 屬性值不是預期內容 | 整數與字串不同型別，讀取時需自行轉換。 |

## 下一步

- [圖片與場景](/zh-tw/articles/images-and-scene/)：把角色立繪放進場景。
- [分支與段落](/zh-tw/articles/branches-and-parts/)：讓對話依選擇改變。
- [自訂指令集](/zh-tw/articles/custom-command-set/)：把角色屬性接到遊戲 UI。
