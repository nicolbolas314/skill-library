# skill-library

技能匣。索引在 [skills/index.json](skills/index.json)。每个技能是 `skills/<slug>/SKILL.md`。

## 已收录

| 技能 | 调用 | 做什么 |
| --- | --- | --- |
| [anti-slop](skills/anti-slop/SKILL.md) | `$anti-slop` | 做界面或改界面之前，先写清具体意图，再按概念、结构、外观去掉 AI 味 |

## 在 Codex 里用

把整个技能目录复制过去，目录名保持 `anti-slop`：

```text
skills/anti-slop  →  ~/.agents/skills/anti-slop
```

只在某一个仓库里用，就放到该仓库的 `.agents/skills/anti-slop`。然后输入 `$anti-slop`，或在 `/skills` 里选「去 AI 味」。列表里还没有的话，重启一次 Codex。

也可以：

```text
npx skills add nicolbolas314/skill-library --skill anti-slop
```
