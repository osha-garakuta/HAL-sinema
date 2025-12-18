"use client"

import * as React from "react"
import { format, isValid, parseISO } from "date-fns"
import { ja } from "date-fns/locale"
import { Calendar as CalendarIcon } from "lucide-react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover"
import { Input } from "@/components/ui/input"

interface DatePickerWithInputProps {
    value?: string
    onChange: (dateStr: string) => void
    className?: string
    required?: boolean
    placeholder?: string
}

export function DatePickerWithInput({
    value,
    onChange,
    className,
    required = false,
    placeholder = "YYYY-MM-DD",
}: DatePickerWithInputProps) {
    const [date, setDate] = React.useState<Date | undefined>(
        value ? new Date(value) : undefined
    )
    const [inputValue, setInputValue] = React.useState(value || "")
    const [isPopoverOpen, setIsPopoverOpen] = React.useState(false)

    // Sync internal state when prop value changes
    React.useEffect(() => {
        if (value) {
            setInputValue(value)
            const parsed = new Date(value)
            if (isValid(parsed)) {
                setDate(parsed)
            }
        } else {
            // Do not clear input value here if it matches what we typed (handled by onChange),
            // but if value prop is cleared externally, we should clear it.
            // For simplicity, if value is empty, clear.
            if (!value) {
                setInputValue("")
                setDate(undefined)
            }
        }
    }, [value])

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        let val = e.target.value

        // Smart formatting: insert hyphen after year and month if typing digits
        // Check if user is deleting (val length < current inputValue length) -> don't auto-insert
        const isDeleting = val.length < inputValue.length

        if (!isDeleting) {
            // Remove non-digit for calc (simple cleanup if user pastes weird stuff?)
            // Actually let's just check length and last char.
            if (val.length === 4 && /^\d{4}$/.test(val)) {
                val = val + "-"
            } else if (val.length === 7 && /^\d{4}-\d{2}$/.test(val)) {
                val = val + "-"
            }
        }

        setInputValue(val)
        onChange(val)

        // Try to parse input as date to update calendar selection
        // Use loose check for calendar preview
        const parsed = new Date(val)
        if (isValid(parsed) && val.length >= 10) {
            setDate(parsed)
        } else {
            setDate(undefined)
        }
    }

    const handleCalendarSelect = (newDate: Date | undefined) => {
        setDate(newDate)
        if (newDate) {
            const formatted = format(newDate, "yyyy-MM-dd")
            setInputValue(formatted)
            onChange(formatted)
            setIsPopoverOpen(false)
        } else {
            onChange("")
        }
    }

    return (
        <div className={cn("flex items-center gap-2", className)}>
            <div className="relative w-full">
                <Input
                    type="text"
                    placeholder={placeholder}
                    value={inputValue}
                    onChange={handleInputChange}
                    className="pr-10 bg-gray-800 text-white border-gray-700"
                    required={required}
                />
                <Popover open={isPopoverOpen} onOpenChange={setIsPopoverOpen}>
                    <PopoverTrigger asChild>
                        <Button
                            type="button"
                            variant={"ghost"}
                            size={"icon"}
                            className={cn(
                                "absolute right-0 top-0 h-full w-10 text-muted-foreground hover:text-white hover:bg-transparent z-20 cursor-pointer",
                                !date && "text-muted-foreground"
                            )}
                        >
                            <CalendarIcon className="h-4 w-4" />
                            <span className="sr-only">Pick a date</span>
                        </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0 bg-gray-900 border-gray-800" align="end">
                        <Calendar
                            mode="single"
                            selected={date}
                            onSelect={handleCalendarSelect}
                            initialFocus
                            locale={ja}
                            className="bg-gray-900 text-white"
                        />
                    </PopoverContent>
                </Popover>
            </div>
        </div>
    )
}
