import { create } from "zustand";
import { persist } from "zustand/middleware";
import { isSlug, uniqueSlug } from "./parse";
import { starters } from "./starters";
import { DEFAULT_GITHUB, type GithubTarget, type Skill } from "./types";

type SyncStatus = "idle" | "pulling" | "pushing" | "ok" | "error";

type LibraryState = {
  skills: Skill[];
  removedSlugs: string[];
  selectedSlug: string | null;
  query: string;
  filter: "all" | "dirty";
  github: GithubTarget;
  lastSyncAt: string | null;
  syncStatus: SyncStatus;
  syncMessage: string;
  select: (slug: string | null) => void;
  setQuery: (query: string) => void;
  setFilter: (filter: "all" | "dirty") => void;
  setGithub: (patch: Partial<GithubTarget>) => void;
  setSync: (status: SyncStatus, message: string) => void;
  markClean: (when: string) => void;
  mergeRemote: (remote: Skill[]) => void;
  addSkills: (incoming: Skill[]) => string[];
  updateSkill: (slug: string, patch: Partial<Pick<Skill, "slug" | "title" | "description" | "body" | "tags">>) => void;
  removeSkill: (slug: string) => void;
  ensureBundled: (bundled: Skill[]) => void;
};

const RETIRED_EXAMPLES = [
  "code-review",
  "polish-zh",
  "meeting-notes",
  "translate-review",
  "task-breakdown",
];

type PersistedLibrary = {
  skills: Skill[];
  removedSlugs: string[];
  github: GithubTarget;
  lastSyncAt: string | null;
};

function withoutExamples(state: PersistedLibrary): PersistedLibrary {
  const drop = new Set(RETIRED_EXAMPLES);
  return {
    ...state,
    skills: state.skills.filter((skill) => !drop.has(skill.slug)),
    removedSlugs: [...new Set([...state.removedSlugs, ...RETIRED_EXAMPLES])],
  };
}

function sortSkills(skills: Skill[]): Skill[] {
  return skills.slice().sort((a, b) => a.title.localeCompare(b.title, "zh"));
}

export const useLibrary = create<LibraryState>()(
  persist(
    (set, get) => ({
      skills: starters,
      removedSlugs: [],
      selectedSlug: null,
      query: "",
      filter: "all",
      github: DEFAULT_GITHUB,
      lastSyncAt: null,
      syncStatus: "idle",
      syncMessage: "",
      select: (slug) => set({ selectedSlug: slug }),
      setQuery: (query) => set({ query }),
      setFilter: (filter) => set({ filter }),
      setGithub: (patch) => set({ github: { ...get().github, ...patch } }),
      setSync: (syncStatus, syncMessage) => set({ syncStatus, syncMessage }),
      markClean: (when) =>
        set({
          lastSyncAt: when,
          removedSlugs: [],
          skills: get().skills.map((skill) => ({ ...skill, dirty: false })),
        }),
      mergeRemote: (remote) => {
        const removed = new Set(get().removedSlugs);
        const local = new Map(get().skills.map((skill) => [skill.slug, skill]));
        for (const skill of remote) {
          if (removed.has(skill.slug)) continue;
          const current = local.get(skill.slug);
          if (!current || !current.dirty) local.set(skill.slug, { ...skill, dirty: false });
        }
        const skills = sortSkills([...local.values()]);
        const selected = get().selectedSlug;
        set({
          skills,
          selectedSlug: selected && skills.some((skill) => skill.slug === selected) ? selected : null,
        });
      },
      addSkills: (incoming) => {
        const skills = get().skills.slice();
        const removed = new Set(get().removedSlugs);
        const touched: string[] = [];
        for (const skill of incoming) {
          const slug = uniqueSlug(
            skills.filter((item) => item.slug !== skill.slug).map((item) => item.slug),
            skill.slug,
          );
          const next = { ...skill, slug, dirty: true, updatedAt: new Date().toISOString() };
          const index = skills.findIndex((item) => item.slug === slug);
          if (index >= 0) skills[index] = { ...skills[index], ...next, source: skills[index].source };
          else skills.push(next);
          removed.delete(slug);
          touched.push(slug);
        }
        set({
          skills: sortSkills(skills),
          removedSlugs: [...removed],
          selectedSlug: touched.at(-1) ?? get().selectedSlug,
        });
        return touched;
      },
      updateSkill: (slug, patch) => {
        const skills = get().skills.slice();
        const index = skills.findIndex((skill) => skill.slug === slug);
        if (index < 0) return;
        const current = skills[index];
        let nextSlug = current.slug;
        const removed = new Set(get().removedSlugs);
        if (patch.slug && patch.slug !== current.slug) {
          if (!isSlug(patch.slug)) return;
          nextSlug = uniqueSlug(
            skills.filter((skill) => skill.slug !== current.slug).map((skill) => skill.slug),
            patch.slug,
          );
          removed.add(current.slug);
          removed.delete(nextSlug);
        }
        skills[index] = {
          ...current,
          ...patch,
          slug: nextSlug,
          dirty: true,
          updatedAt: new Date().toISOString(),
        };
        set({ skills: sortSkills(skills), removedSlugs: [...removed], selectedSlug: nextSlug });
      },
      removeSkill: (slug) => {
        const skills = get().skills.filter((skill) => skill.slug !== slug);
        const removed = new Set(get().removedSlugs);
        removed.add(slug);
        const selected = get().selectedSlug === slug ? (skills[0]?.slug ?? null) : get().selectedSlug;
        set({ skills, removedSlugs: [...removed], selectedSlug: selected });
      },
      ensureBundled: (bundled) => {
        const removed = new Set(get().removedSlugs);
        const local = new Map(get().skills.map((skill) => [skill.slug, skill]));
        let changed = false;
        for (const skill of bundled) {
          if (removed.has(skill.slug) || local.has(skill.slug)) continue;
          local.set(skill.slug, { ...skill, dirty: false });
          changed = true;
        }
        if (!changed) return;
        const skills = sortSkills([...local.values()]);
        set({ skills });
      },
    }),
    {
      name: "skillbind",
      skipHydration: true,
      version: 2,
      migrate: (persisted, version) => {
        if (!persisted || typeof persisted !== "object") return persisted as PersistedLibrary;
        const state = persisted as PersistedLibrary;
        if (version >= 2) return state;
        return withoutExamples({
          skills: state.skills ?? [],
          removedSlugs: state.removedSlugs ?? [],
          github: state.github ?? DEFAULT_GITHUB,
          lastSyncAt: state.lastSyncAt ?? null,
        });
      },
      partialize: (state) => ({
        skills: state.skills,
        removedSlugs: state.removedSlugs,
        github: state.github,
        lastSyncAt: state.lastSyncAt,
      }),
    },
  ),
);
