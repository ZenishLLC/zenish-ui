import { WifiIcon } from "lucide-react";
import { QrCode } from "@/components/ui/qr-code";

export default function QrCodeDemo() {
  return (
    <div className="flex flex-col items-center gap-4 text-center">
      <QrCode value="WIFI:T:WPA;S:Marlow Kitchen;P:oakboard;;" label="Join the Marlow Kitchen Wi-Fi" mark={<WifiIcon strokeWidth={2.4} />} />
      <div>
        <p className="font-medium">Guest Wi-Fi</p>
        <p className="text-[13px] text-muted-foreground">Point your camera at the code to join</p>
      </div>
    </div>
  );
}
