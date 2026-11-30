
import { useMemo } from "react";
import { Pencil, Trash2 } from "lucide-react";

const PASS_MARK = 35;

// Half-Year: Dark Islamic Green
const halfYearTheme = {
  header: "bg-[#173F35]",
  light: "bg-[#E8F0EC]",
  border: "border-[#173F35]",
  text: "text-white",
  tableText: "text-white",
};

// Monthly Test: Light colors based on class
const monthlyClassThemes = [
  {
    header: "bg-[#DBEAFE]",
    light: "bg-[#EFF6FF]",
    border: "border-[#93C5FD]",
    text: "text-[#1E40AF]",
    tableText: "text-[#1E40AF]",
  },
  {
    header: "bg-[#D1FAE5]",
    light: "bg-[#ECFDF5]",
    border: "border-[#6EE7B7]",
    text: "text-[#065F46]",
    tableText: "text-[#065F46]",
  },
  {
    header: "bg-[#FEF3C7]",
    light: "bg-[#FFFBEB]",
    border: "border-[#FCD34D]",
    text: "text-[#92400E]",
    tableText: "text-[#92400E]",
  },
  {
    header: "bg-[#F3E8FF]",
    light: "bg-[#FAF5FF]",
    border: "border-[#D8B4FE]",
    text: "text-[#6B21A8]",
    tableText: "text-[#6B21A8]",
  },
  {
    header: "bg-[#FFE4E6]",
    light: "bg-[#FFF1F2]",
    border: "border-[#FDA4AF]",
    text: "text-[#9F1239]",
    tableText: "text-[#9F1239]",
  },
  {
    header: "bg-[#CFFAFE]",
    light: "bg-[#ECFEFF]",
    border: "border-[#67E8F9]",
    text: "text-[#155E75]",
    tableText: "text-[#155E75]",
  },
];

// Select theme based on exam type and class
const getTheme = (examName, className) => {
  const name = String(examName || "")
    .trim()
    .toLowerCase();

  if (
    name.includes("half-year") ||
    name.includes("half year") ||
    name.includes("halfyear")
  ) {
    return halfYearTheme;
  }

  const classNumber = Number(
    String(className || "").match(/\d+/)?.[0] || 1
  );

  const themeIndex =
    (Math.max(1, classNumber) - 1) %
    monthlyClassThemes.length;

  return monthlyClassThemes[themeIndex];
};

// Get student ID
const getStudentId = (studentId) => {
  if (studentId && typeof studentId === "object") {
    return String(studentId._id || studentId.id || "");
  }

  return String(studentId || "");
};

// Get student name
const getStudentName = (exam) => {
  if (exam.studentName) return exam.studentName;

  if (exam.studentId && typeof exam.studentId === "object") {
    return (
      exam.studentId.name ||
      `${exam.studentId.firstName || ""} ${
        exam.studentId.lastName || ""
      }`.trim() ||
      "Unknown Student"
    );
  }

  return "Unknown Student";
};

// Get class name
const getClassName = (exam) => {
  if (exam.className) return String(exam.className);

  if (exam.studentId && typeof exam.studentId === "object") {
    return String(
      exam.studentId.className ||
        exam.studentId.class ||
        "-"
    );
  }

  return "-";
};

// Get exam type
const getExamName = (exam) =>
  String(exam.examName || exam.exam || "Unknown Exam").trim();

// Get exam date
const getExamDate = (exam) =>
  String(exam.date || "").slice(0, 10);

