import { Github, RefreshCw } from "lucide-react";
import { useEffect, useState } from "react";
import { agentPrompt, repoUrl } from "@/lib/skills/format";
import { GithubError, pullSkills, pushSkills } from "@/lib/skills/github";
import { useLibrary } from "@/lib/skills/store";
import { starters } from "@/lib/skills/starters";
import { ComposeDialog } from "./compose-dialog";
import { DropWell } from "./drop-well";
import { GithubDialog } from "./github-dialog";
import { InstallButton } from "./install-dialog";
import { Inspector } from "./inspector";
import { Shelf } from "./shelf";
import { Button, cx } from "./ui";

export function SkillApp() {
  const [compose, setCompose] = useState(false);
  const [settings, setSettings] = useState(false);
  const [copied, setCopied] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  const skills = useLibrary((state) => state.skills);
  const github = useLibrary((state) => state.github);
  const syncStatus = useLibrary((state) => state.syncStatus);
  const syncMessage = useLibrary((state) => state.syncMessage);
  const selected = useLibrary((state) => state.selectedSlug);
  const dirtyCount = skills.filter((skill) => skill.dirty).length;
  const removed = useLibrary((state) => state.removedSlugs).length;
  const busy = syncStatus === "pulling" || syncStatus === "pushing";

  useEffect(() => {
    let cancel = false;
    void (async () => {
      await useLibrary.persist.rehydrate();
      if (cancel) return;
      useLibrary.getState().ensureBundled(starters);
      setHydrated(true);
      await pullNow();
    })();
    return () => {
      cancel = true;
    };
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    let timer = 0;
    const unsub = useLibrary.subscribe((state, previous) => {
      if (!state.github.autoSync || !state.github.token.trim()) return;
      const dirty = state.skills.some((skill) => skill.dirty) || state.removedSlugs.length > 0;
      if (!dirty) return;
      if (state.skills === previous.skills && state.removedSlugs === previous.removedSlugs) return;
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        void pushNow();
      }, 1400);
    });
    return () => {
      unsub();
      window.clearTimeout(timer);
    };
  }, [hydrated]);

  return (
    <div className="min-h-dvh">
      <header className="sticky top-0 z-20 border-b border-line bg-paper/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-3 px-4 py-3 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <div className="grid size-11 shrink-0 -rotate-2 place-items-center rounded-md bg-cinnabar text-cinnabar-ink shadow-sm">
              <span className="font-serif text-xl leading-none">匣</span>
            </div>
            <div className="min-w-0">
              <h1 className="font-serif text-2xl leading-none text-ink">技能匣</h1>
              <p className="mt-1 truncate text-xs text-muted sm:text-sm">
                {skills.length} 个技能
                {dirtyCount + removed > 0
                  ? ` · ${dirtyCount + removed} 项还没同步`
                  : syncStatus === "ok"
                    ? " · 和 GitHub 一致"
                    : " · 还在本地"}
              </p>
            </div>
          </div>
          <div className="ml-auto flex flex-wrap items-center gap-2">
            <InstallButton />
            <Button onClick={() => setSettings(true)}>
              <Github className="size-4" aria-hidden />
              <span className="sm:hidden">仓库</span>
              <span className="hidden sm:inline">
                {github.owner}/{github.repo}
              </span>
            </Button>
            <Button variant="primary" disabled={busy} onClick={() => void pushNow()}>
              <RefreshCw className={cx("size-4", busy && "animate-spin")} aria-hidden />
              {syncStatus === "pushing" ? "同步中" : "同步"}
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto grid max-w-6xl gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="order-2 min-w-0 lg:order-1">
          <Shelf />
        </div>
        <aside className="order-1 flex min-w-0 flex-col gap-4 lg:sticky lg:top-24 lg:order-2 lg:max-h-[calc(100dvh-7rem)] lg:overflow-auto">
          <DropWell onCompose={() => setCompose(true)} />
          <section className="rounded-card border border-line bg-surface p-4">
            <h2 className="font-serif text-lg text-ink">让 AI 调用</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              把这段说明交给能联网的 AI。它会先读索引，再打开最匹配的一个技能，而不是把整库塞进对话。
            </p>
            <p className="mt-3 text-xs break-all text-muted">skills/index.json</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <Button
                variant="primary"
                onClick={() => {
                  void navigator.clipboard.writeText(agentPrompt(github)).then(() => {
                    setCopied(true);
                    window.setTimeout(() => setCopied(false), 1600);
                  });
                }}
              >
                {copied ? "已复制" : "复制调用说明"}
              </Button>
              <a
                className="inline-flex h-11 items-center rounded-xl border border-line bg-paper px-3.5 text-sm text-ink"
                href={repoUrl(github)}
                target="_blank"
                rel="noreferrer"
              >
                查看仓库
              </a>
            </div>
          </section>
          {syncMessage ? (
            <p
              className={cx(
                "rounded-xl px-3 py-2 text-sm leading-relaxed",
                syncStatus === "error" ? "bg-surface text-cinnabar" : "bg-pine-soft text-pine",
              )}
            >
              {syncMessage}
            </p>
          ) : null}
          <div className="hidden lg:block">
            <Inspector />
          </div>
        </aside>
      </main>
      {selected ? (
        <div className="lg:hidden">
          <Inspector mobile />
        </div>
      ) : null}
      {compose ? <ComposeDialog onClose={() => setCompose(false)} /> : null}
      {settings ? <GithubDialog onClose={() => setSettings(false)} /> : null}
    </div>
  );
}

let pushing = false;

async function pullNow() {
  const { github, setSync, mergeRemote } = useLibrary.getState();
  if (!github.owner.trim() || !github.repo.trim()) return;
  setSync("pulling", "正在从 GitHub 读取…");
  try {
    const remote = await pullSkills(github);
    if (useLibrary.getState().syncStatus === "pushing") return;
    mergeRemote(remote);
    setSync(
      "ok",
      remote.length > 0 ? `已读到 GitHub 上的 ${remote.length} 个技能` : "GitHub 上还没有技能，拖一个进来再同步。",
    );
  } catch (error) {
    if (useLibrary.getState().syncStatus === "pushing") return;
    setSync("error", error instanceof Error ? error.message : "读取失败");
  }
}

async function pushNow() {
  if (pushing) return;
  const state = useLibrary.getState();
  if (!state.github.token.trim()) {
    state.setSync("error", "还不能写入。打开右上角仓库，填一个有 Contents 权限的 token。");
    return;
  }
  pushing = true;
  state.setSync("pushing", "正在同步到 GitHub…");
  try {
    const latest = useLibrary.getState();
    const result = await pushSkills(latest.github, latest.skills);
    useLibrary.getState().markClean(new Date().toISOString());
    useLibrary.getState().setSync("ok", "已同步。AI 现在可以读到最新索引。");
    return result.url;
  } catch (error) {
    const message = error instanceof GithubError || error instanceof Error ? error.message : "同步失败";
    useLibrary.getState().setSync("error", message);
  } finally {
    pushing = false;
  }
}
