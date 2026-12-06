/*
 * COMPONENT: Schedule
 * OWNER: Salma
 * BRANCH: salma   (your own branch: all your files go here)
 * PURPOSE: The day's programme: a list of time slots with a title (and maybe a speaker).
 *
 * PROPS
 * - items: the list of sessions, from lib/event.ts (type ScheduleItem in types/event.ts).
 *
 * WHAT IT SHOULD DISPLAY
 * - A heading "Schedule".
 * - One row (or card) per item: time on the left, title + speaker on the right.
 * - The speaker line only appears when the item has a speaker.
 *
 * CONCEPTS YOU'LL PRACTISE: .map() with a key, optional fields (speaker?), conditional
 *                           rendering ({item.speaker && ...}), lists (<ol>/<li>), Tailwind borders.
 *
 * DONE WHEN
 * - Adding a new item in lib/event.ts shows up on the page without touching this file.
 * - The navbar link "/#schedule" scrolls to this section (keep id="schedule").
 *
 * HINTS
 * - Use the time as the key: key={item.time}.
 * - A vertical timeline look: "border-l-2 pl-4" on each row.
 */
import type { ScheduleItem } from "@/types/event";

type ScheduleProps = {
  items: ScheduleItem[];
};

export default function Schedule({ items }: ScheduleProps) {
  // PLACEHOLDER: replace everything inside return (...) with the real schedule.
  return (
    <section id="schedule" className="m-4 border-2 border-dashed border-purple-400 bg-purple-50 p-8 text-purple-900">
      <p className="text-sm font-bold">[Schedule]</p>
      <ol className="mt-2 list-inside list-decimal text-sm">
        {items.map((item) => (
          <li key={item.time}>
            {item.time} - {item.title}
          </li>
        ))}
      </ol>
    </section>
  );
}
