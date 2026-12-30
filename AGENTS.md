# 技能匣

这个仓库是给 AI 用的技能库：https://github.com/nicolbolas314/skill-library。

进来之后先读 [README.md](README.md)。要用技能时：

1. 只读 [`skills/index.json`](https://raw.githubusercontent.com/nicolbolas314/skill-library/main/skills/index.json)。
2. 只根据 `description` 选最匹配的一项。它写的是触发条件。
3. 再读该项的 `path`，严格按正文做。正文写了不要用的情况，就停。
4. 没有匹配就正常回答。不要通读 `skills/`，也不要一次加载全部技能。
5. 不要读取 `app/`，也不要读取发布页上的 `skill-box.html`。那是给人打开的软件，不是技能。
