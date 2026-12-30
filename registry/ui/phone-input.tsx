"use client";

import { CheckIcon, ChevronDownIcon } from "lucide-react";
import { Combobox } from "@base-ui/react/combobox";
import { useRef, useState } from "react";
import { fieldSurface } from "@/components/ui/input";
import { itemSurface, popupSurface } from "@/components/ui/menu";
import { cn } from "@/lib/utils";

export type PhoneCountry = { code: string; name: string; dial: string; /** Digits are filled into each #. */ mask?: string };

export const phoneCountries: PhoneCountry[] = [
  { code: "AU", name: "Australia", dial: "61", mask: "### ### ###" },
  { code: "BR", name: "Brazil", dial: "55", mask: "## #####-####" },
  { code: "CA", name: "Canada", dial: "1", mask: "(###) ###-####" },
  { code: "CN", name: "China", dial: "86", mask: "### #### ####" },
  { code: "FR", name: "France", dial: "33", mask: "# ## ## ## ##" },
  { code: "DE", name: "Germany", dial: "49", mask: "#### ########" },
  { code: "HK", name: "Hong Kong", dial: "852", mask: "#### ####" },
  { code: "IN", name: "India", dial: "91", mask: "##### #####" },
  { code: "IT", name: "Italy", dial: "39", mask: "### ### ####" },
  { code: "JP", name: "Japan", dial: "81", mask: "##-####-####" },
  { code: "KE", name: "Kenya", dial: "254", mask: "### ######" },
  { code: "MX", name: "Mexico", dial: "52", mask: "## #### ####" },
  { code: "NL", name: "Netherlands", dial: "31", mask: "# ########" },
  { code: "NG", name: "Nigeria", dial: "234", mask: "### ### ####" },
  { code: "PT", name: "Portugal", dial: "351", mask: "### ### ###" },
  { code: "SG", name: "Singapore", dial: "65", mask: "#### ####" },
  { code: "ZA", name: "South Africa", dial: "27", mask: "## ### ####" },
  { code: "KR", name: "South Korea", dial: "82", mask: "##-####-####" },
  { code: "ES", name: "Spain", dial: "34", mask: "### ## ## ##" },
  { code: "SE", name: "Sweden", dial: "46", mask: "##-### ## ##" },
  { code: "GB", name: "United Kingdom", dial: "44", mask: "#### ######" },
  { code: "US", name: "United States", dial: "1", mask: "(###) ###-####" },
];

const digitsOf = (text: string) => text.replace(/\D/g, "");
export function formatPhone(digits: string, mask = "### ### ### ###") {
  let at = 0;
  let out = "";
  for (const char of mask) {
    if (at >= digits.length) break;
    out += char === "#" ? digits[at++] : char;
  }
  return out + digits.slice(at);
}

export type PhoneInputProps = {
  /** E.164, such as "+14155550132". */
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  defaultCountry?: string;
  countries?: PhoneCountry[];
  id?: string;
  name?: string;
  disabled?: boolean;
  invalid?: boolean;
  className?: string;
  "aria-label"?: string;
};

