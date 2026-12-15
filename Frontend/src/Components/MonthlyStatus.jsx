import { useMemo, useState } from "react";
import { CalendarDays, Trophy, Users } from "lucide-react";

export default function MonthlyStatus({ students = [], activities = [] }) {
  const today = new Date();

  const [selectedMonth, setSelectedMonth] = useState(
    `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}`,
  );

  const [selectedClass, setSelectedClass] = useState("All");

  // Month and year
  const [year, month] = selectedMonth.split("-").map(Number);

  const daysInMonth = new Date(year, month, 0).getDate();

  // Get available classes
  const classes = useMemo(() => {
    const uniqueClasses = [
      ...new Set(students.map((student) => student.className).filter(Boolean)),
    ];

    return ["All", ...uniqueClasses.sort()];
  }, [students]);

  // Filter and sort students by Student ID
  const filteredStudents = useMemo(() => {
    return students
      .filter((student) => {
        return selectedClass === "All" || student.className === selectedClass;
      })
      .sort((a, b) =>
        String(a.code || "").localeCompare(String(b.code || ""), undefined, {
          numeric: true,
          sensitivity: "base",
        }),
      );
  }, [students, selectedClass]);

  // Get activity points for a student on a particular date
  const getDailyPoints = (studentId, day) => {
    const date = `${selectedMonth}-${String(day).padStart(2, "0")}`;

    return activities
      .filter((activity) => {
        const activityStudentId =
          activity.studentId?._id ||
          activity.studentId?.id ||
          activity.studentId;

        const activityDate = activity.date
          ? String(activity.date).slice(0, 10)
          : "";

        return (
          String(activityStudentId) === String(studentId) &&
          activityDate === date &&
          activity.isCompleted === true
        );
      })
      .reduce((total, activity) => {
        return total + Number(activity.points || 0);
      }, 0);
  };

  // Get monthly total points
  const getMonthlyPoints = (studentId) => {
    return Array.from({ length: daysInMonth }, (_, index) => {
      return getDailyPoints(studentId, index + 1);
    }).reduce((total, points) => total + points, 0);
  };

  // Summary
  const totalPoints = filteredStudents.reduce(
    (total, student) => total + getMonthlyPoints(student._id || student.id),
    0,
  );

  const averagePoints = filteredStudents.length
    ? (totalPoints / filteredStudents.length).toFixed(1)
    : 0;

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
        <div className="rounded-xl border bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-500">Total Students</p>
            <Users className="text-[#176B55]" size={22} />
          </div>
          <h2 className="mt-3 text-2xl font-bold text-gray-800">
            {filteredStudents.length}
          </h2>
        </div>

        <div className="rounded-xl border bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-500">Total Activity Points</p>
            <Trophy className="text-amber-500" size={22} />
          </div>
          <h2 className="mt-3 text-2xl font-bold text-gray-800">
            {totalPoints}
          </h2>
        </div>

        <div className="rounded-xl border bg-white p-5 shadow-sm">
          <p className="text-sm text-gray-500">Average Points / Student</p>
          <h2 className="mt-3 text-2xl font-bold text-gray-800">
            {averagePoints}
          </h2>
        </div>
      </div>

      {/* Class Filter */}
      <div className="rounded-xl border bg-white p-4 shadow-sm">
        <p className="mb-3 text-sm font-semibold text-gray-700">Select Class</p>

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

      {/* Monthly Register */}
      <div className="overflow-hidden rounded-xl border bg-white shadow-sm">
        <div className="border-b p-4">
          <h2 className="font-bold text-gray-800">
            Monthly Activity Marks Register
          </h2>
          <p className="mt-1 text-xs text-gray-500">
            {selectedClass === "All" ? "All Classes" : selectedClass} ·{" "}
            {new Date(year, month - 1).toLocaleString("en-US", {
              month: "long",
              year: "numeric",
            })}
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-max w-full border-collapse text-sm">
            <thead>
              <tr className="bg-[#173B32] text-white">
                <th className="sticky left-0 z-20 min-w-[55px] border-r border-white/10 px-3 py-4">
                  No.
                </th>

                <th className="sticky left-[55px] z-20 min-w-[190px] border-r border-white/10 bg-[#173B32] px-4 py-4 text-left">
                  Student ID / Student Name
                </th>

                {Array.from({ length: daysInMonth }, (_, index) => (
                  <th
                    key={index}
                    className="min-w-[45px] border-r border-white/10 px-2 py-4 text-center"
                  >
                    {index + 1}
                  </th>
                ))}

                <th className="sticky right-0 z-20 min-w-[105px] bg-[#176B55] px-3 py-4 text-center">
                  Total Points
                </th>
              </tr>
            </thead>

            <tbody>
              {filteredStudents.map((student, index) => {
                const studentId = student.id || student._id;

                const monthlyTotal = getMonthlyPoints(studentId);

                return (
                  <tr
                    key={studentId}
                    className="border-b transition hover:bg-emerald-50/50"
                  >
                    <td className="sticky left-0 z-10 border-r bg-white px-3 py-3 text-center text-gray-500">
                      {index + 1}
                    </td>

                    <td className="sticky left-[55px] z-10 border-r bg-white px-4 py-3 font-medium text-gray-800">
                      <div>{student.name || "Unknown Student"}</div>
                      {student.admissionNumber && (
                        <p className="text-[10px] text-gray-400">
                          {student.admissionNumber}
                        </p>
                      )}
                    </td>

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

                    <td className="sticky right-0 z-10 border-l bg-emerald-50 px-3 py-3 text-center font-bold text-[#176B55]">
                      {monthlyTotal}
                    </td>
                  </tr>
                );
              })}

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

            {/* Daily Total */}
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
                        getDailyPoints(student._id || student.id, dayIndex + 1),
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

        <div className="border-t bg-gray-50 px-4 py-3 text-xs text-gray-500">
          Daily cells represent completed activity points. The final column
          represents each student's total points for the selected month.
        </div>
      </div>
    </div>
  );
}
