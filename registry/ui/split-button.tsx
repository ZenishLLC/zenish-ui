"use client";

import { ChevronDownIcon } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";
import { Button, type ButtonProps } from "@/components/ui/button";
import { Menu, MenuContent, MenuItem, MenuTrigger } from "@/components/ui/menu";
import { cn } from "@/lib/utils";

/** Joins buttons into one bar with shared borders. */
export function ButtonGroup({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      role="group"
      data-slot="button-group"
      className={cn("inline-flex w-fit [&>*]:active:scale-100 [&>*:not(:first-child)]:-ms-px [&>*:not(:first-child)]:rounded-s-none [&>*:not(:last-child)]:rounded-e-none [&>*]:focus-visible:z-1", className)}
      {...props}
    />
  );
}

export type SplitButtonProps = Omit<ButtonProps, "className"> & {
  className?: string;
  /** Related actions behind the arrow. */
  options: { label: string; icon?: ReactNode; onSelect: () => void }[];
  menuLabel?: string;
};

export function SplitButton({ options, menuLabel = "More options", variant = "primary", size = "md", disabled, className, ...props }: SplitButtonProps) {
  return (
    <ButtonGroup className={className}>
      <Button variant={variant} size={size} disabled={disabled} {...props} />
      <Menu>
        <MenuTrigger render={<Button variant={variant} size={size} disabled={disabled} aria-label={menuLabel} className={cn("group/more px-1.5", variant !== "outline" && "ms-0! border-s border-s-current/20")} />}>
          <ChevronDownIcon className="transition-transform duration-200 ease-out group-data-popup-open/more:rotate-180" />
        </MenuTrigger>
        <MenuContent align="end">
          {options.map((option) => (
            <MenuItem key={option.label} icon={option.icon} onClick={option.onSelect}>
              {option.label}
            </MenuItem>
          ))}
        </MenuContent>
      </Menu>
    </ButtonGroup>
  );
}
