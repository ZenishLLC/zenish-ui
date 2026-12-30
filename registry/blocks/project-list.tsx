"use client";
import { Badge } from "@/components/ui/badge";
import { DataTable } from "@/components/ui/data-table";
import { cn } from "@/lib/utils";
import { type ComponentProps } from "react";

export type ProjectListProps = Omit<ComponentProps<"section">, "heading" | "loading" | "projects"> & {
  heading?: string;
  loading?: boolean;
  projects?: { title: string; client: string; status: string; href: string }[];
};
export function ProjectList({
  heading = "Print projects",
  loading = false,
  projects = [
    { title: "Estuary", client: "Atlas Press", status: "Proofing", href: "/projects/0" },
    { title: "Pocket maps", client: "East Pier", status: "At press", href: "/projects/1" },
    { title: "Wild gardens", client: "Hill Studio", status: "Approved", href: "/projects/2" },
    { title: "Lantern", client: "West Books", status: "Draft", href: "/projects/3" },
  ],
  className,
  ...rest
}: ProjectListProps) {
  return (
    <section
      data-slot="project-list"
      className={cn(
        "mx-auto w-full px-5 py-12 text-sm [overflow-wrap:anywhere] sm:px-8 sm:py-20 max-w-4xl",
        className,
      )}
      {...rest}
    >
      <h2 className="text-balance text-3xl font-medium tracking-tight">{heading}</h2>
      <DataTable
        className="mt-7"
        rows={projects}
        loading={loading}
        getId={(p) => p.href}
        searchText={(p) => [p.title, p.client, p.status].join(" ")}
        searchPlaceholder="Search projects"
        columns={[
          {
            id: "title",
            header: "Project",
            sort: (p) => p.title,
            cell: (p) => (
              <a href={p.href} className="block hover:underline">
                {p.title}
                <span className="block text-xs text-muted-foreground">{p.client}</span>
              </a>
            ),
          },
          { id: "status", header: "Status", sort: (p) => p.status, cell: (p) => <Badge dot>{p.status}</Badge> },
        ]}
      />
    </section>
  );
}
