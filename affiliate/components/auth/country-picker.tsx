"use client"

import { useMemo, useState } from "react"
import { ChevronDown, MapPin } from "lucide-react"
import { AFFILIATE_COUNTRIES, affiliateCountry } from "@easner/shared/affiliate-country"
import { Button } from "@/components/ui/button"
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command"
import { CountryFlag } from "@/components/ui/country-flag"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"

/** Same order the Easner sign-up pickers lead with (banking repo country-picker-order.ts), then A to Z. */
const PRIORITY = ["US", "EE", "NG", "GB", "CA"]

/**
 * Apply → Country, built like the Business sign-up picker: a 48px trigger with the flag and name, then a searchable
 * list with a flag on every row. Only countries where a person can open an Easner account (Connect pays them there).
 */
export function CountryPicker({ value, onChange, id }: { value: string; onChange: (code: string) => void; id?: string }) {
  const [open, setOpen] = useState(false)
  const selected = affiliateCountry(value)
  const countries = useMemo(
    () =>
      [...AFFILIATE_COUNTRIES].sort((a, b) => {
        const ra = PRIORITY.indexOf(a.code)
        const rb = PRIORITY.indexOf(b.code)
        if (ra !== rb) return (ra === -1 ? PRIORITY.length : ra) - (rb === -1 ? PRIORITY.length : rb)
        return a.name.localeCompare(b.name)
      }),
    [],
  )
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button id={id} type="button" variant="outline" role="combobox" aria-expanded={open} className="h-12 w-full justify-between font-normal">
          {selected ? (
            <span className="flex items-center gap-2">
              <CountryFlag code={selected.code} size={22} />
              <span className="text-sm">{selected.name}</span>
            </span>
          ) : (
            <span className="flex items-center gap-2">
              <MapPin className="size-4 text-muted-foreground" aria-hidden="true" />
              <span className="text-sm text-muted-foreground">Choose your country</span>
            </span>
          )}
          <ChevronDown className="ml-2 size-4 shrink-0 opacity-50" aria-hidden="true" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[var(--radix-popover-trigger-width)] p-0" align="start" side="bottom" sideOffset={4}>
        <Command>
          <CommandInput placeholder="Search countries" className="h-9 text-sm" />
          <CommandList className="max-h-[240px]">
            <CommandEmpty className="py-6 text-center text-sm">No country found.</CommandEmpty>
            <CommandGroup>
              {countries.map((country) => (
                <CommandItem
                  key={country.code}
                  value={`${country.name} ${country.code}`}
                  onSelect={() => {
                    onChange(country.code)
                    setOpen(false)
                  }}
                  className="text-sm"
                >
                  <span className="flex w-full items-center gap-2">
                    <CountryFlag code={country.code} size={22} />
                    <span className="flex-1">{country.name}</span>
                  </span>
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  )
}
