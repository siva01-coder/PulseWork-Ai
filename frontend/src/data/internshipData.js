export const INTERNSHIP_MILESTONES = [
  {
    id: "week-1",
    week: "Week 1",
    title: "Week 1 – Project setup",
    status: "Completed",
    description: "Environment setup and project planning.",
  },
  {
    id: "week-2",
    week: "Week 2",
    title: "Week 2 – React fundamentals",
    status: "Completed",
    description: "Components, props and React hooks.",
  },
  {
    id: "week-3",
    week: "Week 3",
    title: "Week 3 – Dashboard development",
    status: "In Progress",
    description: "Navbar, Sidebar and responsive layout.",
  },
  {
    id: "week-4",
    week: "Week 4",
    title: "Week 4 – Form validation",
    status: "In Progress",
    description: "React Hook Form and Zod validation.",
  },
  {
    id: "week-5",
    week: "Week 5 – Backend integration",
    status: "Upcoming",
    description: "Connect Express API and MongoDB.",
  },
];

export function getMilestoneSummary(milestones = INTERNSHIP_MILESTONES) {
  const total = milestones.length;
  const completed = milestones.filter((item) => item.status === "Completed").length;
  const inProgress = milestones.filter((item) => item.status === "In Progress").length;
  const upcoming = milestones.filter((item) => item.status === "Upcoming").length;
  const progress = total ? Math.round((completed / total) * 100) : 0;

  return { total, completed, inProgress, upcoming, progress };
}
