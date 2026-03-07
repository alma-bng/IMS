"use client"

import * as React from "react"
import { format, subDays, startOfMonth, endOfMonth, subMonths } from "date-fns"
import { Calendar as CalendarIcon } from "lucide-react"
import type { DateRange } from "react-day-picker"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

export function DateRangePicker({
  className,
}: React.HTMLAttributes<HTMLDivElement>) {
  const [date, setDate] = React.useState<DateRange | undefined>({
    from: subDays(new Date(), 29),
    to: new Date(),
  })
  const [preset, setPreset] = React.useState<string>("last-30-days")

  const handlePresetChange = (value: string) => {
    setPreset(value)
    const now = new Date()
    switch (value) {
      case "today":
        setDate({ from: now, to: now })
        break
      case "yesterday":
        const yesterday = subDays(now, 1)
        setDate({ from: yesterday, to: yesterday })
        break
      case "last-7-days":
        setDate({ from: subDays(now, 6), to: now })
        break
      case "last-30-days":
        setDate({ from: subDays(now, 29), to: now })
        break
      case "this-month":
        setDate({ from: startOfMonth(now), to: endOfMonth(now) })
        break
      case "last-month":
        const lastMonthStart = startOfMonth(subMonths(now, 1));
        const lastMonthEnd = endOfMonth(subMonths(now, 1));
        setDate({ from: lastMonthStart, to: lastMonthEnd });
        break
      default:
        break
    }
  }

  return (
    <div className={cn("grid gap-2", className)}>
      <Popover>
        <PopoverTrigger asChild>
          <Button
            id="date"
            variant={"outline"}
            className={cn(
              "w-full justify-start text-left font-normal sm:w-[260px]",
              !date && "text-muted-foreground"
            )}
          >
            <CalendarIcon className="mr-2 h-4 w-4" />
            {date?.from ? (
              date.to ? (
                <>
                  {format(date.from, "LLL dd, y")} -{" "}
                  {format(date.to, "LLL dd, y")}
                </>
              ) : (
                format(date.from, "LLL dd, y")
              )
            ) : (
              <span>Pick a date</span>
            )}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0" align="end">
           <div className="flex items-start">
             <div className="hidden flex-col gap-1 border-r p-3 sm:flex">
                <div className="grid gap-1">
                    <Button variant={preset === 'today' ? 'secondary' : 'ghost'} onClick={() => handlePresetChange('today')} className="justify-start h-8 px-2 text-sm">Today</Button>
                    <Button variant={preset === 'yesterday' ? 'secondary' : 'ghost'} onClick={() => handlePresetChange('yesterday')} className="justify-start h-8 px-2 text-sm">Yesterday</Button>
                    <Button variant={preset === 'last-7-days' ? 'secondary' : 'ghost'} onClick={() => handlePresetChange('last-7-days')} className="justify-start h-8 px-2 text-sm">Last 7 days</Button>
                    <Button variant={preset === 'last-30-days' ? 'secondary' : 'ghost'} onClick={() => handlePresetChange('last-30-days')} className="justify-start h-8 px-2 text-sm">Last 30 days</Button>
                    <Button variant={preset === 'this-month' ? 'secondary' : 'ghost'} onClick={() => handlePresetChange('this-month')} className="justify-start h-8 px-2 text-sm">This month</Button>
                    <Button variant={preset === 'last-month' ? 'secondary' : 'ghost'} onClick={() => handlePresetChange('last-month')} className="justify-start h-8 px-2 text-sm">Last month</Button>
                </div>
            </div>
            <div className="flex flex-col">
                 <div className="flex items-center justify-center border-b p-3 sm:hidden">
                     <Select value={preset} onValueChange={handlePresetChange}>
                        <SelectTrigger>
                            <SelectValue placeholder="Select a preset" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="today">Today</SelectItem>
                            <SelectItem value="yesterday">Yesterday</SelectItem>
                            <SelectItem value="last-7-days">Last 7 days</SelectItem>
                            <SelectItem value="last-30-days">Last 30 days</SelectItem>
                            <SelectItem value="this-month">This month</SelectItem>
                            <SelectItem value="last-month">Last month</SelectItem>
                        </SelectContent>
                     </Select>
                 </div>
                <Calendar
                    initialFocus
                    mode="range"
                    defaultMonth={date?.from}
                    selected={date}
                    onSelect={(range) => { setPreset(""); setDate(range); }}
                    numberOfMonths={2}
                />
            </div>
          </div>
        </PopoverContent>
      </Popover>
    </div>
  )
}
