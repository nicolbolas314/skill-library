# 技能匣

这是一个给 AI 调用的技能库，仓库是 https://github.com/nicolbolas314/skill-library。

当用户的请求可能对应某项技能时：

1. 读取 [`skills/index.json`](https://raw.githubusercontent.com/nicolbolas314/skill-library/main/skills/index.json)。
2. 只根据每项的 `description` 选择最匹配的一个技能。
3. 读取该项的 `path`，也就是 `skills/<slug>/SKILL.md`，严格按正文执行。
4. 没有匹配的技能就正常回答，不要勉强套用。

`description` 写的是触发条件，不是宣传语。
