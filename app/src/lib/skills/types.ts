export type SkillSource = "starter" | "drop" | "github" | "written";

export type Skill = {
  slug: string;
  title: string;
  description: string;
  body: string;
  tags: string[];
  updatedAt: string;
  dirty: boolean;
  source: SkillSource;
};

export type GithubTarget = {
  owner: string;
  repo: string;
  branch: string;
  token: string;
  autoSync: boolean;
};

export const DEFAULT_GITHUB: GithubTarget = {
  owner: "nicolbolas314",
  repo: "skill-library",
  branch: "main",
  token: "",
  autoSync: false,
};
