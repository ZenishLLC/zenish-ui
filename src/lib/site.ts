export const repo = "ZenishLLC/zenish-ui";
export const repoUrl = `https://github.com/${repo}`;
export const siteUrl = "https://zenishllc.github.io/zenish-ui";

/** Next adds the base path to its own links. Frames, plain links and files need it added here. */
export const asset = (path: string) => `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}${path}`;

export const installCommand = (...names: string[]) => `npx shadcn@latest add ${names.map((name) => `${repo}/${name}`).join(" ")}`;
export const agentPrompt = (name: string, title: string) => `Add the ${title} from Zenish UI to this project. Read ${siteUrl}/docs/${name}.md for its props and an example, then install it with \`${installCommand(name)}\`. If the project does not have the Zenish theme yet, install that first with \`${installCommand("theme")}\`.`;
