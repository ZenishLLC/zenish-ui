import { CalendarIcon, CreditCardIcon, FileTextIcon, MailIcon, MessageSquareIcon, TruckIcon } from "lucide-react";
import { Orbit } from "@/components/ui/orbit";

const tile = (icon: React.ReactNode) => <span className="grid size-10 place-items-center rounded-xl border border-border bg-card text-muted-foreground shadow-sm [&_svg]:size-4.5">{icon}</span>;

export default function OrbitDemo() {
  return (
    <Orbit
      size={330}
      center={<span className="grid size-16 place-items-center rounded-2xl bg-primary text-lg font-medium text-primary-foreground shadow-lg">Mk</span>}
      rings={[
        { items: [tile(<MailIcon key="mail" />), tile(<CalendarIcon key="calendar" />)] },
        { items: [tile(<CreditCardIcon key="card" />), tile(<TruckIcon key="truck" />), tile(<MessageSquareIcon key="chat" />), tile(<FileTextIcon key="file" />)], reverse: true },
      ]}
    />
  );
}
