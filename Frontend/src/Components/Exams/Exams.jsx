import { useMemo, useState } from "react";
import { Plus, SlidersHorizontal, Search } from "lucide-react";

import ExamForm from "./ExamForm";
import ExamResultsTable from "./ExamResultsTable";

const PASS_MARK = 35;

export default function Exams({ students = [], exams = [], actions = {} }) {
  const [showForm, setShowForm] = useState(false);
  const [selectedExam, setSelectedExam] = useState(null);

  const [classFilter, setClassFilter] = useState("All");
  const [subjectFilter, setSubjectFilter] = useState("All");
  const [examFilter, setExamFilter] = useState("All");
  const [sortBy, setSortBy] = useState("latest");
  const [search, setSearch] = useState("");

  // -----------------------------
  // Student Helpers
  // -----------------------------

  const getStudentId = (student) => String(student?.id || student?._id || "");

  const getStudentName = (student) =>
    student?.name ||
    `${student?.firstName || ""} ${student?.lastName || ""}`.trim() ||
    "Unknown Student";

  const getStudentFromExam = (exam) => {
    if (typeof exam.studentId === "object") {
      return exam.studentId;
    }

    const student = students.find(
      (item) => getStudentId(item) === String(exam.studentId),
    );

    return student || null;
  };

  // -----------------------------
  // Class Options
  // -----------------------------

  const classes = useMemo(
    () => [
      ...new Set(
        students
          .map((student) => student.className || student.class)
          .filter(Boolean),
      ),
    ],
    [students],
  );

  // -----------------------------
  // Normalize Exam Results
  // -----------------------------

  const results = useMemo(() => {
    return exams.map((exam) => {
      const student = getStudentFromExam(exam);

      const marks = Number(exam.marks) || 0;
      const total = Number(exam.total) || 0;

      const percentage = total > 0 ? (marks / total) * 100 : 0;

      return {
        ...exam,

        id: exam.id || exam._id,

        studentId:
          typeof exam.studentId === "object"
            ? exam.studentId?._id || exam.studentId?.id || ""
            : exam.studentId,

        studentName: exam.studentName || getStudentName(student),

        className:
          exam.className ||
          student?.className ||
          student?.class ||
          "Unknown Class",

        examName: exam.examName || exam.exam || "",

        marks,
        total,
        percentage,
      };
    });
  }, [students, exams]);

  // -----------------------------
  // Group Subjects by Student,
  // Exam Type and Date
  // -----------------------------

  const groupedResults = useMemo(() => {
    const groups = {};

    results.forEach((exam) => {
      const groupKey = JSON.stringify([
        String(exam.studentId || exam.studentName),
        exam.examName,
        String(exam.date || "").slice(0, 10),
      ]);

      if (!groups[groupKey]) {
        groups[groupKey] = {
          studentId: exam.studentId,
          studentName: exam.studentName,
          className: exam.className,
          examName: exam.examName,
          date: String(exam.date || "").slice(0, 10),
          subjectMarks: {},
          records: [],
        };
      }

      const subjectKey = String(exam.subject || "")
        .trim()
        .toLowerCase();

      groups[groupKey].subjectMarks[subjectKey] = exam;
      groups[groupKey].records.push(exam);
    });

    return Object.values(groups).map((group) => {
      const obtained = group.records.reduce((sum, exam) => sum + exam.marks, 0);

      const total = group.records.reduce((sum, exam) => sum + exam.total, 0);

      const percentage = total > 0 ? (obtained / total) * 100 : 0;

      const allSubjectsPassed =
        group.records.length > 0 &&
        group.records.every(
          (exam) =>
            exam.total > 0 && (exam.marks / exam.total) * 100 >= PASS_MARK,
        );

      return {
        ...group,
        obtained,
        total,
        percentage,
        allSubjectsPassed,
        status: allSubjectsPassed && percentage >= PASS_MARK ? "Pass" : "Fail",
      };
    });
  }, [results]);

  // -----------------------------
  // Filter Options
  // -----------------------------

  const subjects = useMemo(
    () => [
      ...new Set(results.map((exam) => exam.subject?.trim()).filter(Boolean)),
    ],
    [results],
  );

  const examTypes = useMemo(
    () => [...new Set(results.map((exam) => exam.examName).filter(Boolean))],
    [results],
  );

  // -----------------------------
  // Search, Filter and Sort
  // -----------------------------

  const filteredGroups = useMemo(() => {
    const filtered = groupedResults.filter((group) => {
      const matchesClass =
        classFilter === "All" || group.className === classFilter;

      const matchesExam = examFilter === "All" || group.examName === examFilter;

      // Filter groups containing the selected subject,
      // but retain all subjects in those groups.
      const matchesSubject =
        subjectFilter === "All" ||
        group.records.some((exam) => exam.subject === subjectFilter);

      const searchText = [
        group.studentName,
        group.className,
        group.examName,
        ...group.records.map((exam) => exam.subject),
      ]
        .join(" ")
        .toLowerCase();

      const matchesSearch = searchText.includes(search.trim().toLowerCase());

      return matchesClass && matchesExam && matchesSubject && matchesSearch;
    });

    return [...filtered].sort((a, b) => {
      switch (sortBy) {
        case "highest":
          return b.obtained - a.obtained;

        case "lowest":
          return a.obtained - b.obtained;

        case "percentage-high":
          return b.percentage - a.percentage;

        case "percentage-low":
          return a.percentage - b.percentage;

        default:
          return String(b.date).localeCompare(String(a.date));
      }
    });
  }, [groupedResults, classFilter, examFilter, subjectFilter, search, sortBy]);

  // Flatten filtered groups for the table.
  // All subjects belonging to matching groups are retained.
  const filteredResults = useMemo(
    () => filteredGroups.flatMap((group) => group.records),
    [filteredGroups],
  );

  // -----------------------------
  // Summary Cards
  // -----------------------------

  const averagePercentage =
    filteredGroups.length > 0
      ? filteredGroups.reduce((sum, group) => sum + group.percentage, 0) /
        filteredGroups.length
      : 0;

  const passedCount = filteredGroups.filter(
    (group) => group.status === "Pass",
  ).length;

  const failedCount = filteredGroups.filter(
    (group) => group.status === "Fail",
  ).length;

  // -----------------------------
  // Form Controls
  // -----------------------------

  const closeForm = () => {
    setShowForm(false);
    setSelectedExam(null);
  };

  const handleEdit = (examRecords) => {
    setSelectedExam(examRecords);
    setShowForm(true);
  };

  // -----------------------------
  // Save Exam
  // -----------------------------

  const handleSave = async (examRecords) => {
    try {
      const records = Array.isArray(examRecords) ? examRecords : [examRecords];

      const existingRecords = Array.isArray(selectedExam)
        ? selectedExam
        : selectedExam
          ? [selectedExam]
          : [];

      if (existingRecords.length > 0) {
        // IDs of records that already exist in MongoDB
        const existingIds = existingRecords.map((exam) =>
          String(exam.id || exam._id),
        );

        // IDs still present in the edited form
        const submittedIds = records
          .filter((record) => record.id)
          .map((record) => String(record.id));

        // Update existing records and insert new subjects
        for (const record of records) {
          if (record.id) {
            if (!actions.updateExam) {
              throw new Error("Update exam action is missing.");
            }

            await actions.updateExam(record);
          } else {
            if (!actions.addExam) {
              throw new Error("Add exam action is missing.");
            }

            await actions.addExam(record);
          }
        }

        // Delete old subject records removed from the form
        const removedIds = existingIds.filter(
          (id) => !submittedIds.includes(id),
        );

        for (const id of removedIds) {
          if (!actions.deleteExam) {
            throw new Error("Delete exam action is missing.");
          }

          await actions.deleteExam(id);
        }
      } else {
        // Add mode: save all submitted subjects
        if (!actions.addExam) {
          throw new Error("Add exam action is missing.");
        }

        for (const record of records) {
          await actions.addExam(record);
        }
      }
    } catch (error) {
      console.error("Exam save error:", error);
      throw error;
    }
  };

  // -----------------------------
  // Delete Exam
  // -----------------------------

  const handleDelete = async (ids) => {
    try {
      await Promise.all(ids.map((id) => actions.deleteExam(id)));
    } catch (error) {
      console.error("Failed to delete exam results:", error);
      alert("Failed to delete exam results.");
    }
  };

  // -----------------------------
  // Reset Filters
  // -----------------------------

  const resetFilters = () => {
    setClassFilter("All");
    setSubjectFilter("All");
    setExamFilter("All");
    setSortBy("latest");
    setSearch("");
  };

  return (
    <div className="space-y-6">
      {/* Heading */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">
            Examination Results
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Record and review student examination performance.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setSelectedExam(null);
            setShowForm(true);
          }}
          className="flex items-center justify-center gap-2 rounded-lg bg-[#176B55] px-4 py-2.5 text-sm font-semibold text-white"
        >
          <Plus size={17} />
          Add Exam Result
        </button>
      </div>

      {/* Exam Form */}
      {showForm && (
        <ExamForm
          students={students}
          selectedExam={selectedExam}
          onSave={handleSave}
          onClose={closeForm}
        />
      )}

      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border bg-white p-5">
          <p className="text-sm text-slate-500">Student Exam Results</p>

          <h3 className="mt-2 text-2xl font-bold text-slate-800">
            {filteredGroups.length}
          </h3>
        </div>

        <div className="rounded-xl border bg-white p-5">
          <p className="text-sm text-slate-500">Average Percentage</p>

          <h3 className="mt-2 text-2xl font-bold text-[#176B55]">
            {averagePercentage.toFixed(1)}%
          </h3>
        </div>

        <div className="rounded-xl border bg-white p-5">
          <p className="text-sm text-slate-500">Passed Students</p>

          <h3 className="mt-2 text-2xl font-bold text-emerald-600">
            {passedCount}
          </h3>
        </div>

        <div className="rounded-xl border bg-white p-5">
          <p className="text-sm text-slate-500">Failed Students</p>

          <h3 className="mt-2 text-2xl font-bold text-red-600">
            {failedCount}
          </h3>
        </div>
      </div>

      {/* Filters */}
      <section className="rounded-xl border bg-white p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <SlidersHorizontal size={18} />

            <h3 className="font-semibold">Filter & Sort Results</h3>
          </div>

          <button
            type="button"
            onClick={resetFilters}
            className="text-sm font-medium text-[#176B55] hover:underline"
          >
            Reset Filters
          </button>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {/* Search */}
          <div>
            <label className="form-label">Search</label>

            <div className="relative">
              <Search
                size={16}
                className="absolute left-3 top-3 text-slate-400"
              />

              <input
                className="form-input pl-9"
                placeholder="Search student..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>

          {/* Class Filter */}
          <div>
            <label className="form-label">Class</label>

            <select
              className="form-input"
              value={classFilter}
              onChange={(e) => setClassFilter(e.target.value)}
            >
              <option value="All">All Classes</option>

              {classes.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>

          {/* Exam Filter */}
          <div>
            <label className="form-label">Exam Type</label>

            <select
              className="form-input"
              value={examFilter}
              onChange={(e) => setExamFilter(e.target.value)}
            >
              <option value="All">All Exams</option>

              {examTypes.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>

          {/* Subject Filter */}
          <div>
            <label className="form-label">Subject</label>

            <select
              className="form-input"
              value={subjectFilter}
              onChange={(e) => setSubjectFilter(e.target.value)}
            >
              <option value="All">All Subjects</option>

              {subjects.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>

          {/* Sort */}
          <div>
            <label className="form-label">Sort By</label>

            <select
              className="form-input"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
            >
              <option value="latest">Latest Exam</option>
              <option value="highest">Highest Marks</option>
              <option value="lowest">Lowest Marks</option>
              <option value="percentage-high">Highest Percentage</option>
              <option value="percentage-low">Lowest Percentage</option>
            </select>
          </div>
        </div>
      </section>

      {/* Results Table */}
      <section className="overflow-hidden rounded-xl border bg-white">
        <div className="border-b p-5">
          <h3 className="font-semibold text-slate-800">Student Results</h3>

          <p className="mt-1 text-xs text-slate-500">
            Showing {filteredGroups.length} student examination records
          </p>
        </div>

        <ExamResultsTable
          results={filteredResults}
          onEdit={handleEdit}
          onDelete={handleDelete}
        />
      </section>
    </div>
  );
}
