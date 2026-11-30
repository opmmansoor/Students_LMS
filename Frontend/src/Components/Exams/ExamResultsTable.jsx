import { Pencil, Trash2 } from "lucide-react";

export default function ExamResultsTable({ results = [], onEdit, onDelete }) {
  const PASS_MARK = 35;

  // Group results by student + exam type + date
  const groupedResults = Object.values(
    results.reduce((groups, exam) => {
      const studentId =
        typeof exam.studentId === "object"
          ? exam.studentId?._id || exam.studentId?.id
          : exam.studentId;

      const studentKey = studentId || exam.studentName || "unknown";

      const groupKey = [
        studentKey,
        exam.examName || exam.exam || "",
        String(exam.date || "").slice(0, 10),
      ].join("_");

      if (!groups[groupKey]) {
        groups[groupKey] = {
          studentId,
          studentName: exam.studentName || "Unknown Student",
          className:
            exam.className ||
            (typeof exam.studentId === "object" ? exam.studentId?.class : "") ||
            "-",
          examName: exam.examName || exam.exam || "-",
          date: String(exam.date || "").slice(0, 10),
          subjectMarks: {},
        };
      }

      const subjectKey = String(exam.subject || "")
        .trim()
        .toLowerCase();

      if (subjectKey) {
        groups[groupKey].subjectMarks[subjectKey] = exam;
      }

      return groups;
    }, {}),
  );

  const getStatus = (marks, total) => {
    const percentage =
      Number(total) > 0 ? (Number(marks) / Number(total)) * 100 : 0;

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
        groupedResults.map((group, index) => {
          // Only submitted subjects are included
          const examRecords = Object.values(group.subjectMarks);

          const obtained = examRecords.reduce(
            (sum, exam) => sum + Number(exam.marks || 0),
            0,
          );

          const total = examRecords.reduce(
            (sum, exam) => sum + Number(exam.total || 0),
            0,
          );

          const percentage = total > 0 ? (obtained / total) * 100 : 0;

          const allSubjectsPassed =
            examRecords.length > 0 &&
            examRecords.every(
              (exam) => getStatus(exam.marks, exam.total) === "Pass",
            );

          const overallStatus =
            allSubjectsPassed && percentage >= PASS_MARK ? "Pass" : "Fail";

          return (
            <div
              key={`${group.studentId}_${group.examName}_${group.date}_${index}`}
              className="overflow-hidden rounded-xl border border-slate-200 bg-white"
            >
              {/* Exam Heading */}
              <div className="flex flex-wrap items-center justify-between gap-3 bg-[#F1F5F3] p-4">
                <div>
                  <h3 className="font-bold text-[#365B50]">{group.examName}</h3>

                  <p className="text-xs text-slate-500">
                    Exam Date: {group.date || "-"}
                  </p>
                </div>

                <span className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-slate-600">
                  {examRecords.length} Submitted Subjects
                </span>
              </div>

              {/* Student Results */}
              <div className="overflow-x-auto">
                <table className="w-full min-w-[900px] text-left text-sm">
                  <thead className="border-b bg-white text-xs uppercase text-slate-500">
                    <tr>
                      <th className="p-4">Student</th>
                      <th className="p-4">Class</th>

                      {/* Only submitted subjects */}
                      {examRecords.map((exam) => (
                        <th key={exam.id || exam._id} className="p-4">
                          {exam.subject}
                        </th>
                      ))}

                      <th className="p-4">Total</th>
                      <th className="p-4">Percentage</th>
                      <th className="p-4">Status</th>
                      <th className="p-4">Actions</th>
                    </tr>
                  </thead>

                  <tbody>
                    <tr className="border-b last:border-0">
                      <td className="p-4 font-semibold">{group.studentName}</td>

                      <td className="p-4">{group.className}</td>

                      {/* Submitted subject marks */}
                      {examRecords.map((exam) => {
                        const subjectStatus = getStatus(exam.marks, exam.total);

                        return (
                          <td key={exam.id || exam._id} className="p-4">
                            <div className="flex flex-col items-start gap-2">
                              <span className="font-semibold">
                                {exam.marks}/{exam.total}
                              </span>

                              <span
                                className={`rounded-full px-2.5 py-1 text-xs font-semibold ${statusClass(subjectStatus)}`}
                              >
                                {subjectStatus}
                              </span>
                            </div>
                          </td>
                        );
                      })}

                      <td className="p-4 font-semibold whitespace-nowrap">
                        {obtained}/{total}
                      </td>

                      <td className="p-4 font-semibold">
                        {percentage.toFixed(1)}%
                      </td>

                      <td className="p-4">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-semibold ${statusClass(overallStatus)}`}
                        >
                          {overallStatus}
                        </span>
                      </td>

                      {/* Row Actions */}
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          {/* Edit entire row */}
                          <button
                            type="button"
                            onClick={() => onEdit(examRecords)}
                            className="text-blue-600 hover:text-blue-800"
                            title="Edit all subjects"
                            aria-label="Edit all subjects"
                          >
                            <Pencil size={17} />
                          </button>

                          {/* Delete entire row */}
                          <button
                            type="button"
                            onClick={() =>
                              onDelete(
                                examRecords.map((exam) => exam.id || exam._id),
                              )
                            }
                            className="text-red-600 hover:text-red-800"
                            title="Delete all subjects"
                            aria-label="Delete all subjects"
                          >
                            <Trash2 size={17} />
                          </button>
                        </div>
                      </td>
                    </tr>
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
