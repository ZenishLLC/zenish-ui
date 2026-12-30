import { AreaPage, areaText } from "@/site/components/area-page";
import { pageMeta } from "@/site/lib/page-meta";

export const metadata = pageMeta("/blocks/", areaText.blocks.title, areaText.blocks.description);

export default function Page() {
  return <AreaPage slug="blocks" />;
}
