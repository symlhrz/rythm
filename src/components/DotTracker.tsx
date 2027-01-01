"use client";

import { DayStatus, DashboardRange } from "@/lib/types";
import { format, getDay, parseISO } from "date-fns";

// Done = filled with the activity's color. Not done = gray. Upcoming = very faint.
function Dot({
  day,
  color,
  size,
}: {
  day: DayStatus;
  color: string;
  size: number;
}) {
  const label = `${format(parseISO(day.date), "EEE, MMM d, yyyy")} – ${
    day.future ? "upcoming" : day.done ? "done" : "not done"
  }`;

  // size 0 = stretch to fill the parent (used by the year grid)
  let style: React.CSSProperties = size > 0 ? { width: size, height: size } : {};
  if (day.done) {
    style = { ...style, backgroundColor: color };
  } else if (day.future) {
    style = { ...style, backgroundColor: "#f5f5f5", border: "1px solid #e5e5e5" };
  } else {
    style = { ...style, backgroundColor: "#dcdcdc" };
  }

  return (
    <span
      title={label}
      aria-label={label}
      className={`rounded-full block ${size > 0 ? "" : "w-full h-full"}`}
      style={style}
    />
  );
}

function WeekView({ days, color }: { days: DayStatus[]; color: string }) {
  return (
    <div className="grid grid-cols-7 gap-2 justify-items-center">
      {days.map((d) => (
        <div key={d.date} className="flex flex-col items-center gap-1.5">
          <span className="text-xs text-neutral-500">
            {format(parseISO(d.date), "EEE")}
          </span>
          <Dot day={d} color={color} size={28} />
        </div>
      ))}
    </div>
  );
}

function MonthView({ days, color }: { days: DayStatus[]; color: string }) {
  // Monday-first calendar: pad the start so day 1 lands under the right weekday.
  const firstWeekday = (getDay(parseISO(days[0].date)) + 6) % 7; // Mon=0 ... Sun=6
  const blanks = Array.from({ length: firstWeekday });
  const headers = ["M", "T", "W", "T", "F", "S", "S"];

  return (
    <div className="max-w-xs mx-auto">
      <div className="grid grid-cols-7 gap-2 justify-items-center mb-2">
        {headers.map((h, i) => (
          <span key={i} className="text-xs text-neutral-500">
            {h}
          </span>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-2 justify-items-center">
        {blanks.map((_, i) => (
          <span key={`b${i}`} />
        ))}
        {days.map((d) => (
          <Dot key={d.date} day={d} color={color} size={22} />
        ))}
      </div>
    </div>
  );
}

function YearView({ days, color }: { days: DayStatus[]; color: string }) {
  // One row per month, one column per day of month (1-31).
  const months: { label: string; days: DayStatus[] }[] = [];
  for (const d of days) {
    const key = d.date.slice(0, 7);
    let m = months.find((x) => x.label === key);
    if (!m) {
      m = { label: key, days: [] };
      months.push(m);
    }
    m.days.push(d);
  }

  return (
    <div className="space-y-1.5">
      {months.map((m) => (
        <div key={m.label} className="flex items-center gap-2">
          <span className="w-8 shrink-0 text-xs text-neutral-500">
            {format(parseISO(`${m.label}-01`), "MMM")}
          </span>
          <div
            className="grid flex-1 gap-[3px]"
            style={{ gridTemplateColumns: "repeat(31, minmax(0, 1fr))" }}
          >
            {m.days.map((d) => (
              <span key={d.date} className="flex justify-center">
                <span className="block w-full max-w-[10px] aspect-square">
                  <Dot day={d} color={color} size={0} />
                </span>
              </span>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

export default function DotTracker({
  days,
  range,
  color,
}: {
  days: DayStatus[];
  range: DashboardRange;
  color: string;
}) {
  if (range === "week") return <WeekView days={days} color={color} />;
  if (range === "month") return <MonthView days={days} color={color} />;
  return <YearView days={days} color={color} />;
}
