import { SeatMap } from "@/components/blocks/seat-map";

const hold = () => new Promise<void>((done) => setTimeout(done, 700));

export default function SeatMapDemo() {
  return <SeatMap onSelect={hold} />;
}
