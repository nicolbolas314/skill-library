import { Search } from "lucide-react";
import { useMemo } from "react";
import { useLibrary } from "@/lib/skills/store";
import { cx, fieldClass } from "./ui";

export function Shelf() {
  const skills = useLibrary((state) => state.skills);
  const query = useLibrary((state) => state.query);
  const filter = useLibrary((state) => state.filter);
  const selected = useLibrary((state) => state.selectedSlug);
  const setQuery = useLibrary((state) => state.setQuery);
  const setFilter = useLibrary((state) => state.setFilter);
  const select = useLibrary((state) => state.select);

  const tags = useMemo(() => {
    const counts = new Map<string, number>();
    for (const skill of skills) {
      for (const tag of skill.tags) counts.set(tag, (counts.get(tag) ?? 0) + 1);
    }
    return [...counts.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], "zh"));
  }, [skills]);

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return skills.filter((skill) => {
      if (filter === "dirty" && !skill.dirty) return false;
      if (!needle) return true;
      return (
        skill.title.toLowerCase().includes(needle) ||
        skill.slug.includes(needle) ||
        skill.description.toLowerCase().includes(needle) ||
        skill.tags.some((tag) => tag.toLowerCase().includes(needle))
      );
    });
  }, [skills, query, filter]);

  return (
    <section>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative min-w-0 flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="搜索名称、调用名或触发条件"
            aria-label="搜索技能"
            className={cx(fieldClass, "h-11 pl-9")}
          />
        </div>
        <div className="flex gap-2">
          {(
            [
              ["all", "全部"],
              ["dirty", "未同步"],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setFilter(id)}
              className={cx(
                "h-11 rounded-xl px-3 text-sm",
                filter === id ? "bg-ink text-paper" : "border border-line bg-surface text-muted",
              )}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
      {tags.length > 0 ? (
        <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
          {tags.map(([tag, count]) => {
            const on = query.trim() === tag;
            return (
              <button
                key={tag}
                type="button"
                onClick={() => setQuery(on ? "" : tag)}
                className={cx(
                  "h-11 shrink-0 rounded-full px-3 text-sm",
                  on ? "bg-cinnabar text-cinnabar-ink" : "bg-surface text-muted",
                )}
              >
                {tag}
                <span className="ml-1 opacity-70">{count}</span>
              </button>
            );
          })}
        </div>
      ) : null}

      {visible.length === 0 ? (
        <p className="mt-8 rounded-card border border-line bg-surface px-5 py-10 text-center text-sm text-muted">
          {skills.length === 0 ? "库是空的。把一个技能拖进来，或手写一个。" : "没有符合的技能。"}
        </p>
      ) : (
        <ul className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {visible.map((skill, index) => {
            const active = skill.slug === selected;
            return (
              <li key={skill.slug}>
                <button
                  type="button"
                  onClick={() => select(skill.slug)}
                  className={cx(
                    "flex h-full w-full flex-col rounded-card border bg-surface p-4 text-left transition hover:-translate-y-0.5",
                    active ? "border-cinnabar" : "border-line hover:border-cinnabar/40",
                  )}
                >
                  <span className="flex items-start justify-between gap-3">
                    <span className="font-serif text-lg leading-snug text-ink">{skill.title}</span>
                    <span className="shrink-0 text-xs tracking-widest text-cinnabar">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                  </span>
                  <span className="mt-1 text-xs tracking-wide text-muted">{skill.slug}</span>
                  <span className="mt-3 line-clamp-3 text-sm leading-relaxed text-muted">
                    {skill.description}
                  </span>
                  <span className="mt-4 flex flex-wrap gap-1.5">
                    {skill.tags.map((tag) => (
                      <span key={tag} className="rounded-full bg-paper px-2 py-0.5 text-xs text-muted">
                        {tag}
                      </span>
                    ))}
                    {skill.dirty ? (
                      <span className="rounded-full bg-paper px-2 py-0.5 text-xs text-cinnabar">未同步</span>
                    ) : null}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
