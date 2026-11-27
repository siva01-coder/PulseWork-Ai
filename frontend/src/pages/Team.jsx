
import { Users } from "lucide-react";

export default function Team() {
  const members = [
    {
      name: "Siva M",
      role: "MERN Stack Intern",
      initials: "SM",
    },
    {
      name: "Arun Kumar",
      role: "Project Mentor",
      initials: "AK",
    },
    {
      name: "Priya S",
      role: "Frontend Developer",
      initials: "PS",
    },
    {
      name: "Rahul K",
      role: "Backend Developer",
      initials: "RK",
    },
  ];

  return (
    <div>
      <h1 className="text-3xl font-bold">Team</h1>

      <p className="mt-2 text-slate-500">
        Meet your internship team and project mentor.
      </p>

      <div className="mt-7 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {members.map((member) => (
          <div
            key={member.name}
            className="rounded-2xl bg-white p-6 text-center shadow-sm"
          >
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-indigo-100 text-lg font-bold text-indigo-700">
              {member.initials}
            </div>

            <h2 className="mt-4 font-bold">{member.name}</h2>

            <p className="mt-1 text-sm text-slate-500">
              {member.role}
            </p>

            <div className="mt-4 inline-flex items-center gap-2 rounded-full bg-indigo-50 px-3 py-1 text-xs text-indigo-700">
              <Users size={14} />
              InternTrack Team
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
