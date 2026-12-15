import { useMemo, useState } from "react";
import { CalendarDays, Trophy, Users } from "lucide-react";

export default function MonthlyStatus({ students = [], activities = [] }) {
  const today = new Date();

  const [selectedMonth, setSelectedMonth] = useState(
    `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}`,
  );

  const [selectedClass, setSelectedClass] = useState("All");

  const [selectedActivityType, setSelectedActivityType] = useState("All");

  const activityTypes = useMemo(() => {
    const types = [
      ...new Set(
        activities.map((activity) => activity.category).filter(Boolean),
      ),
    ];

    return ["All", ...types.sort()];
  }, [activities]);
  // Selected year and month
  const [year, month] = selectedMonth.split("-").map(Number);

  // Number of days in selected month
  const daysInMonth = new Date(year, month, 0).getDate();

  // Get available classes
  const classes = useMemo(() => {
    const uniqueClasses = [
      ...new Set(students.map((student) => student.className).filter(Boolean)),
    ];

    return ["All", ...uniqueClasses.sort()];
  }, [students]);

  // Filter students and sort by Student ID
  const filteredStudents = useMemo(() => {
    return students
      .filter(
        (student) =>
          selectedClass === "All" || student.className === selectedClass,
      )
      .sort((a, b) =>
        String(a.code || a.admissionNumber || "").localeCompare(
          String(b.code || b.admissionNumber || ""),
          undefined,
          {
            numeric: true,
            sensitivity: "base",
          },
        ),
      );
  }, [students, selectedClass]);

  // Get a consistent student ID
  const getStudentId = (student) => {
    return String(student.id || student._id || "");
  };

  // Get the student ID from an activity
  const getActivityStudentId = (activity) => {
    const studentId =
      activity.studentId?._id || activity.studentId?.id || activity.studentId;

    return String(studentId || "");
  };

  // Get daily activity points for a student
  const getDailyPoints = (studentId, day) => {
    const date = `${selectedMonth}-${String(day).padStart(2, "0")}`;

    return activities
      .filter((activity) => {
        const activityDate = activity.date
          ? String(activity.date).slice(0, 10)
          : "";

        const isCompleted =
          activity.isCompleted === true || activity.completed === true;

        return (
          getActivityStudentId(activity) === String(studentId) &&
          activityDate === date &&
          isCompleted &&
          (selectedActivityType === "All" ||
            activity.category === selectedActivityType)
        );
      })
      .reduce((total, activity) => {
        return total + Number(activity.points || 0);
      }, 0);
  };

  // Get monthly points for a student
  const getMonthlyPoints = (studentId) => {
    let total = 0;

    for (let day = 1; day <= daysInMonth; day++) {
      total += getDailyPoints(studentId, day);
    }

    return total;
  };

  // Calculate total points for all filtered students
  const totalPoints = filteredStudents.reduce(
    (total, student) => total + getMonthlyPoints(getStudentId(student)),
    0,
  );

  // Calculate average points
  const averagePoints = filteredStudents.length
    ? (totalPoints / filteredStudents.length).toFixed(1)
    : "0.0";

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Monthly Status</h1>

          <p className="mt-1 text-sm text-gray-500">
            Student daily activity marks and monthly points register
          </p>
        </div>

        {/* Month Selector */}
        <div className="flex items-center gap-2 rounded-xl border bg-white px-3 py-2">
          <CalendarDays size={18} className="text-[#176B55]" />

          <input
            type="month"
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            className="text-sm font-medium text-gray-700 outline-none"
          />
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {/* Total Students */}
        <div className="rounded-xl border bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-500">Total Students</p>

            <Users className="text-[#176B55]" size={22} />
          </div>

          <h2 className="mt-3 text-2xl font-bold text-gray-800">
            {filteredStudents.length}
          </h2>
        </div>

        {/* Total Activity Points */}
        <div className="rounded-xl border bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-500">Total Activity Points</p>

            <Trophy className="text-amber-500" size={22} />
          </div>

          <h2 className="mt-3 text-2xl font-bold text-gray-800">
            {totalPoints}
          </h2>
        </div>

        {/* Average Points */}
        <div className="rounded-xl border bg-white p-5 shadow-sm">
          <p className="text-sm text-gray-500">Average Points / Student</p>

          <h2 className="mt-3 text-2xl font-bold text-gray-800">
            {averagePoints}
          </h2>
        </div>
      </div>

      <div className="flex flex-col justify-between gap-4 rounded-xl border bg-white p-4 sm:flex-row sm:items-center">
        {/* Class Filter - Left Side */}
        <div>
          <p className="mb-3 text-sm font-semibold text-gray-700">
            Select Class
          </p>

          <div className="flex flex-wrap gap-2">
            {classes.map((className) => (
              <button
                key={className}
                onClick={() => setSelectedClass(className)}
                className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
                  selectedClass === className
                    ? "bg-[#176B55] text-white shadow"
                    : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                }`}
              >
                {className}
              </button>
            ))}
          </div>
        </div>

        {/* Activity Type Filter - Right Side */}
        <div className="sm:min-w-[200px]">
          <label className="mb-3 block text-sm font-semibold text-gray-700">
            Activity Type
          </label>

          <select
            value={selectedActivityType}
            onChange={(e) => setSelectedActivityType(e.target.value)}
            className="w-full rounded-lg border border-gray-200 bg-gray-50 px-4 py-2.5 text-sm text-gray-700 outline-none focus:border-[#176B55] focus:ring-2 focus:ring-[#176B55]/10"
          >
            {activityTypes.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Monthly Activity Register */}
      <div className="overflow-hidden rounded-xl border bg-white shadow-sm">
        {/* Table Header */}
        <div className="border-b p-4">
          <h2 className="font-bold text-gray-800">
            Monthly Activity Points Register
          </h2>

          <p className="mt-1 text-xs text-gray-500">
            {selectedClass === "All" ? "All Classes" : selectedClass}
            {" · "}
            {new Date(year, month - 1).toLocaleString("en-US", {
              month: "long",
              year: "numeric",
            })}
          </p>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="min-w-max w-full border-collapse text-sm">
            <thead>
              <tr className="bg-[#173B32] text-white">
                <th className="sticky left-0 z-20 min-w-[55px] border-r border-white/10 px-3 py-4">
                  No.
                </th>

                <th className="sticky left-[55px] z-20 min-w-[190px] border-r border-white/10 bg-[#173B32] px-4 py-4 text-left">
                  Student Name
                </th>

                {/* Date Columns */}
                {Array.from({ length: daysInMonth }, (_, index) => {
                  const date = new Date(year, month - 1, index + 1);

                  const dayName = date.toLocaleDateString("en-US", {
                    weekday: "short",
                  });

                  return (
                    <th
                      key={index}
                      className="min-w-[55px] border-r border-white/10 px-2 py-3 text-center"
                    >
                      <div className="flex flex-col items-center gap-1">
                        {/* Date */}
                        <span className="text-sm font-semibold text-white">
                          {index + 1}
                        </span>

                        {/* Short Day */}
                        <span className="text-[10px] font-normal text-white/50">
                          {dayName}
                        </span>
                      </div>
                    </th>
                  );
                })}

                {/* Monthly Total */}
                <th className="sticky right-0 z-20 min-w-[105px] bg-[#176B55] px-3 py-4 text-center">
                  Total Points
                </th>
              </tr>
            </thead>

            <tbody>
              {filteredStudents.map((student, index) => {
                const studentId = getStudentId(student);

                const monthlyTotal = getMonthlyPoints(studentId);

                return (
                  <tr
                    key={studentId}
                    className="border-b transition hover:bg-emerald-50/50"
                  >
                    {/* Serial Number */}
                    <td className="sticky left-0 z-10 border-r bg-white px-3 py-3 text-center text-gray-500">
                      {index + 1}
                    </td>

                    {/* Student Details */}
                    <td className="sticky left-[55px] z-10 border-r bg-white px-4 py-3">
                      <p className="font-semibold text-gray-800">
                        {student.name || "Unknown Student"}
                      </p>
                    </td>

                    {/* Daily Activity Points */}
                    {Array.from({ length: daysInMonth }, (_, dayIndex) => {
                      const points = getDailyPoints(studentId, dayIndex + 1);

                      return (
                        <td
                          key={dayIndex}
                          className="border-r px-2 py-3 text-center"
                        >
                          {points > 0 ? (
                            <span className="font-semibold text-[#176B55]">
                              {points}
                            </span>
                          ) : (
                            <span className="text-gray-300">–</span>
                          )}
                        </td>
                      );
                    })}

                    {/* Student Monthly Total */}
                    <td className="sticky right-0 z-10 border-l bg-emerald-50 px-3 py-3 text-center font-bold text-[#176B55]">
                      {monthlyTotal}
                    </td>
                  </tr>
                );
              })}

              {/* Empty State */}
              {filteredStudents.length === 0 && (
                <tr>
                  <td
                    colSpan={daysInMonth + 3}
                    className="px-6 py-12 text-center text-gray-400"
                  >
                    No students found in this class.
                  </td>
                </tr>
              )}
            </tbody>

            {/* Daily Total Row */}
            {filteredStudents.length > 0 && (
              <tfoot>
                <tr className="bg-gray-100 font-bold text-gray-700">
                  <td
                    colSpan={2}
                    className="sticky left-0 z-10 border-r bg-gray-100 px-4 py-4"
                  >
                    Daily Total
                  </td>

                  {Array.from({ length: daysInMonth }, (_, dayIndex) => {
                    const dailyTotal = filteredStudents.reduce(
                      (total, student) =>
                        total +
                        getDailyPoints(getStudentId(student), dayIndex + 1),
                      0,
                    );

                    return (
                      <td
                        key={dayIndex}
                        className="border-r px-2 py-4 text-center"
                      >
                        {dailyTotal || "–"}
                      </td>
                    );
                  })}

                  <td className="sticky right-0 z-10 bg-emerald-100 px-3 py-4 text-center text-[#176B55]">
                    {totalPoints}
                  </td>
                </tr>
              </tfoot>
            )}
          </table>
        </div>

        {/* Footer Note */}
        <div className="border-t bg-gray-50 px-4 py-3 text-xs text-gray-500">
          Daily cells show completed activity points. The final column shows
          each student's total points for the selected month.
        </div>
      </div>
    </div>
  );
}
