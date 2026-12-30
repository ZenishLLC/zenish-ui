import { areas } from "../lib/menu";

export const mainLinks = [...areas.map((area) => ({ href: `/${area.slug}/`, label: area.title as string })), { href: "/docs/", label: "Docs" }];
