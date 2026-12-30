import { AreaPage, areaText } from "@/site/components/area-page";
import { pageMeta } from "@/site/lib/page-meta";

export const metadata = pageMeta("/components/", areaText.components.title, areaText.components.description);

export default function Page() {
  return <AreaPage slug="components" />;
}
