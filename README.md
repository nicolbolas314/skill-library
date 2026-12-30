# 技能匣

个人 AI 技能库。每个技能是一个目录里的 `SKILL.md`，索引在 [`skills/index.json`](skills/index.json)。

把下面这段交给能联网的 AI，它就会按需调用，而不是把整库塞进上下文：

```text
你有一个技能库。回答前先读取索引，只根据 description 选择最匹配的一项，再读取对应 SKILL.md 并严格遵守。没有匹配就正常回答。

索引：https://raw.githubusercontent.com/nicolbolas314/skill-library/main/skills/index.json
```

## 当前技能

| 技能 | 调用名 | 何时使用 |
| --- | --- | --- |
| 代码审查 | `code-review` | 当用户要求审查代码、找 bug、看安全问题或评估一次改动能不能合并时使用。 |
| 会议纪要 | `meeting-notes` | 当用户给出会议记录、聊天或口述，并要求整理成可以发出去的纪要时使用。 |
| 中文润色 | `polish-zh` | 当用户要求润色、改写或压缩中文，并且要保持原意时使用。 |
| 任务拆解 | `task-breakdown` | 当用户有一个模糊目标，需要拆成步骤、依赖和完成标准时使用。 |
| 翻译校对 | `translate-review` | 当用户要求中英互译，或校对一段翻译是否准确、自然时使用。 |

## 文件格式

```markdown
---
name: code-review
description: 当用户要求审查代码、找缺陷或评估改动风险时使用。
tags: [代码, 审查]
---

# 代码审查

具体指令……
```

`name` 是调用名，只用小写英文、数字和连字符。`description` 决定 AI 会不会选中它。
