import { createFileRoute } from "@tanstack/react-router";
import { SkillApp } from "@/components/library/skill-app";

export const Route = createFileRoute("/")({
  component: Home,
});

function Home() {
  return <SkillApp />;
}
