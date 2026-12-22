---
title: GDGL Language
tagline: 詞法分析、語法剖析與 AST
description: GDGL 的語言層，定義 Token 與 AST，使用 Superpower 完成 Lexer 與 Parser，不執行任何指令。
pubDate: 2026-10-22
updatedDate: 2026-12-08
author: NGUST Project Team
category: core
tags: [parser, lexer, syntax, dotnet]
translationKey: gdgl-language
locale: zh-tw
draft: false
featured: true
order: 2
version: 0.1.0
license: Apache-2.0
platforms:
  - .NET 8
  - .NET 10
repoUrl: https://github.com/NGUST-Project-Team/GDGL
docsUrl: https://github.com/NGUST-Project-Team/GDGL/blob/main/docs/AST.md
features:
  - 以 Superpower 建構的 Tokenizer 與 TokenListParser
  - 關鍵字不分大小寫，識別字與字串則保留原始內容
  - 支援 // 單行註解與 LF、CRLF、CR 換行
  - 產出完整的 AST 節點，供 Runtime 或其他工具使用
  - 只有換行具有語句分隔意義，縮排不影響語法
pros:
  - 語言層與執行層分離，可單獨做語法檢查或編輯器工具
  - 語法規則集中，容易擴充新的語句
  - 錯誤處理使用 Superpower 的解析結果，能指出失敗位置
  - 不依賴遊戲引擎，單元測試容易
cons:
  - 目前賦值只接受整數字面量與字串，運算式尚未實作
  - 語法以換行為主，跨行語句的支援有限
  - 錯誤訊息尚未在地化
  - 部分 AST 文件與實際 Parser 行為可能略有差異
---

## 模組定位

`GDGL.Language` 定義了 GDGL 的 Token 種類與 AST 節點，並提供兩個主要入口：

- `Lexer.Build()`：建立 Superpower 的 `Tokenizer<TokenType>`。
- `Parser`：把 Token 清單解析成 `ASTNode`。

這一層完全不會執行指令，也不會碰觸檔案或 Console。它只回答一個問題：**這段文字是不是合法的 GDGL 腳本？**

## 詞法分析

Lexer 會忽略空白與 Tab，但保留換行。關鍵字比對不分大小寫，且會確認關鍵字後面不是識別字字元，因此 `character1` 仍然是一個識別字，不會被拆成 `character` 與 `1`。

| 類別 | 範例 |
|---|---|
| 物件類型 | `character`、`image`、`part` |
| 指令 | `delete`、`load`、`from`、`place`、`at`、`show`、`hide` |
| 賦值 | `named`、`is`、`'s` |
| 分支 | `to`、`choose`、`textbar` |
| 常值 | `"字串"`、`42`、`-1` |
| 註解 | `// 到行尾` |

字串使用 C 風格引號，支援跳脫字元，例如 `"他說：\"你好\""`。註解只在字串外部生效，字串中的 `//` 不會被當成註解。

## 語法剖析

Parser 使用 `TokenListParser` 組合語句規則。每個語句都必須以換行結尾；檔案最後一行可以沒有換行。縮排與空白不影響語法結構。

```text
character alice
alice named "愛麗絲"
alice's affection is 10
alice: "你好" "今天過得好嗎？"
image bg_room
load bg_room from "res://bg/room.png"
place bg_room at 0 0
show bg_room
part start
choose "留下來" to stay "離開" to leave
```

## 直接使用 Language 層

如果你只想檢查語法，或想自己決定怎麼執行 AST，可以單獨使用 Language：

```csharp
using GDGL.Language;

var tokenizer = Lexer.Build();
var tokens = tokenizer.Tokenize("character alice\nalice: \"你好\"");

var parser = new Parser();
var result = parser.Parse(tokens);

if (!result.HasValue)
{
    Console.Error.WriteLine(result.FormatErrorMessageFragment());
    return;
}

Console.WriteLine(result.Value.GetType().Name); // StmtsNode
```

若使用 `TryTokenize` 與 `TryParse`，可以取得完整的錯誤資訊，而不會直接拋出例外。

## 語法規則摘要

| 語句 | 形式 |
|---|---|
| 宣告 | `character <id>`、`image <id>`、`part <id>` |
| 命名 | `<character> named "<name>"` |
| 屬性 | `<character>'s <property> is <integer 或 string>` |
| 對話 | `<character>: "<text>" ["<text>" ...]` |
| 刪除 | `delete <character 或 image>` |
| 載入圖片 | `load <image> from "<path>"` |
| 放置圖片 | `place <image> at <x> <y>` |
| 顯示 | `show <image>`、`show textbar` |
| 隱藏 | `hide <image>`、`hide textbar` |
| 跳躍 | `to <part>` |
| 選擇 | `choose "<text>" [to <part>] ...` |

> `docs/AST.md` 中的部分語法圖仍在演進。實際行為以 `Parser.cs` 為準，例如 `place` 使用 `at`，而不是 `to`。

## 目前限制

- 賦值目前只支援整數字面量與字串，尚未支援 `alice's affection is alice's affection + 1` 這類運算式。
- 語句以換行分隔，長字串或複雜運算式不容易跨行排版。
- 對話一次可以串接多個字串，但所有字串必須在同一行。
- `choose` 的每個選項都必須是字串，後面可選擇性地接 `to <part>`。

這些限制讓 Parser 保持簡單，也讓 Runtime 的執行模型容易預測。若你需要更複雜的運算，建議在指令集或遊戲端處理，而不是擴張腳本語法。
