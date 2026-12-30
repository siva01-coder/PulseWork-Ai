import { INTERNSHIP_MILESTONES } from "./internshipData";

export const INITIAL_COHORT_EVENTS = [
  {
    id: "evt-1",
    date: "2026-11-27",
    displayDate: "Nov 27",
    title: "Complete dashboard UI",
    type: "Development",
    note: "Internship schedule",
  },
  {
    id: "evt-2",
    date: "2026-11-28",
    displayDate: "Nov 28",
    title: "Submit task form",
    type: "Deadline",
    note: "Internship schedule",
  },
  {
    id: "evt-3",
    date: "2026-11-30",
    displayDate: "Nov 30",
    title: "Mentor review",
    type: "Meeting",
    note: "Internship schedule",
  },
  {
    id: "evt-4",
    date: "2026-12-02",
    displayDate: "Dec 02",
    title: "Backend integration",
    type: "Development",
    note: "Internship schedule",
  },
];

export const EVENTS_UPDATED_EVENT = "interntrack:events-updated";
export const MILESTONES_UPDATED_EVENT = "interntrack:milestones-updated";

const EVENTS_KEY = "interntrack_cohort_events_v1";
const MILESTONES_KEY = "interntrack_milestones_v1";

export function loadCohortEvents() {
  try {
    const raw = localStorage.getItem(EVENTS_KEY);
    if (!raw) return INITIAL_COHORT_EVENTS;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : INITIAL_COHORT_EVENTS;
  } catch {
    return INITIAL_COHORT_EVENTS;
  }
}

export function saveCohortEvents(events) {
  try {
    localStorage.setItem(EVENTS_KEY, JSON.stringify(events));
    window.dispatchEvent(new Event(EVENTS_UPDATED_EVENT));
  } catch {
    // Ignore storage quota errors
  }
}

export function formatEventBadgeDate(dateInput) {
  if (!dateInput) return { month: "TBD", day: "--", label: "TBD" };
  const parsed = new Date(dateInput);
  if (Number.isNaN(parsed.getTime())) {
    const parts = String(dateInput).trim().split(/\s+/);
    return {
      month: (parts[0] || "TBD").slice(0, 3).toUpperCase(),
      day: parts[1] || "--",
      label: String(dateInput),
    };
  }
  const month = parsed
    .toLocaleDateString("en-US", { month: "short" })
    .toUpperCase();
  const day = String(parsed.getDate()).padStart(2, "0");
  const label = parsed.toLocaleDateString("en-US", {
    month: "short",
    day: "2-digit",
  });
  return { month, day, label };
}

export function loadMilestones() {
  try {
    const raw = localStorage.getItem(MILESTONES_KEY);
    if (!raw) return INTERNSHIP_MILESTONES;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0
      ? parsed
      : INTERNSHIP_MILESTONES;
  } catch {
    return INTERNSHIP_MILESTONES;
  }
}

export function saveMilestones(milestones) {
  try {
    localStorage.setItem(MILESTONES_KEY, JSON.stringify(milestones));
    window.dispatchEvent(new Event(MILESTONES_UPDATED_EVENT));
  } catch {
    // Ignore storage quota errors
  }
}
