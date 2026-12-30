"use client";

import { Button } from "@/components/ui/button";
import { Drawer, DrawerBody, DrawerClose, DrawerContent, DrawerDescription, DrawerFooter, DrawerHeader, DrawerTitle, DrawerTrigger } from "@/components/ui/drawer";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";

export default function DrawerDemo() {
  return (
    <div className="flex gap-2">
      {(["right", "bottom"] as const).map((side) => (
        <Drawer key={side} side={side}>
          <DrawerTrigger render={<Button variant="outline" />}>{side === "right" ? "Edit customer" : "From the bottom"}</DrawerTrigger>
          <DrawerContent>
            <DrawerHeader>
              <DrawerTitle>Edit customer</DrawerTitle>
              <DrawerDescription>Changes apply to the next invoice.</DrawerDescription>
            </DrawerHeader>
            <DrawerBody className="flex flex-col gap-4">
              <Field label="Company">
                <Input defaultValue="Harbor & Pine" />
              </Field>
              <Field label="Billing email">
                <Input type="email" defaultValue="accounts@harborpine.example" />
              </Field>
            </DrawerBody>
            <DrawerFooter>
              <DrawerClose render={<Button variant="ghost" />}>Cancel</DrawerClose>
              <DrawerClose render={<Button />}>Save changes</DrawerClose>
            </DrawerFooter>
          </DrawerContent>
        </Drawer>
      ))}
    </div>
  );
}