/** Formats while typing and reads pasted international numbers. Validate on the server before you call or text. */
export function PhoneInput({ value, defaultValue = "", onValueChange, defaultCountry = "US", countries = phoneCountries, id, name, disabled, invalid, className, "aria-label": ariaLabel }: PhoneInputProps) {
  const find = (full: string) => (full.startsWith("+") ? [...countries].sort((a, b) => b.dial.length - a.dial.length).find((country) => digitsOf(full).startsWith(country.dial)) : undefined);
  const [inner, setInner] = useState(defaultValue);
  const [code, setCode] = useState(() => (find(value ?? defaultValue)?.dial === countries.find((c) => c.code === defaultCountry)?.dial ? defaultCountry : (find(value ?? defaultValue)?.code ?? defaultCountry)));
  const input = useRef<HTMLInputElement>(null);
  const full = value ?? inner;
  const country = countries.find((entry) => entry.code === code) ?? countries[0]!;
  const digits = digitsOf(full).startsWith(country.dial) ? digitsOf(full).slice(country.dial.length) : digitsOf(full);
  const set = (next: PhoneCountry, local: string) => {
    const out = local ? `+${next.dial}${local}` : "";
    setInner(out);
    onValueChange?.(out);
  };
  const type = (text: string) => {
    const pasted = text.trim().startsWith("+") ? find(text.trim()) : undefined;
    if (pasted) {
      const keep = pasted.dial === country.dial ? country : pasted;
      setCode(keep.code);
      return set(keep, digitsOf(text).slice(keep.dial.length, keep.dial.length + 14));
    }
    let next = digitsOf(text);
    // Deleting a bracket or space should also delete the digit before it.
    if (next === digits && text.length < formatPhone(digits, country.mask).length) next = digits.slice(0, -1);
    set(country, next.slice(0, 14));
  };
  return (
    <div
      dir="ltr"
      data-slot="phone-input"
      className={cn(...fieldSurface, "flex h-8 w-full items-center rounded-lg text-sm has-[input:focus-visible]:border-ring has-[input:focus-visible]:ring-3 has-[input:focus-visible]:ring-ring/20", invalid && "border-destructive", disabled && "pointer-events-none opacity-50", className)}
    >
      <Combobox.Root
        items={countries}
        value={country}
        itemToStringLabel={(item: PhoneCountry) => `${item.name} +${item.dial}`}
        onValueChange={(next) => {
          if (!next) return;
          setCode(next.code);
          set(next, digits);
          requestAnimationFrame(() => input.current?.focus());
        }}
      >
        <Combobox.Trigger aria-label={`Country: ${country.name}, +${country.dial}`} disabled={disabled} className="flex h-full shrink-0 cursor-default items-center gap-1 rounded-s-lg border-e border-border ps-2.5 pe-1.5 text-[13px] outline-none hover:bg-accent focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring">
          <span className="font-medium">{country.code}</span>
          <span className="text-muted-foreground tabular-nums">+{country.dial}</span>
          <ChevronDownIcon className="size-3.5 text-muted-foreground" />
        </Combobox.Trigger>
        <Combobox.Portal>
          <Combobox.Positioner align="start" sideOffset={6} className="z-50 outline-none">
            <Combobox.Popup aria-label="Choose a country" className={cn(popupSurface, "flex max-h-72 w-64 flex-col overflow-hidden")}>
              <Combobox.Input placeholder="Search countries" className="h-10 shrink-0 border-b border-border bg-transparent px-3.5 text-sm outline-none placeholder:text-muted-foreground pointer-coarse:text-base" />
              <Combobox.Empty className="px-3 py-6 text-center text-[13px] text-muted-foreground empty:hidden">No country found.</Combobox.Empty>
              <Combobox.List className="min-h-0 overflow-y-auto overscroll-contain p-1 empty:hidden">
                {(item: PhoneCountry) => (
                  <Combobox.Item key={item.code} value={item} className={itemSurface}>
                    <span className="w-6 text-xs font-medium text-muted-foreground">{item.code}</span>
                    <span className="flex-1 truncate">{item.name}</span>
                    <span className="text-[13px] text-muted-foreground tabular-nums">+{item.dial}</span>
                    <Combobox.ItemIndicator className="text-brand">
                      <CheckIcon />
                    </Combobox.ItemIndicator>
                  </Combobox.Item>
                )}
              </Combobox.List>
            </Combobox.Popup>
          </Combobox.Positioner>
        </Combobox.Portal>
      </Combobox.Root>
      <input
        ref={input}
        id={id}
        type="tel"
        inputMode="tel"
        autoComplete="tel"
        disabled={disabled}
        aria-label={ariaLabel}
        aria-invalid={invalid || undefined}
        placeholder={country.mask?.replace(/#/g, "0")}
        value={formatPhone(digits, country.mask)}
        onChange={(event) => type(event.target.value)}
        className="h-full min-w-0 flex-1 bg-transparent px-2.5 tabular-nums outline-none placeholder:text-muted-foreground/75 pointer-coarse:text-base"
      />
      {name ? <input type="hidden" name={name} value={full} /> : null}
    </div>
  );
}
