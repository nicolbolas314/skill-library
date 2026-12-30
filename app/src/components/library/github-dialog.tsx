import { useEffect, useState } from "react";
import { testGithub } from "@/lib/skills/github";
import { repoUrl } from "@/lib/skills/format";
import { useLibrary } from "@/lib/skills/store";
import { Button, Field, fieldClass, Overlay } from "./ui";

export function GithubDialog({ onClose }: { onClose: () => void }) {
  const github = useLibrary((state) => state.github);
  const setGithub = useLibrary((state) => state.setGithub);
  const [showToken, setShowToken] = useState(false);
  const [check, setCheck] = useState("");
  const [checking, setChecking] = useState(false);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <Overlay title="GitHub 上的库" onClose={onClose}>
      <div className="flex flex-col gap-3">
        <p className="text-sm leading-relaxed text-muted">
          技能会写成 <span className="text-ink">skills/调用名/SKILL.md</span>，并更新{" "}
          <span className="text-ink">skills/index.json</span>。AI 先读索引，再打开一个技能。
          Token 只留在这台浏览器里，同步时直接发给 GitHub，不会写进仓库。
        </p>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="用户名">
            <input
              value={github.owner}
              spellCheck={false}
              onChange={(event) => setGithub({ owner: event.target.value.trim() })}
              className={fieldClass}
            />
          </Field>
          <Field label="仓库">
            <input
              value={github.repo}
              spellCheck={false}
              onChange={(event) => setGithub({ repo: event.target.value.trim() })}
              className={fieldClass}
            />
          </Field>
        </div>
        <Field label="分支">
          <input
            value={github.branch}
            spellCheck={false}
            onChange={(event) => setGithub({ branch: event.target.value.trim() })}
            className={fieldClass}
          />
        </Field>
        <Field label="Token" hint="写入才需要，公开库读取不用">
          <div className="flex gap-2">
            <input
              type={showToken ? "text" : "password"}
              value={github.token}
              spellCheck={false}
              autoComplete="off"
              onChange={(event) => setGithub({ token: event.target.value.trim() })}
              placeholder="ghp_ 或 github_pat_"
              className={fieldClass}
            />
            <Button className="shrink-0" onClick={() => setShowToken((value) => !value)}>
              {showToken ? "隐藏" : "显示"}
            </Button>
          </div>
        </Field>
        <label className="flex items-center gap-3 text-sm">
          <input
            type="checkbox"
            checked={github.autoSync}
            onChange={(event) => setGithub({ autoSync: event.target.checked })}
            className="size-4 accent-cinnabar"
          />
          改完后自动同步
        </label>
        <div className="flex flex-wrap gap-2">
          <Button
            variant="primary"
            disabled={checking || !github.owner || !github.repo}
            onClick={() => {
              setChecking(true);
              setCheck("");
              void testGithub(github)
                .then((message) => setCheck(message))
                .catch((error: unknown) => setCheck(error instanceof Error ? error.message : "连不上"))
                .finally(() => setChecking(false));
            }}
          >
            {checking ? "正在连接…" : "测试连接"}
          </Button>
          <a
            className="inline-flex h-11 items-center rounded-xl border border-line bg-surface px-3.5 text-sm text-ink"
            href={repoUrl(github)}
            target="_blank"
            rel="noreferrer"
          >
            打开仓库
          </a>
          <a
            className="inline-flex h-11 items-center rounded-xl px-3 text-sm text-cinnabar"
            href="https://github.com/settings/tokens/new?scopes=public_repo&description=技能匣"
            target="_blank"
            rel="noreferrer"
          >
            创建 token
          </a>
        </div>
        {check ? <p className="text-sm text-pine">{check}</p> : null}
        <p className="text-xs leading-relaxed text-muted">
          公开仓库勾选 public_repo 即可。如果改成私有，token 需要 repo 权限，AI
          也不能再通过公开链接直接读取。
        </p>
        <ExportRow />
      </div>
    </Overlay>
  );
}

function ExportRow() {
  const skills = useLibrary((state) => state.skills);
  return (
    <Button
      onClick={() => {
        const payload = {
          name: "技能匣",
          skills: skills.map(({ slug, title, description, tags, body }) => ({
            slug,
            title,
            description,
            tags,
            body,
          })),
        };
        const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = "skill-library.json";
        link.click();
        URL.revokeObjectURL(url);
      }}
    >
      导出 JSON 备份
    </Button>
  );
}
