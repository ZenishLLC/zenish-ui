import { AreaPage, areaText } from "@/site/components/area-page";
import { pageMeta } from "@/site/lib/page-meta";

export const metadata = pageMeta("/charts/", areaText.charts.title, areaText.charts.description);

export default function Page() {
  return <AreaPage slug="charts" />;
}
