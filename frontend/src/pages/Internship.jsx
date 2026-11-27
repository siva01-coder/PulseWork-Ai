
export default function Internship() {
  const milestones = [
    {
      title: "Week 1 – Project setup",
      status: "Completed",
      description: "Environment setup and project planning.",
    },
    {
      title: "Week 2 – React fundamentals",
      status: "Completed",
      description: "Components, props and React hooks.",
    },
    {
      title: "Week 3 – Dashboard development",
      status: "In Progress",
      description: "Navbar, Sidebar and responsive layout.",
    },
    {
      title: "Week 4 – Form validation",
      status: "In Progress",
      description: "React Hook Form and Zod validation.",
    },
    {
      title: "Week 5 – Backend integration",
      status: "Upcoming",
      description: "Connect Express API and MongoDB.",
    },
  ];

  return (
    <div>
      <h1 className="text-3xl font-bold">Internship</h1>

      <p className="mt-2 text-slate-500">
        Track your internship milestones and learning progress.
      </p>

      <div className="mt-7 rounded-2xl bg-white p-6 shadow-sm">
        <h2 className="text-xl font-bold">Learning Roadmap</h2>

        <div className="mt-6 space-y-5">
          {milestones.map((milestone, index) => (
            <div
              key={milestone.title}
              className="flex gap-4"
            >
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-sm font-semibold text-indigo-700">
                {index + 1}
              </div>

              <div className="flex-1 border-b border-slate-100 pb-5">
                <div className="flex flex-wrap justify-between gap-2">
                  <h3 className="font-semibold">
                    {milestone.title}
                  </h3>

                  <span className="text-xs text-indigo-600">
                    {milestone.status}
                  </span>
                </div>

                <p className="mt-2 text-sm text-slate-500">
                  {milestone.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
