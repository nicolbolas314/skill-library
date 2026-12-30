import { libraryFiles } from "./format";
import { parseImport } from "./parse";
import type { GithubTarget, Skill } from "./types";

type GhResult = { status: number; data: unknown };

export class GithubError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

function explain(status: number, data: unknown, fallback: string): string {
  const message =
    data && typeof data === "object" && "message" in data
      ? String((data as { message: unknown }).message)
      : "";
  if (status === 401) return "Token 无效或已过期。";
  if (status === 403 && /rate limit/i.test(message)) {
    return "GitHub 暂时限制了读取次数。等一分钟，或填入 token 再试。";
  }
  if (status === 403) return "没有写入权限。Token 需要这个仓库的 Contents 读写权限。";
  if (status === 404) return "找不到这个仓库或分支。确认它是公开的，或填入有权限的 token。";
  if (status === 409 || status === 422) return message || "远程有新的提交，再同步一次。";
  return message || fallback;
}

async function gh(github: Pick<GithubTarget, "token">, path: string, init?: {
  method?: string;
  body?: unknown;
}): Promise<GhResult> {
  const headers: Record<string, string> = {
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
  };
  const token = github.token.trim().replace(/^Bearer\s+/i, "");
  if (token) headers.Authorization = `Bearer ${token}`;
  let response: Response;
  try {
    response = await fetch(`https://api.github.com${path}`, {
      method: init?.method ?? "GET",
      headers: {
        ...headers,
        ...(init?.body ? { "Content-Type": "application/json" } : {}),
      },
      body: init?.body ? JSON.stringify(init.body) : undefined,
    });
  } catch {
    throw new GithubError(0, "连不上 GitHub。检查网络后再试。");
  }
  const text = await response.text();
  let data: unknown = text;
  if (text) {
    try {
      data = JSON.parse(text) as unknown;
    } catch {
      data = text;
    }
  }
  if (!response.ok) {
    throw new GithubError(response.status, explain(response.status, data, "GitHub 没有完成这次请求。"));
  }
  return { status: response.status, data };
}

