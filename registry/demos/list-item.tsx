"use client";

import { BellIcon, ChevronRightIcon, CreditCardIcon, GlobeIcon, ShieldIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { List, ListItem } from "@/components/ui/list-item";
import { Switch } from "@/components/ui/switch";

const more = <ChevronRightIcon className="size-4 rtl:-scale-x-100" />;

export default function ListItemDemo() {
  return (
    <List className="max-w-96">
      <ListItem media={<CreditCardIcon />} title="Billing" description="Team plan, renews on March 4" trailing={more} render={<a href="#billing" />} />
      <ListItem media={<GlobeIcon />} title="Language" trailing={<>English {more}</>} render={<button type="button" />} />
      <ListItem media={<BellIcon />} title="Notifications" description="Mentions and review requests" trailing={<Switch defaultChecked aria-label="Notifications" />} />
      <ListItem media={<ShieldIcon />} title="Two-factor sign-in" trailing={<><Badge tone="warning" dot>Off</Badge> {more}</>} render={<a href="#security" />} />
    </List>
  );
}
