
import { useMemo, useState } from "react";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Cell,
} from "recharts";

const COLORS = {
  primary: "#176B55",
  dark: "#173B32",
  light: "#E8F0EC",
  muted: "#64748B",
};

export default function LifetimePointsChart({
  students = [],
  activities = [],
}) {
  const [classFilter, setClassFilter] = useState("all");
  const [activityFilter, setActivityFilter] = useState("all");
  const [sortBy, setSortBy] = useState("highest");

  // Available classes
  const classes = useMemo(
    () =>
      [...new Set(students.map((student) => student.class).filter(Boolean))]
        .sort((a, b) => String(a).localeCompare(String(b))),
    [students],
  );

  // Available activity categories
  const categories = useMemo(
    () =>
      [
        ...new Set(
          activities
            .map((activity) => activity.category)
            .filter(Boolean),
        ),
      ].sort(),
    [activities],
  );

  // Calculate lifetime points
  const chartData = useMemo(() => {
    const filteredActivities = activities.filter((activity) => {
      return (
        activityFilter === "all" ||
        activity.category === activityFilter
      );
    });

    const pointsMap = {};

    filteredActivities.forEach((activity) => {
      const studentId = String(activity.studentId?._id || activity.studentId);

      pointsMap[studentId] =
        (pointsMap[studentId] || 0) + Number(activity.points || 0);
    });

    let result = students
      .filter((student) => {
        return (
          classFilter === "all" ||
          String(student.class) === String(classFilter)
        );
      })
      .map((student) => ({
        id: student.id || student._id,
        name: student.name || "Unknown",
        class: student.class || "N/A",
        points: pointsMap[String(student.id || student._id)] || 0,
      }));

    // Sorting
    if (sortBy === "highest") {
      result.sort((a, b) => b.points - a.points);
    } else if (sortBy === "lowest") {
      result.sort((a, b) => a.points - b.points);
    } else if (sortBy === "name") {
      result.sort((a, b) => a.name.localeCompare(b.name));
    }

    return result;
  }, [students, activities, classFilter, activityFilter, sortBy]);

  const totalPoints = chartData.reduce(
    (total, student) => total + student.points,
    0,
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
            Overall student performance and activity points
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
            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 outline-none focus:border-[#176B55] focus:ring-2 focus:ring-[#176B55]/10"
          >
            <option value="all">All Classes</option>

            {classes.map((cls) => (
              <option key={cls} value={cls}>
                Class {cls}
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
            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 outline-none focus:border-[#176B55] focus:ring-2 focus:ring-[#176B55]/10"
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
            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 outline-none focus:border-[#176B55] focus:ring-2 focus:ring-[#176B55]/10"
          >
            <option value="highest">Highest Points</option>
            <option value="lowest">Lowest Points</option>
            <option value="name">Student Name (A-Z)</option>
          </select>
        </div>
      </div>

      {/* Chart */}
      {chartData.length === 0 ? (
        <div className="flex h-[300px] items-center justify-center">
          <p className="text-sm text-slate-400">
            No student data available.
          </p>
        </div>
      ) : (
        <div className="h-[340px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={chartData}
              margin={{
                top: 15,
                right: 15,
                left: -15,
                bottom: 55,
              }}
              barCategoryGap="30%"
            >
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke="#E2E8F0"
              />

              <XAxis
                dataKey="name"
                tick={{
                  fill: COLORS.muted,
                  fontSize: 11,
                }}
                angle={-35}
                textAnchor="end"
                interval={0}
                axisLine={false}
                tickLine={false}
              />

              <YAxis
                allowDecimals={false}
                tick={{
                  fill: COLORS.muted,
                  fontSize: 11,
                }}
                axisLine={false}
                tickLine={false}
              />

              <Tooltip
                cursor={{ fill: COLORS.light }}
                contentStyle={{
                  borderRadius: "10px",
                  border: "1px solid #E2E8F0",
                  boxShadow: "0 4px 12px rgba(0,0,0,0.06)",
                }}
                formatter={(value) => [
                  `${Number(value).toLocaleString()} pts`,
                  "Lifetime Points",
                ]}
                labelFormatter={(label) => `Student: ${label}`}
              />

              <Bar
                dataKey="points"
                name="Lifetime Points"
                radius={[6, 6, 0, 0]}
                maxBarSize={45}
              >
                {chartData.map((student) => (
                  <Cell
                    key={student.id}
                    fill={
                      student.points < 0
                        ? "#DC6B6B"
                        : COLORS.primary
                    }
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Footer */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-4">
        <p className="text-xs text-slate-500">
          Showing {chartData.length} students
        </p>

        <p className="text-xs font-medium text-[#176B55]">
          <span className="mr-1 inline-block h-2 w-2 rounded-full bg-[#176B55]" />
          Lifetime earned points
        </p>
      </div>
    </section>
  );
}
