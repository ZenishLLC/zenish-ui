"use client";
import { type ComponentProps, useState, useEffect } from "react";
import { Tabs, Tab, TabsList, TabsPanel } from "@/components/ui/tabs";
import { MessageActions } from "@/components/ai/message-actions";
import { useAgentValue } from "@/hooks/use-agent-value";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
type Token = { content: string; color?: string };
export type CodeBlockProps = Omit<ComponentProps<"div">, keyof CodeBlockData> & CodeBlockData;
type CodeBlockData = {
  files: { name: string; code: string; language: import("shiki").BundledLanguage | "text"; highlight?: number[] }[];
  lineNumbers?: boolean;
  value?: string;
  defaultValue?: string;
  onValueChange?: (name: string) => void;
};
export function CodeBlock({
  files,
  lineNumbers = true,
  value,
  defaultValue = files[0]?.name ?? "",
  onValueChange,
  className,
  ...props
}: CodeBlockProps) {
  const [name, set] = useAgentValue(value, defaultValue, onValueChange);
  const file = files.find((f) => f.name === name) ?? files[0];
  const [result, save] = useState<{ code: string; lang: string; lines: Token[][] }>();
  const code = file?.code ?? "",
    lang = file?.language ?? "text";
  useEffect(() => {
    let active = true;
    import("shiki")
      .then(async ({ codeToTokens, createCssVariablesTheme }) => {
        const theme = createCssVariablesTheme({ name: "zenish" });
        const { tokens } = await codeToTokens(code, { lang, theme });
        if (active) save({ code, lang, lines: tokens });
      })
      .catch(() => {
        /* Unknown grammars keep the plain text fallback. */
      });
    return () => {
      active = false;
    };
  }, [code, lang]);
  const lines: Token[][] =
    result?.code === code && result.lang === lang ? result.lines : code.split("\n").map((content) => [{ content }]);
  return (
    <Card
      data-slot="code-block"
      className={cn("w-full max-w-md min-w-0 overflow-hidden", className)}
      {...props}
    >
      <Tabs value={file?.name} onValueChange={(v) => set(String(v))} className="gap-0">
        <div className="flex items-center justify-between gap-2 border-b px-(--pad) py-1">
          <TabsList variant="underline" aria-label="Files" className="border-0">
            {files.map((f) => (
              <Tab key={f.name} value={f.name}>
                {f.name}
              </Tab>
            ))}
          </TabsList>
          {file && <MessageActions text={code} />}
        </div>
        {file && (
          <TabsPanel value={file.name}>
            <pre dir="ltr" tabIndex={0} className="overflow-auto py-3 text-xs leading-6">
              {lines.map((tokens, i) => (
                <code
                  key={i}
                  className={cn(
                    "block min-h-6 whitespace-pre-wrap wrap-anywhere border-s-2 border-transparent px-(--pad)",
                    lineNumbers && "ps-[calc(var(--pad)+1.5rem)] -indent-6 [&>span:first-child]:indent-0",
                    file.highlight?.includes(i + 1) && "border-brand bg-brand/8",
                  )}
                >
                  {lineNumbers && (
                    <span aria-hidden className="me-4 inline-block min-w-2 text-end text-muted-foreground">
                      {i + 1}
                    </span>
                  )}
                  {tokens.map((t, j) => (
                    <span
                      key={j}
                      className={cn(
                        t.color?.includes("keyword") && "text-brand",
                        t.color?.includes("string") && "text-success",
                      )}
                    >
                      {t.content}
                    </span>
                  ))}
                </code>
              ))}
            </pre>
          </TabsPanel>
        )}
      </Tabs>
    </Card>
  );
}
