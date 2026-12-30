# 技能匣

这个仓库是给 AI 用的技能库。先读完这一页，再决定要不要打开某一项技能。不要把所有 `SKILL.md` 一次读进上下文。

## 怎么用

1. 读取索引 [`skills/index.json`](https://raw.githubusercontent.com/nicolbolas314/skill-library/main/skills/index.json)。
2. 只看每一项的 `description`，选出最匹配当前请求的一个技能。`description` 是触发条件，不是介绍。
3. 只读取该项的 `path`，也就是 `skills/<调用名>/SKILL.md`，然后严格按正文做。正文里写了「不要用」的情况，同样要停。
4. 没有匹配就正常回答，不要勉强套用。

把下面这段交给任何能联网的 AI 即可：

```text
你有一个技能库。回答前先读取索引，只根据 description 选择最匹配的一项，再读取对应 SKILL.md 并严格遵守。没有匹配就正常回答，不要一次把所有技能读进来。

索引：https://raw.githubusercontent.com/nicolbolas314/skill-library/main/skills/index.json
```

## 当前技能

| 技能 | 调用名 | 何时使用 |
| --- | --- | --- |
| 去 AI 味 | `anti-slop` | 当用户要做落地页、仪表盘、品牌页，或说界面太像模板、去 AI 味、AI slop、generic 时使用。不要用于游戏玩法、接口、登录，也不要代替已有设计系统。 |
| 课件主线学习 | `course-coach` | 当用户按老师课件学习一门课，尤其是控制理论从第一章到最优控制，或说出复习 PPT、讲一下思路、我先自己做、画给我看看、学习进度、技能树时使用。用户只要最终答案、不走讲解，或请求与课程学习无关时不要用。 |
| 设计原则 | `design-principles` | 当当前仓库还没有判断标准，需要从提交和被改掉的方案里提炼长期有效的设计原则时使用。用户已经指定改哪个文件时不要用。 |
| 元素技能 | `elemental-agent` | 当需要先判断再动手：从仓库历史提炼设计原则、写出可测量的项目目标、用实证决定新需求做不做时使用。用户已经要求直接改代码、修 bug 或按规格实现时不要用。 |
| 实证研究 | `empirical-research` | 当来了新需求或新想法，需要先对照设计原则和项目目标，再用最小实验决定做不做时使用。用户说「就按这个实现」时不要用。 |
| 高级前端 | `premium-frontend` | 当用户要做高级感的落地页、营销页、仪表盘打磨，或点名 Magic UI、Radix、Motion、拖拽上传、ECharts、Anime.js、命令面板、主题切换时使用。只装页面真正用到的库。不要一次装上八个，也不要用于修 bug、写接口或游戏玩法。 |
| 项目目标 | `project-goals` | 当目标还是「优化一下」或「做得更好」，需要写成可测量的核心指标和模块子目标时使用。指标和验收标准已经写明时不要用。 |

## 文件在哪

- 索引：[`skills/index.json`](skills/index.json)
- 一项技能：`skills/<调用名>/SKILL.md`
- 调用名只用小写英文、数字和连字符

## 自己加一项

```markdown
---
name: my-skill
description: 当用户提出某一类请求时使用。写清触发条件，以及什么时候不要用。
tags: [标签]
---

# 技能标题

具体指令……
```

加完以后把这一项写进 `skills/index.json`。AI 只看索引，不扫描目录。

## 直接下载

下这一个文件，用浏览器打开就能用，不用安装环境：[skill-box.html](https://github.com/nicolbolas314/skill-library/releases/latest/download/skill-box.html)。

那不是技能。AI 不要打开这个文件，也不要读取 [`app/`](app/)。`app/` 是同一套软件的源代码。技能仍然只在 `skills/`。
