
import { CalendarDays } from "lucide-react";

export default function Calendar() {
  const events = [
    {
      date: "Nov 27",
      title: "Complete dashboard UI",
      type: "Development",
    },
    {
      date: "Nov 28",
      title: "Submit task form",
      type: "Deadline",
    },
    {
      date: "Nov 30",
      title: "Mentor review",
      type: "Meeting",
    },
    {
      date: "Dec 02",
      title: "Backend integration",
      type: "Development",
    },
  ];

  return (
    <div>
      <h1 className="text-3xl font-bold">Calendar</h1>

      <p className="mt-2 text-slate-500">
        View your upcoming internship deadlines and meetings.
      </p>

      <div className="mt-7 rounded-2xl bg-white p-6 shadow-sm">
        <div className="mb-6 flex items-center gap-3">
          <CalendarDays className="text-indigo-600" />
          <h2 className="text-xl font-bold">Upcoming Events</h2>
        </div>

        <div className="space-y-4">
          {events.map((event) => (
            <div
              key={event.title}
              className="flex items-center gap-4 rounded-xl border border-slate-100 p-4"
            >
              <div className="min-w-[65px] rounded-lg bg-indigo-50 p-3 text-center text-sm font-bold text-indigo-700">
                {event.date}
              </div>

              <div>
                <h3 className="font-semibold">{event.title}</h3>
                <p className="mt-1 text-xs text-slate-500">
                  {event.type}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
