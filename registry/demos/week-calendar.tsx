import { WeekCalendar } from "@/components/blocks/week-calendar";

const now = new Date(2027, 4, 12, 13, 20);

export default function WeekCalendarDemo() {
  return <WeekCalendar now={now} />;
}