function decodeBase64(content: string): string {
  const binary = atob(content.replace(/\n/g, ""));
  const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

type TreeEntry = { path?: string; type?: string; sha?: string };

export async function testGithub(github: GithubTarget): Promise<string> {
  if (!github.token.trim()) {
    const response = await fetch(freshRawUrl(github, "skills/index.json"));
    if (response.ok) return `${github.owner}/${github.repo} · 公开，可以直接读取`;
    if (response.status === 404) return "读不到公开索引。私有仓库需要 token。";
    throw new GithubError(response.status, "暂时连不上这个仓库。");
  }
  const data = await gh(github, `/repos/${github.owner}/${github.repo}`);
  const repo = data.data as { full_name?: string; private?: boolean };
  const visibility = repo.private ? "私有" : "公开";
  return `${repo.full_name ?? `${github.owner}/${github.repo}`} · ${visibility}`;
}

function rawUrl(github: Pick<GithubTarget, "owner" | "repo" | "branch">, path: string): string {
  return `https://raw.githubusercontent.com/${github.owner}/${github.repo}/${github.branch}/${path}`;
}

function freshRawUrl(github: Pick<GithubTarget, "owner" | "repo" | "branch">, path: string): string {
  return `${rawUrl(github, path)}?t=${Date.now()}`;
}

async function pullPublic(github: GithubTarget): Promise<Skill[]> {
  let response: Response;
  try {
    response = await fetch(freshRawUrl(github, "skills/index.json"));
  } catch {
    throw new GithubError(0, "连不上 GitHub。检查网络后再试。");
  }
  if (response.status === 404) return [];
  if (!response.ok) {
    throw new GithubError(response.status, "读不到公开的技能索引。");
  }
  const index = (await response.json()) as { skills?: Array<{ path?: string; slug?: string }> };
  const skills: Skill[] = [];
  for (const item of index.skills ?? []) {
    const path = item.path || (item.slug ? `skills/${item.slug}/SKILL.md` : "");
    if (!path.endsWith("/SKILL.md")) continue;
    const file = await fetch(freshRawUrl(github, path));
    if (!file.ok) continue;
    const text = await file.text();
    for (const skill of parseImport(path, text, "github")) {
      skills.push({ ...skill, dirty: false, source: "github" });
    }
  }
  return skills;
}

export async function pullSkills(github: GithubTarget): Promise<Skill[]> {
  if (!github.token.trim()) return pullPublic(github);
  const tree = await gh(
    github,
    `/repos/${github.owner}/${github.repo}/git/trees/${encodeURIComponent(github.branch)}?recursive=1`,
  );
  const entries = ((tree.data as { tree?: TreeEntry[] }).tree ?? []).filter(
    (entry) => entry.type === "blob" && entry.path && /^skills\/[^/]+\/SKILL\.md$/.test(entry.path),
  );
  const skills: Skill[] = [];
  for (const entry of entries) {
    const blob = await gh(github, `/repos/${github.owner}/${github.repo}/git/blobs/${entry.sha}`);
    const payload = blob.data as { content?: string; encoding?: string };
    const text =
      payload.encoding === "base64" ? decodeBase64(payload.content ?? "") : String(payload.content ?? "");
    const parsed = parseImport(entry.path ?? "SKILL.md", text, "github");
    for (const skill of parsed) {
      skills.push({ ...skill, dirty: false, source: "github" });
    }
  }
  return skills;
}

export async function pushSkills(
  github: GithubTarget,
  skills: Skill[],
): Promise<{ url: string }> {
  if (!github.token.trim()) {
    throw new GithubError(401, "写入 GitHub 需要 token。读取公开库不用。");
  }
  const owner = github.owner.trim();
  const repo = github.repo.trim();
  const branch = github.branch.trim() || "main";
  const ref = await gh(github, `/repos/${owner}/${repo}/git/ref/heads/${encodeURIComponent(branch)}`);
  const parentSha = (ref.data as { object: { sha: string } }).object.sha;
  const parent = await gh(github, `/repos/${owner}/${repo}/git/commits/${parentSha}`);
  const baseTree = (parent.data as { tree: { sha: string } }).tree.sha;
  const remote = await gh(
    github,
    `/repos/${owner}/${repo}/git/trees/${encodeURIComponent(branch)}?recursive=1`,
  );
  const remoteSkills = ((remote.data as { tree?: TreeEntry[] }).tree ?? [])
    .map((entry) => entry.path ?? "")
    .filter((path) => /^skills\/[^/]+\/SKILL\.md$/.test(path));

  const files = libraryFiles(skills, { owner, repo, branch });
  const desired = new Set(files.map((file) => file.path));
  const blobs = await Promise.all(
    files.map(async (file) => {
      const blob = await gh(github, `/repos/${owner}/${repo}/git/blobs`, {
        method: "POST",
        body: { content: file.content, encoding: "utf-8" },
      });
      return {
        path: file.path,
        mode: "100644",
        type: "blob",
        sha: (blob.data as { sha: string }).sha,
      };
    }),
  );
  const deletes = remoteSkills
    .filter((path) => !desired.has(path))
    .map((path) => ({ path, mode: "100644", type: "blob", sha: null }));

  const tree = await gh(github, `/repos/${owner}/${repo}/git/trees`, {
    method: "POST",
    body: { base_tree: baseTree, tree: [...blobs, ...deletes] },
  });
  const commit = await gh(github, `/repos/${owner}/${repo}/git/commits`, {
    method: "POST",
    body: {
      message: `同步技能匣：${skills.length} 个技能`,
      tree: (tree.data as { sha: string }).sha,
      parents: [parentSha],
    },
  });
  const sha = (commit.data as { sha: string }).sha;
  await gh(github, `/repos/${owner}/${repo}/git/refs/heads/${encodeURIComponent(branch)}`, {
    method: "PATCH",
    body: { sha },
  });
  return { url: `https://github.com/${owner}/${repo}/commit/${sha}` };
}
