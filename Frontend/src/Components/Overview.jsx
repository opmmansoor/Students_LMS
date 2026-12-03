
import { Users, ClipboardCheck, Award, BookOpen } from "lucide-react";

import StatCard from "./StatCard";
import TopPointsChart from "./TopPointsChart";
import LifetimePointsChart from "./LifetimePointsChart";
import LatestMarkLeaderboard from "./LatestMarkLeaderboard";

export default function Overview({
  data,
  getPoints,
  getExamAverage,
  today,
  currentMonth,
  todayActivities,
  setPage,
}) {
  const average = getExamAverage();

  // Monthly point leaders
  const leaders = [...data.students]
    .map((student) => ({
      ...student,
      points: getPoints(student.id, currentMonth),
    }))
    .sort((a, b) => b.points - a.points)
    .slice(0, 5);

  // Dashboard statistics
  const stats = [
    {
      title: "Total Students",
      value: data.students.length,
      description: "Registered students",
      icon: Users,
    },
    {
      title: "Today's Activities",
      value: todayActivities,
      description: "Activities recorded today",
      icon: ClipboardCheck,
    },
    {
      title: "Monthly Points",
      value: getPoints("", currentMonth),
      description: "Points earned this month",
      icon: Award,
    },
    {
      title: "Exam Average",
      value: average === null ? "—" : `${average.toFixed(1)}%`,
      description: "Average examination score",
      icon: BookOpen,
    },
  ];

  return (
    <div>
      {/* Heading */}
      <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#173B32]">
            Student Performance
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Monitor student development and academic progress.
          </p>
        </div>

        <button
          onClick={() => setPage("students")}
          className="rounded-lg bg-[#176B55] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#125642]"
        >
          + Add Student
        </button>
      </div>

      {/* Statistics */}
      <div className="mb-7 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <StatCard key={stat.title} {...stat} />
        ))}
      </div>

      {/* Main Dashboard Layout */}
      <div className="grid grid-cols-1 items-stretch gap-5 xl:grid-cols-2">

        {/* LEFT SIDE: Top Points + Monthly Leaders */}
        <div className="flex min-w-0 flex-col gap-5">

          {/* Top Points Chart */}
          <TopPointsChart
            students={data.students}
            activities={data.activities}
          />

          {/* Monthly Point Leaders */}
          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">

            <h2 className="mb-5 font-bold text-[#173B32]">
              Monthly Point Leaders
            </h2>

            {leaders.length === 0 ? (
              <p className="py-8 text-center text-sm text-slate-400">
                Add students to view rankings.
              </p>
            ) : (
              leaders.map((student, index) => {
                const maximum = Math.max(
                  1,
                  ...leaders.map((s) => Math.max(0, s.points))
                );

                return (
                  <div key={student.id} className="mb-5">
                    <div className="mb-2 flex justify-between text-sm">
                      <span className="font-medium text-slate-700">
                        {index + 1}. {student.name}
                      </span>

                      <span className="font-bold text-[#176B55]">
                        {student.points} pts
                      </span>
                    </div>

                    <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-[#176B55]"
                        style={{
                          width: `${Math.max(
                            0,
                            (student.points / maximum) * 100
                          )}%`,
                        }}
                      />
                    </div>
                  </div>
                );
              })
            )}
          </section>
        </div>

        {/* RIGHT SIDE: Lifetime Points */}
        <div className="min-w-0 [&>section]:h-full">
          <LifetimePointsChart
            students={data.students}
            activities={data.activities}
          />
        </div>

      </div>

      {/* Latest Exam Mark Leaderboard */}
      <div className="mt-6">
        <LatestMarkLeaderboard
          students={data.students}
          exams={data.exams}
        />
      </div>
    </div>
  );
}
