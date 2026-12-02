
import { useMemo, useState } from "react";
import { Trophy, Medal, Award } from "lucide-react";

// Get ID whether the value is a string or populated MongoDB object
const getId = (value) => {
  if (value && typeof value === "object") {
    return String(value._id || value.id || "");
  }

  return String(value || "");
};

// Get class value from different possible API structures
const getStudentClass = (student) => {
  const classValue =
    student.class ?? student.className ?? student.grade ?? "";

  if (classValue && typeof classValue === "object") {
    return String(
      classValue.name ??
      classValue.className ??
      classValue.title ??
      classValue.label ??
      classValue.number ??
      ""
    ).trim();
  }

  return String(classValue).trim();
};

export default function LifetimePointsChart({
  students = [],
  activities = [],
}) {
  const [classFilter, setClassFilter] = useState("all");
  const [activityFilter, setActivityFilter] = useState("all");
  const [sortBy, setSortBy] = useState("highest");

  // Available classes
  const classes = useMemo(() => {
    const classMap = new Map();

    students.forEach((student) => {
      const className = getStudentClass(student);

      if (className) {
        const classKey = className.toLowerCase();

        if (!classMap.has(classKey)) {
          classMap.set(classKey, className);
        }
      }
    });

    return [...classMap.entries()]
      .map(([value, label]) => ({ value, label }))
      .sort((a, b) => a.label.localeCompare(b.label));
  }, [students]);

  // Available activity categories
  const categories = useMemo(
    () =>
      [
        ...new Set(
          activities
            .map((activity) => activity.category)
            .filter(Boolean)
        ),
      ].sort(),
    [activities]
  );

  // Calculate points and apply filters
  const chartData = useMemo(() => {
    const pointsMap = {};

    // Calculate points for each student
    activities
      .filter(
        (activity) =>
          activityFilter === "all" ||
          activity.category === activityFilter
      )
      .forEach((activity) => {
        const studentId = getId(activity.studentId);

        if (!studentId) return;

        pointsMap[studentId] =
          (pointsMap[studentId] || 0) +
          Number(activity.points || 0);
      });

    // Apply class filter
    const result = students
      .filter((student) => {
        if (classFilter === "all") return true;

        const studentClass = getStudentClass(student).toLowerCase();

        return studentClass === classFilter;
      })
      .map((student) => {
        const studentId = getId(student._id || student.id);

        return {
          id: studentId,
          name:
            student.name ||
            `${student.firstName || ""} ${student.lastName || ""}`.trim() ||
            "Unknown Student",
          class: getStudentClass(student) || "N/A",
          points: pointsMap[studentId] || 0,
        };
      });

    // Sorting
    if (sortBy === "highest") {
      result.sort((a, b) => b.points - a.points);
    } else if (sortBy === "lowest") {
      result.sort((a, b) => a.points - b.points);
    } else {
      result.sort((a, b) => a.name.localeCompare(b.name));
    }

    return result;
  }, [students, activities, classFilter, activityFilter, sortBy]);

  // Top 3 students
  const topThree = chartData.slice(0, 3);

  // Remaining students
  const remainingStudents = chartData.slice(3);

  // Total points for filtered students
  const totalPoints = chartData.reduce(
    (total, student) => total + student.points,
    0
  );

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">

      {/* Header */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-[#173B32]">
            Lifetime Points
          </h2>

          <p className="mt-1 text-xs text-slate-500">
            Top performers and overall student rankings
          </p>
        </div>

        <div className="rounded-lg bg-[#E8F0EC] px-4 py-2">
          <p className="text-xs font-medium text-[#176B55]">
            Total Points
          </p>

          <p className="text-lg font-bold text-[#173B32]">
            {totalPoints.toLocaleString()} pts
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-3">

        {/* Class Filter */}
        <div>
          <label className="mb-1.5 block text-xs font-semibold text-slate-600">
            Filter by Class
          </label>

          <select
            value={classFilter}
            onChange={(e) => setClassFilter(e.target.value)}
            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-[#176B55]"
          >
            <option value="all">All Classes</option>

            {classes.map((cls) => (
              <option key={cls.value} value={cls.value}>
                Class {cls.label}
              </option>
            ))}
          </select>
        </div>

        {/* Activity Filter */}
        <div>
          <label className="mb-1.5 block text-xs font-semibold text-slate-600">
            Filter by Activity
          </label>

          <select
            value={activityFilter}
            onChange={(e) => setActivityFilter(e.target.value)}
            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-[#176B55]"
          >
            <option value="all">All Activities</option>

            {categories.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </div>

        {/* Sorting */}
        <div>
          <label className="mb-1.5 block text-xs font-semibold text-slate-600">
            Sort By
          </label>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-[#176B55]"
          >
            <option value="highest">Highest Points</option>
            <option value="lowest">Lowest Points</option>
            <option value="name">Student Name (A-Z)</option>
          </select>
        </div>
      </div>

      {/* Selected Class Information */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs font-medium text-slate-500">
          Showing:{" "}
          <span className="font-bold text-[#176B55]">
            {classFilter === "all"
              ? "All Classes"
              : classes.find((cls) => cls.value === classFilter)?.label}
          </span>
        </p>

        <p className="text-xs text-slate-500">
          {chartData.length} Students
        </p>
      </div>

      {/* Top Three Podium */}
      <div className="mb-6">
        <div className="mb-5 flex items-center gap-2">
          <Trophy size={18} className="text-[#C49A3A]" />

          <h3 className="text-sm font-bold text-[#173B32]">
            Top 3 Performers
          </h3>
        </div>

        {topThree.length === 0 ? (
          <p className="py-10 text-center text-sm text-slate-400">
            No student data available for this class.
          </p>
        ) : (
          <div className="flex min-h-[280px] items-end justify-center gap-3 sm:gap-6">

            {/* 2nd Place */}
            {topThree[1] && (
              <div className="flex w-1/3 max-w-[150px] flex-col items-center">
                <Medal size={27} className="mb-2 text-slate-400" />

                <p className="mb-1 w-full truncate text-center text-sm font-bold text-[#173B32]">
                  {topThree[1].name}
                </p>

                <p className="mb-3 text-xs font-semibold text-slate-500">
                  {topThree[1].points.toLocaleString()} pts
                </p>

                <div className="flex h-[115px] w-full flex-col items-center justify-center rounded-t-xl border-t-4 border-slate-400 bg-slate-100">
                  <span className="text-3xl font-extrabold text-slate-500">
                    2
                  </span>

                  <span className="text-xs font-semibold text-slate-500">
                    SECOND
                  </span>
                </div>
              </div>
            )}

            {/* 1st Place */}
            {topThree[0] && (
              <div className="flex w-1/3 max-w-[150px] flex-col items-center">
                <Trophy size={34} className="mb-2 text-[#C49A3A]" />

                <p className="mb-1 w-full truncate text-center text-sm font-bold text-[#173B32]">
                  {topThree[0].name}
                </p>

                <p className="mb-3 text-xs font-bold text-[#176B55]">
                  {topThree[0].points.toLocaleString()} pts
                </p>

                <div className="flex h-[165px] w-full flex-col items-center justify-center rounded-t-xl border-t-4 border-[#C49A3A] bg-[#FDF6E5]">
                  <span className="text-4xl font-extrabold text-[#B58A2E]">
                    1
                  </span>

                  <span className="text-xs font-bold text-[#B58A2E]">
                    CHAMPION
                  </span>
                </div>
              </div>
            )}

            {/* 3rd Place */}
            {topThree[2] && (
              <div className="flex w-1/3 max-w-[150px] flex-col items-center">
                <Award size={27} className="mb-2 text-[#B77945]" />

                <p className="mb-1 w-full truncate text-center text-sm font-bold text-[#173B32]">
                  {topThree[2].name}
                </p>

                <p className="mb-3 text-xs font-semibold text-slate-500">
                  {topThree[2].points.toLocaleString()} pts
                </p>

                <div className="flex h-[90px] w-full flex-col items-center justify-center rounded-t-xl border-t-4 border-[#B77945] bg-[#F7EDE5]">
                  <span className="text-3xl font-extrabold text-[#A5683B]">
                    3
                  </span>

                  <span className="text-xs font-semibold text-[#A5683B]">
                    THIRD
                  </span>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Remaining Students Ranking */}
      {remainingStudents.length > 0 && (
        <div className="border-t border-slate-100 pt-5">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-sm font-bold text-[#173B32]">
              Other Student Rankings
            </h3>

            <span className="rounded-full bg-[#E8F0EC] px-3 py-1 text-xs font-semibold text-[#176B55]">
              {remainingStudents.length} Students
            </span>
          </div>

          <div className="max-h-[300px] space-y-2 overflow-y-auto pr-1">
            {remainingStudents.map((student, index) => {
              const rank = index + 4;

              return (
                <div
                  key={student.id}
                  className="flex items-center justify-between gap-3 rounded-lg bg-slate-50 px-3 py-3 transition hover:bg-[#E8F0EC]"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white text-xs font-bold text-slate-500">
                      {rank}
                    </span>

                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-slate-700">
                        {student.name}
                      </p>

                      <p className="text-xs text-slate-400">
                        Class {student.class}
                      </p>
                    </div>
                  </div>

                  <span className="shrink-0 text-sm font-bold text-[#176B55]">
                    {student.points.toLocaleString()} pts
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Footer */}
      <div className="mt-5 flex flex-wrap justify-between gap-2 border-t border-slate-100 pt-4">
        <p className="text-xs text-slate-500">
          Showing {chartData.length} students
        </p>

        <p className="text-xs font-medium text-[#176B55]">
          Lifetime performance ranking
        </p>
      </div>
    </section>
  );
}
