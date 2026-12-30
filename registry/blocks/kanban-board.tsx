"use client";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Menu, MenuContent, MenuItem, MenuTrigger } from "@/components/ui/menu";
import { useAgentValue } from "@/hooks/use-agent-value";
import { cn } from "@/lib/utils";
import { ChevronDownIcon } from "lucide-react";
import { type ComponentProps, useRef, useState } from "react";

export type KanbanBoardProps = Omit<
  ComponentProps<"section">,
  "heading" | "stages" | "value" | "defaultValue" | "onValueChange"
> & {
  heading?: string;
  stages?: string[];
  value?: { id: string; title: string; owner: string; stage: string }[];
  defaultValue?: { id: string; title: string; owner: string; stage: string }[];
  onValueChange?: (next: { id: string; title: string; owner: string; stage: string }[]) => void;
};
export function KanbanBoard({
  heading = "Production board",
  stages = ["Queued", "In progress", "Done"],
  value,
  defaultValue = [
    { id: "0", title: "Order cover stock", owner: "Lea Ford", stage: "Queued" },
    { id: "1", title: "Trim sample sheets", owner: "Sana Bell", stage: "Queued" },
    { id: "2", title: "Check folios", owner: "Lea Ford", stage: "In progress" },
    { id: "3", title: "Bind the dummy", owner: "Mio Reed", stage: "Done" },
  ],
  onValueChange,
  className,
  ...rest
}: KanbanBoardProps) {
  const [current, change] = useAgentValue(value, defaultValue, onValueChange);
  const [notice, setNotice] = useState("");
  const focusAfterMove = useRef<string | null>(null);
  function move(id: string, stage: string) {
    const task = current.find((t) => t.id === id);
    if (!task || task.stage === stage) return;
    change(current.map((t) => (t.id === id ? { ...t, stage } : t)));
    setNotice(task.title + " moved to " + stage);
  }
  return (
    <section
      data-slot="kanban-board"
      className={cn(
        "mx-auto w-full px-5 py-12 text-sm [overflow-wrap:anywhere] sm:px-8 sm:py-20 max-w-6xl",
        className,
      )}
      {...rest}
    >
      <h2 className="text-balance text-3xl font-medium tracking-tight">{heading}</h2>
      <p className="mt-3 text-muted-foreground">Drag a task or use its move menu.</p>
      <p role="status" className="sr-only">
        {notice}
      </p>
      <div className="mt-7 grid gap-4 md:grid-cols-3">
        {stages.map((stage) => {
          const tasks = current.filter((t) => t.stage === stage);
          return (
            <div
              key={stage}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                move(e.dataTransfer.getData("text/plain"), stage);
              }}
              className="min-h-36 rounded-2xl bg-tray p-3"
            >
              <h3 className="mb-4 flex items-center justify-between px-2 pt-2 font-medium">
                {stage}
                <Badge>{tasks.length}</Badge>
              </h3>
              {tasks.map((t) => (
                <Card
                  key={t.id}
                  draggable
                  onDragStart={(e) => e.dataTransfer.setData("text/plain", t.id)}
                  className="mb-3 grid gap-5 p-4"
                >
                  <p className="font-medium">{t.title}</p>
                  <div className="flex items-center justify-between">
                    <Avatar size="sm" name={t.owner} />
                    <Menu>
                      <MenuTrigger
                        render={
                          <Button
                            ref={(node) => {
                              if (node && focusAfterMove.current === t.id) {
                                focusAfterMove.current = null;
                                node.focus();
                              }
                            }}
                            variant="outline"
                            size="sm"
                            aria-label={"Move " + t.title}
                          />
                        }
                      >
                        Move
                        <ChevronDownIcon />
                      </MenuTrigger>
                      <MenuContent>
                        {stages
                          .filter((s) => s !== stage)
                          .map((s) => (
                            <MenuItem
                              key={s}
                              onClick={() => {
                                focusAfterMove.current = t.id;
                                move(t.id, s);
                              }}
                            >
                              {s}
                            </MenuItem>
                          ))}
                      </MenuContent>
                    </Menu>
                  </div>
                </Card>
              ))}
              {!tasks.length && <p className="p-3 text-muted-foreground">No tasks here</p>}
            </div>
          );
        })}
      </div>
    </section>
  );
}
