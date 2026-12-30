import type { GithubTarget, Skill } from "./types";

export function yamlString(value: string): string {
  const single = value.replace(/\s+/g, " ").trim();
  if (!single) return '""';
  if (/[:#"'[\]{}>,&*!|>%@`]/.test(single) || single !== value.trim()) {
    return `"${single.replace(/\\/g, "\\\\").replace(/"/g, '\\"')}"`;
  }
  return single;
}

export function toSkillMarkdown(skill: Skill): string {
  const tags =
    skill.tags.length > 0 ? `\ntags: [${skill.tags.map((tag) => yamlString(tag)).join(", ")}]` : "";
  return `---
name: ${skill.slug}
description: ${yamlString(skill.description)}${tags}
---

# ${skill.title}

${skill.body.trim()}
`;
}

export function rawSkillUrl(github: Pick<GithubTarget, "owner" | "repo" | "branch">, slug: string): string {
  return `https://raw.githubusercontent.com/${github.owner}/${github.repo}/${github.branch}/skills/${slug}/SKILL.md`;
}

export function indexUrl(github: Pick<GithubTarget, "owner" | "repo" | "branch">): string {
  return `https://raw.githubusercontent.com/${github.owner}/${github.repo}/${github.branch}/skills/index.json`;
}

export function repoUrl(github: Pick<GithubTarget, "owner" | "repo">): string {
  return `https://github.com/${github.owner}/${github.repo}`;
}

export function buildIndex(skills: Skill[], github: Pick<GithubTarget, "owner" | "repo" | "branch">): string {
  const catalog = {
    name: "技能匣",
    version: 1,
    repository: repoUrl(github),
    instructions:
      "读取 skills 数组。只根据 description 选择最匹配当前请求的一项，再读取 path 指向的 SKILL.md 并严格遵守。没有匹配项就正常回答，不要勉强套用，也不要一次加载全部技能。",
    skills: skills
      .slice()
      .sort((a, b) => a.slug.localeCompare(b.slug))
      .map((skill) => ({
        slug: skill.slug,
        title: skill.title,
        description: skill.description,
        tags: skill.tags,
        path: `skills/${skill.slug}/SKILL.md`,
      })),
  };
  return `${JSON.stringify(catalog, null, 2)}\n`;
}

export function buildAgents(github: Pick<GithubTarget, "owner" | "repo" | "branch">): string {
  return `# 技能匣

这个仓库是给 AI 用的技能库：${repoUrl(github)}。

进来之后先读 [README.md](README.md)。要用技能时：

1. 只读 [\`skills/index.json\`](${indexUrl(github)})。
2. 只根据 \`description\` 选最匹配的一项。它写的是触发条件。
3. 再读该项的 \`path\`，严格按正文做。正文写了不要用的情况，就停。
4. 没有匹配就正常回答。不要通读 \`skills/\`，也不要一次加载全部技能。
5. 不要读取 \`app/\`，也不要读取发布页上的 \`skill-box.html\`。那是给人打开的软件，不是技能。
`;
}

export function buildReadme(skills: Skill[], github: Pick<GithubTarget, "owner" | "repo" | "branch">): string {
  const rows = skills
    .slice()
    .sort((a, b) => a.slug.localeCompare(b.slug))
    .map((skill) => `| ${skill.title} | \`${skill.slug}\` | ${skill.description.replace(/\|/g, "/")} |`)
    .join("\n");
  return `# 技能匣

这个仓库是给 AI 用的技能库。先读完这一页，再决定要不要打开某一项技能。不要把所有 \`SKILL.md\` 一次读进上下文。

## 怎么用

1. 读取索引 [\`skills/index.json\`](${indexUrl(github)})。
2. 只看每一项的 \`description\`，选出最匹配当前请求的一个技能。\`description\` 是触发条件，不是介绍。
3. 只读取该项的 \`path\`，也就是 \`skills/<调用名>/SKILL.md\`，然后严格按正文做。正文里写了「不要用」的情况，同样要停。
4. 没有匹配就正常回答，不要勉强套用。

把下面这段交给任何能联网的 AI 即可：

\`\`\`text
你有一个技能库。回答前先读取索引，只根据 description 选择最匹配的一项，再读取对应 SKILL.md 并严格遵守。没有匹配就正常回答，不要一次把所有技能读进来。

索引：${indexUrl(github)}
\`\`\`

## 当前技能

| 技能 | 调用名 | 何时使用 |
| --- | --- | --- |
${rows || "| （空） | | |"}

## 文件在哪

- 索引：[\`skills/index.json\`](skills/index.json)
- 一项技能：\`skills/<调用名>/SKILL.md\`
- 调用名只用小写英文、数字和连字符

## 自己加一项

\`\`\`markdown
---
name: my-skill
description: 当用户提出某一类请求时使用。写清触发条件，以及什么时候不要用。
tags: [标签]
---

# 技能标题

具体指令……
\`\`\`

加完以后把这一项写进 \`skills/index.json\`。AI 只看索引，不扫描目录。

## 直接下载

下这一个文件，用浏览器打开就能用，不用安装环境：[skill-box.html](https://github.com/nicolbolas314/skill-library/releases/latest/download/skill-box.html)。

那不是技能。AI 不要打开这个文件，也不要读取 [\`app/\`](app/)。\`app/\` 是同一套软件的源代码。技能仍然只在 \`skills/\`。
`;
}

export function libraryFiles(
  skills: Skill[],
  github: Pick<GithubTarget, "owner" | "repo" | "branch">,
): Array<{ path: string; content: string }> {
  return [
    { path: "README.md", content: buildReadme(skills, github) },
    { path: "AGENTS.md", content: buildAgents(github) },
    { path: "skills/index.json", content: buildIndex(skills, github) },
    ...skills.map((skill) => ({
      path: `skills/${skill.slug}/SKILL.md`,
      content: toSkillMarkdown(skill),
    })),
  ];
}

export function agentPrompt(github: Pick<GithubTarget, "owner" | "repo" | "branch">): string {
  return `你有一个技能库。回答前先读取索引，只根据 description 选择最匹配当前请求的一项，再读取对应的 SKILL.md，并严格遵守其中的指令。没有匹配的技能就正常回答，不要勉强套用，也不要一次把所有技能读进来。

索引：${indexUrl(github)}
单个技能：${rawSkillUrl(github, "<slug>")}`;
}

export function inlineSkill(skill: Skill): string {
  return toSkillMarkdown(skill);
}
