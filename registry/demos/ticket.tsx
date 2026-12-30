import { Ticket, TicketBars } from "@/components/ui/ticket";

export default function TicketDemo() {
  return (
    <Ticket
      title="Harbor Choir, winter concert"
      subtitle="St. Anne's Hall, Vancouver"
      facts={[
        { label: "Date", value: "Sat, Feb 27" },
        { label: "Doors", value: "19:00" },
        { label: "Row", value: "F" },
        { label: "Seat", value: "12" },
      ]}
      stub={<TicketBars value="HC-0227-F12" />}
    />
  );
}
