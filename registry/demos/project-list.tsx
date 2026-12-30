"use client";

import { ProjectList } from "@/components/blocks/project-list";

let made = 8;

export default function ProjectListDemo() {
  return (
    <ProjectList
      onCreate={async () => {
        await new Promise((done) => setTimeout(done, 700));
        made += 1;
        return { href: `#proj-${made}` };
      }}
    />
  );
}
