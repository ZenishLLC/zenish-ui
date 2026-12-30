import { Invoice } from "@/components/blocks/invoice";
import { toast } from "@/components/ui/toast";

export default function InvoiceDemo() {
  return <Invoice onDownload={() => void toast({ title: "Invoice saved", description: "2027-0412.pdf is in your downloads." })} />;
}
