import { AreaPage, areaText } from "@/site/components/area-page";
import { pageMeta } from "@/site/lib/page-meta";

export const metadata = pageMeta("/agents/", areaText.agents.title, areaText.agents.description);

export default function Page() {
  return <AreaPage slug="agents" />;
}