export default function ExamResultsTable({
  results = [],
  onEdit,
  onDelete,
}) {
  // Group by Exam Type + Class + Date
  const groupedResults = useMemo(() => {
    const groups = {};

    results.forEach((exam) => {
      const studentId = getStudentId(exam.studentId);
      const examName = getExamName(exam);
      const className = getClassName(exam);
      const date = getExamDate(exam);

      const studentKey =
        studentId || getStudentName(exam);

      // JSON avoids accidental key collisions
      const groupKey = JSON.stringify([
        examName,
        className,
        date,
      ]);

      if (!groups[groupKey]) {
        groups[groupKey] = {
          key: groupKey,
          examName,
          className,
          date,
          students: {},
        };
      }

      if (!groups[groupKey].students[studentKey]) {
        groups[groupKey].students[studentKey] = {
          studentId,
          studentName: getStudentName(exam),
          subjectMarks: {},
        };
      }

      const subjectKey = String(exam.subject || "")
        .trim()
        .toLowerCase();

      if (subjectKey) {
        groups[groupKey].students[
          studentKey
        ].subjectMarks[subjectKey] = exam;
      }
    });

    return Object.values(groups).map((group) => ({
      ...group,
      students: Object.values(group.students),
    }));
  }, [results]);

  // Calculate pass/fail
  const getStatus = (marks, total) => {
    const percentage =
      Number(total) > 0
        ? (Number(marks) / Number(total)) * 100
        : 0;

    return percentage >= PASS_MARK ? "Pass" : "Fail";
  };

  const statusClass = (status) =>
    status === "Pass"
      ? "bg-emerald-100 text-emerald-700"
      : "bg-red-100 text-red-700";

  return (
    <div className="space-y-6">
      {groupedResults.length === 0 ? (
        <div className="rounded-xl bg-white p-8 text-center text-slate-500">
          No examination results found.
        </div>
      ) : (
        groupedResults.map((group) => {
          const students = group.students;

          // Get all subjects in this exam group
          const subjects = [
            ...new Set(
              students.flatMap((student) =>
                Object.keys(student.subjectMarks)
              )
            ),
          ].sort();

          const theme = getTheme(
            group.examName,
            group.className
          );

          return (
            <div
              key={group.key}
              className={`overflow-hidden rounded-xl border ${theme.border} bg-white`}
            >
              {/* Main Exam Heading */}
              <div
                className={`flex flex-wrap items-center justify-between gap-3 p-4 ${theme.header} ${theme.text}`}
              >
                <div>
                  <h3 className="text-lg font-bold">
                    {group.examName}
                  </h3>

                  <p className="mt-1 text-sm opacity-90">
                    Class: {group.className}
                  </p>
                </div>

                <div className="text-right text-sm">
                  <p className="font-semibold">
                    {students.length} Students
                  </p>

                  <p className="opacity-80">
                    {subjects.length} Subjects
                  </p>
                </div>
              </div>

              {/* Sub Heading */}
              <div
                className={`flex flex-wrap items-center justify-between gap-2 px-4 py-3 ${theme.light}`}
              >
                <h4 className="font-semibold text-slate-700">
                  Student Examination Results
                </h4>

                <span className="text-xs font-medium text-slate-500">
                  Exam Date: {group.date || "-"}
                </span>
              </div>

              {/* Results Table */}
              <div className="overflow-x-auto">
                <table className="w-full min-w-[1000px] text-left text-sm">
                  <thead
                    className={`${theme.header} ${theme.tableText} text-xs uppercase`}
                  >
                    <tr>
                      <th className="p-4">Student</th>

                      {subjects.map((subject) => (
                        <th key={subject} className="p-4">
                          {subject}
                        </th>
                      ))}

                      <th className="p-4">Total</th>
                      <th className="p-4">Percentage</th>
                      <th className="p-4">Status</th>
                      <th className="p-4">Actions</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-200">
                    {students.map((student) => {
                      const examRecords = Object.values(
                        student.subjectMarks
                      );

                      const obtained = examRecords.reduce(
                        (sum, exam) =>
                          sum + Number(exam.marks || 0),
                        0
                      );

                      const total = examRecords.reduce(
                        (sum, exam) =>
                          sum + Number(exam.total || 0),
                        0
                      );

                      const percentage =
                        total > 0
                          ? (obtained / total) * 100
                          : 0;

                      const allSubjectsPassed =
                        examRecords.length > 0 &&
                        examRecords.every(
                          (exam) =>
                            getStatus(
                              exam.marks,
                              exam.total
                            ) === "Pass"
                        );

                      const overallStatus =
                        allSubjectsPassed &&
                        percentage >= PASS_MARK
                          ? "Pass"
                          : "Fail";

                      return (
                        <tr
                          key={
                            student.studentId ||
                            student.studentName
                          }
                          className="hover:bg-slate-50"
                        >
                          <td className="whitespace-nowrap p-4 font-semibold text-slate-800">
                            {student.studentName}
                          </td>

                          {/* Subject Marks */}
                          {subjects.map((subject) => {
                            const exam =
                              student.subjectMarks[subject];

                            if (!exam) {
                              return (
                                <td
                                  key={subject}
                                  className="p-4 text-slate-400"
                                >
                                  -
                                </td>
                              );
                            }

                            const subjectStatus = getStatus(
                              exam.marks,
                              exam.total
                            );

                            return (
                              <td
                                key={subject}
                                className="p-4"
                              >
                                <div className="flex flex-col items-start gap-2">
                                  <span className="font-semibold">
                                    {exam.marks}/{exam.total}
                                  </span>

                                  <span
                                    className={`rounded-full px-2.5 py-1 text-xs font-semibold ${statusClass(
                                      subjectStatus
                                    )}`}
                                  >
                                    {subjectStatus}
                                  </span>
                                </div>
                              </td>
                            );
                          })}

                          {/* Total */}
                          <td className="whitespace-nowrap p-4 font-semibold">
                            {obtained}/{total}
                          </td>

                          {/* Percentage */}
                          <td className="p-4 font-semibold">
                            {percentage.toFixed(1)}%
                          </td>

                          {/* Overall Status */}
                          <td className="p-4">
                            <span
                              className={`rounded-full px-3 py-1 text-xs font-semibold ${statusClass(
                                overallStatus
                              )}`}
                            >
                              {overallStatus}
                            </span>
                          </td>

                          {/* Actions */}
                          <td className="p-4">
                            <div className="flex items-center gap-3">
                              <button
                                type="button"
                                onClick={() =>
                                  onEdit?.(examRecords)
                                }
                                className="text-blue-600 hover:text-blue-800"
                                title="Edit student results"
                                aria-label="Edit student results"
                              >
                                <Pencil size={17} />
                              </button>

                              <button
                                type="button"
                                onClick={() =>
                                  onDelete?.(
                                    examRecords.map(
                                      (exam) =>
                                        exam.id || exam._id
                                    )
                                  )
                                }
                                className="text-red-600 hover:text-red-800"
                                title="Delete student results"
                                aria-label="Delete student results"
                              >
                                <Trash2 size={17} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          );
        })
      )}
    </div>
  );
}
