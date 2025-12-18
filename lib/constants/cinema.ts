
import { SeatMap } from "@/components/seat-selection"

export const TICKET_PRICES = [
    { name: "一般", price: 1800, type_code: "general" },
    { name: "大学生", price: 1600, type_code: "university" },
    { name: "中高生", price: 1400, type_code: "high_school" },
]

export const SCREEN_LAYOUTS: Record<"large" | "medium" | "small", SeatMap> = {
    large: {
        rows: ["A", "B", "C", "D", "E", "F", "G", "H", "I", "J"],
        columns: [
            { type: "seat", count: 4, start: 1 },
            { type: "aisle", width: 1 },
            { type: "seat", count: 12, start: 5 },
            { type: "aisle", width: 1 },
            { type: "seat", count: 4, start: 17 },
        ],
    },
    medium: {
        rows: ["A", "B", "C", "D", "E", "F", "G", "H", "I", "J"],
        columns: [
            { type: "seat", count: 2, start: 1 },
            { type: "aisle", width: 1 },
            { type: "seat", count: 8, start: 3 },
            { type: "aisle", width: 1 },
            { type: "seat", count: 2, start: 11 },
        ],
    },
    small: {
        rows: ["A", "B", "C", "D", "E", "F", "G"],
        columns: [
            { type: "seat", count: 10, start: 1 },
        ],
    },
}
