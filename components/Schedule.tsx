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
 * - Two rows can share a time (or have none), so the key uses the position + title.
 * - A vertical timeline look: "border-l-2 pl-4" on each row.
 */
import type { ScheduleItem } from "@/types/event";

type ScheduleProps = {
  items: ScheduleItem[];
};

export default function Schedule({ items }: ScheduleProps) {
  // PLACEHOLDER: replace everything inside return (...) with the real schedule.
  return (
    <section id="schedule" className="mx-auto max-w-2xl p-6">
      <h2 className="mb-6 text-2xl font-bold">Schedule</h2>
      <ol className="space-y-4">
        {items.map((item, index) => (
          <li key={`${index}-${item.title}`} className="flex gap-6 border-l-2 border-purple-400 pl-4">
            <span className="w-16 shrink-0 font-mono font-bold text-purple-700">
            {item.time}
          </span>
          <div>
            <p className="text-lg font-medium">{item.title}</p>
            {item.speaker && (
              <p className="text-sm text-gray-600">{item.speaker}</p>
            )}
          </div>
        </li>
          ))}
      </ol>
    </section>
  );
}
