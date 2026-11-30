
import { useMemo, useState } from "react";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  LabelList,
} from "recharts";

export default function LatestMarkLeaderboard({
  students = [],
  exams = [],
}) {
  const [classFilter, setClassFilter] = useState("All");
  const [subjectFilter, setSubjectFilter] = useState("All");
  const [examTypeFilter, setExamTypeFilter] = useState("All");

  const normalizeValue = (value) =>
    String(value ?? "").trim().toLowerCase();

  const getClassName = (student) =>
    String(student.className ?? student.class ?? "").trim();

  const getStudentId = (studentId) => {
    if (studentId && typeof studentId === "object") {
      return String(studentId._id || studentId.id || "");
    }

    return String(studentId || "");
  };

  const getExamType = (exam) =>
    String(exam.examType ?? exam.examName ?? "").trim();

  const getExamDate = (exam) =>
    String(exam.date ?? "").slice(0, 10);

  const getExamTime = (exam) => {
    const time = new Date(exam.date).getTime();
    return Number.isNaN(time) ? 0 : time;
  };

  const getPercentage = (marks, total) => {
    const obtained = Number(marks);
    const maximum = Number(total);

    if (
      !Number.isFinite(obtained) ||
      !Number.isFinite(maximum) ||
      maximum <= 0
    ) {
      return 0;
    }

    return (obtained / maximum) * 100;
  };

  // Available classes
  const classes = useMemo(
    () =>
      [
        ...new Set(
          students.map(getClassName).filter(Boolean)
        ),
      ].sort((a, b) =>
        a.localeCompare(b, undefined, { numeric: true })
      ),
    [students]
  );

  // Available subjects
  const subjects = useMemo(
    () =>
      [
        ...new Set(
          exams
            .map((exam) => String(exam.subject ?? "").trim())
            .filter(Boolean)
        ),
      ].sort(),
    [exams]
  );

  // Available exam types
  const examTypes = useMemo(
    () =>
      [
        ...new Set(
          exams.map(getExamType).filter(Boolean)
        ),
      ].sort((a, b) =>
        a.localeCompare(b, undefined, { numeric: true })
      ),
    [exams]
  );

  // Build leaderboard
  const leaderboard = useMemo(() => {
    // Filter by exam type first
    const filteredExams = exams.filter((exam) => {
      return (
        examTypeFilter === "All" ||
        normalizeValue(getExamType(exam)) ===
          normalizeValue(examTypeFilter)
      );
    });

    // Group exam records by student
    const studentExamMap = new Map();

    filteredExams.forEach((exam) => {
      const studentId = getStudentId(exam.studentId);

      if (!studentId) return;

      if (!studentExamMap.has(studentId)) {
        studentExamMap.set(studentId, []);
      }

      studentExamMap.get(studentId).push(exam);
    });

    // Filter students by class
    return students
      .filter((student) => {
        return (
          classFilter === "All" ||
          normalizeValue(getClassName(student)) ===
            normalizeValue(classFilter)
        );
      })

      .map((student) => {
        const studentId = String(
          student.id || student._id || ""
        );

        const studentExams =
          studentExamMap.get(studentId) || [];

        if (studentExams.length === 0) return null;

        let selectedRecords = [];

        // ALL SUBJECTS: Get every subject from the latest exam session
        if (subjectFilter === "All") {
          const sessions = new Map();

          studentExams.forEach((exam) => {
            const sessionKey = JSON.stringify([
              getExamType(exam),
              getExamDate(exam),
            ]);

            if (!sessions.has(sessionKey)) {
              sessions.set(sessionKey, {
                date: getExamDate(exam),
                examTime: getExamTime(exam),
                examType: getExamType(exam),
                records: [],
              });
            }

            sessions.get(sessionKey).records.push(exam);
          });

          // Find latest exam session
          const latestSession = [...sessions.values()].sort(
            (a, b) => b.examTime - a.examTime
          )[0];

          if (!latestSession) return null;

          // Keep the latest record for each subject
          const subjectMap = new Map();

          latestSession.records.forEach((exam) => {
            const subjectKey = normalizeValue(exam.subject);

            if (!subjectKey) return;

            const existing = subjectMap.get(subjectKey);

            if (
              !existing ||
              getExamTime(exam) >= getExamTime(existing)
            ) {
              subjectMap.set(subjectKey, exam);
            }
          });

          selectedRecords = [...subjectMap.values()];
        } else {
          // INDIVIDUAL SUBJECT: Find latest result for that subject
          selectedRecords = studentExams
            .filter(
              (exam) =>
                normalizeValue(exam.subject) ===
                normalizeValue(subjectFilter)
            )
            .sort(
              (a, b) => getExamTime(b) - getExamTime(a)
            )
            .slice(0, 1);
        }

        if (selectedRecords.length === 0) return null;

        // Calculate total marks across selected subjects
        const obtained = selectedRecords.reduce(
          (sum, exam) => sum + (Number(exam.marks) || 0),
          0
        );

        const total = selectedRecords.reduce(
          (sum, exam) => sum + (Number(exam.total) || 0),
          0
        );

        const percentage = getPercentage(obtained, total);

        const latestExam = [...selectedRecords].sort(
          (a, b) => getExamTime(b) - getExamTime(a)
        )[0];

        return {
          id: studentId,

          name: student.firstName
            ? `${student.firstName} ${student.lastName || ""}`.trim()
            : student.name || "Unknown Student",

          className: getClassName(student),

          subject:
            subjectFilter === "All"
              ? "All Subjects"
              : latestExam.subject || "—",

          examType: getExamType(latestExam) || "—",

          date: getExamDate(latestExam) || "—",

          marks: obtained,

          total,

          percentage: Number(percentage.toFixed(1)),
        };
      })

      .filter(Boolean)

      .sort((a, b) => b.percentage - a.percentage)

      .slice(0, 10)

      .map((student, index) => ({
        ...student,
        rank: index + 1,
      }));
  }, [
    students,
    exams,
    classFilter,
    subjectFilter,
    examTypeFilter,
  ]);

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">

      {/* Heading */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-800">
            Latest Mark Leaderboard
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Top 10 students based on their latest exam result
          </p>
        </div>

        <span className="rounded-full bg-[#E8F3EF] px-3 py-1 text-xs font-semibold text-[#176B55]">
          Latest Results
        </span>
      </div>

      {/* Filters */}
      <div className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">

        {/* Class Filter */}
        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-600">
            Filter by Class
          </label>

          <select
            value={classFilter}
            onChange={(e) => setClassFilter(e.target.value)}
            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-[#176B55]"
          >
            <option value="All">All Classes</option>

            {classes.map((cls) => (
              <option key={cls} value={cls}>
                Class {cls}
              </option>
            ))}
          </select>
        </div>

        {/* Subject Filter */}
        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-600">
            Filter by Subject
          </label>

          <select
            value={subjectFilter}
            onChange={(e) => setSubjectFilter(e.target.value)}
            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-[#176B55]"
          >
            {/* Default: All Subjects */}
            <option value="All">All Subjects</option>

            {subjects.map((subject) => (
              <option key={subject} value={subject}>
                {subject}
              </option>
            ))}
          </select>
        </div>

        {/* Exam Type Filter */}
        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-600">
            Filter by Exam Type
          </label>

          <select
            value={examTypeFilter}
            onChange={(e) => setExamTypeFilter(e.target.value)}
            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-[#176B55]"
          >
            <option value="All">All Exam Types</option>

            {examTypes.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Graph */}
      {leaderboard.length === 0 ? (
        <div className="py-12 text-center">
          <p className="font-medium text-slate-500">
            No exam results available.
          </p>

          <p className="mt-1 text-sm text-slate-400">
            Try selecting another class, subject, or exam type.
          </p>
        </div>
      ) : (
        <>
          <div className="h-[380px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={leaderboard}
                layout="vertical"
                margin={{
                  top: 10,
                  right: 35,
                  left: 10,
                  bottom: 10,
                }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  horizontal={false}
                />

                <XAxis
                  type="number"
                  domain={[0, 100]}
                  tickFormatter={(value) => `${value}%`}
                  fontSize={12}
                />

                <YAxis
                  type="category"
                  dataKey="name"
                  width={110}
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                />

                <Tooltip
                  formatter={(value, name, props) => [
                    `${value}%`,
                    `Percentage (${props.payload.marks}/${props.payload.total})`,
                  ]}
                  labelFormatter={(name) => `Student: ${name}`}
                />

                <Bar
                  dataKey="percentage"
                  name="Percentage"
                  fill="#176B55"
                  radius={[0, 6, 6, 0]}
                  barSize={22}
                >
                  <LabelList
                    dataKey="percentage"
                    position="right"
                    formatter={(value) => `${value}%`}
                    fontSize={11}
                  />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Ranking Table */}
          <div className="mt-6 overflow-x-auto">
            <h3 className="mb-3 font-bold text-slate-800">
              Student Rankings
            </h3>

            <table className="w-full min-w-[750px] text-left text-sm">
              <thead className="bg-[#F1F5F3] text-xs uppercase text-slate-600">
                <tr>
                  <th className="px-3 py-3">Rank</th>
                  <th className="px-3 py-3">Student</th>
                  <th className="px-3 py-3">Class</th>
                  <th className="px-3 py-3">Exam Type</th>
                  <th className="px-3 py-3">Subject</th>
                  <th className="px-3 py-3">Latest Marks</th>
                  <th className="px-3 py-3">Percentage</th>
                </tr>
              </thead>

              <tbody>
                {leaderboard.map((student) => (
                  <tr
                    key={student.id}
                    className="border-b border-slate-100 last:border-0"
                  >
                    <td className="px-3 py-3 font-bold text-[#176B55]">
                      #{student.rank}
                    </td>

                    <td className="px-3 py-3 font-medium text-slate-700">
                      {student.name}
                    </td>

                    <td className="px-3 py-3 text-slate-600">
                      {student.className}
                    </td>

                    <td className="px-3 py-3 text-slate-600">
                      {student.examType}
                    </td>

                    <td className="px-3 py-3 text-slate-600">
                      {student.subject}
                    </td>

                    <td className="px-3 py-3 font-semibold text-slate-700">
                      {student.marks} / {student.total}
                    </td>

                    <td className="px-3 py-3 font-bold text-[#176B55]">
                      {student.percentage}%
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {/* Student Count */}
      <p className="mt-4 text-xs text-slate-400">
        Showing {leaderboard.length} students
      </p>
    </section>
  );
}
