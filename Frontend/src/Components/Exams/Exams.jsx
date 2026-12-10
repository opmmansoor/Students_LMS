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

  // --------------------------------
  // Student Helpers
  // --------------------------------

  const getStudentId = (record) => {
    const studentId =
      typeof record?.studentId === "object"
        ? record.studentId?._id || record.studentId?.id
        : record?.studentId;

    return studentId ? String(studentId) : "";
  };

  const getStudentName = (student) =>
    student?.name ||
    `${student?.firstName || ""} ${student?.lastName || ""}`.trim() ||
    "Unknown Student";

  const getStudentFromExam = (exam) => {
    if (exam.studentId && typeof exam.studentId === "object") {
      return exam.studentId;
    }

    return (
      students.find(
        (item) =>
          getStudentId({ studentId: item.id || item._id }) ===
          getStudentId(exam),
      ) || null
    );
  };

  const getClassName = (studentId) => {
    const student = students.find(
      (item) => String(item.id || item._id) === String(studentId),
    );

    return student?.className || student?.class || "";
  };

  // --------------------------------
  // Normalize Values
  // --------------------------------

  const getDate = (date) => {
    if (!date) return "";

    if (date instanceof Date) {
      return date.toISOString().slice(0, 10);
    }

    return String(date).slice(0, 10);
  };

  const normalizeText = (value) =>
    String(value || "")
      .trim()
      .toLowerCase();

  const getExamName = (record) =>
    normalizeText(record?.examName || record?.exam);

  const getSubject = (record) => normalizeText(record?.subject);

  const getRecordClass = (record) => {
    const studentId = getStudentId(record);

    return record?.className || getClassName(studentId) || "";
  };

  // --------------------------------
  // Duplicate Matching
  // --------------------------------

  const isSameExamRecord = (existing, incoming) => {
    return (
      getStudentId(existing) === getStudentId(incoming) &&
      getRecordClass(existing) === getRecordClass(incoming) &&
      getExamName(existing) === getExamName(incoming) &&
      getDate(existing.date) === getDate(incoming.date) &&
      getSubject(existing) === getSubject(incoming)
    );
  };

  // --------------------------------
  // Class Options
  // --------------------------------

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

  // --------------------------------
  // Normalize Exam Results
  // --------------------------------

  const results = useMemo(() => {
    return exams.map((exam) => {
      const student = getStudentFromExam(exam);

      const marks = Number(exam.marks) || 0;
      const total = Number(exam.total) || 0;

      const percentage = total > 0 ? (marks / total) * 100 : 0;

      return {
        ...exam,

        id: exam.id || exam._id,

        studentId: getStudentId(exam),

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

  // --------------------------------
  // Group Subjects by Student,
  // Exam Type and Date
  // --------------------------------

  const groupedResults = useMemo(() => {
    const groups = {};

    results.forEach((exam) => {
      const groupKey = JSON.stringify([
        String(exam.studentId || exam.studentName),
        normalizeText(exam.examName),
        getDate(exam.date),
      ]);

      if (!groups[groupKey]) {
        groups[groupKey] = {
          studentId: exam.studentId,
          studentName: exam.studentName,
          className: exam.className,
          examName: exam.examName,
          date: getDate(exam.date),
          subjectMarks: {},
          records: [],
        };
      }

      const subjectKey = normalizeText(exam.subject);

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

  // --------------------------------
  // Filter Options
  // --------------------------------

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

  // --------------------------------
  // Search, Filter and Sort
  // --------------------------------

  const filteredGroups = useMemo(() => {
    const filtered = groupedResults.filter((group) => {
      const matchesClass =
        classFilter === "All" || group.className === classFilter;

      const matchesExam = examFilter === "All" || group.examName === examFilter;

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

  const filteredResults = useMemo(
    () => filteredGroups.flatMap((group) => group.records),
    [filteredGroups],
  );

  // --------------------------------
  // Summary Cards
  // --------------------------------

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

  // --------------------------------
  // Form Controls
  // --------------------------------

  const closeForm = () => {
    setShowForm(false);
    setSelectedExam(null);
  };

  const handleEdit = (examRecords) => {
    setSelectedExam(examRecords);
    setShowForm(true);
  };

  // --------------------------------
  // Save Exam
  // --------------------------------

  const handleSave = async (examRecords) => {
    try {
      const records = Array.isArray(examRecords) ? examRecords : [examRecords];

      if (records.length === 0) {
        throw new Error("Please enter at least one subject.");
      }

      // Validate required fields
      for (const record of records) {
        if (
          !getStudentId(record) ||
          !getExamName(record) ||
          !getDate(record.date) ||
          !getSubject(record) ||
          record.marks === "" ||
          record.marks === undefined ||
          record.total === "" ||
          record.total === undefined
        ) {
          throw new Error("Please complete all required exam fields.");
        }

        const marks = Number(record.marks);
        const total = Number(record.total);

        if (
          !Number.isFinite(marks) ||
          !Number.isFinite(total) ||
          total <= 0 ||
          marks < 0 ||
          marks > total
        ) {
          throw new Error("Marks must be between 0 and the total marks.");
        }
      }

      // Prevent duplicate subjects inside the same form
      const submittedKeys = records.map((record) =>
        JSON.stringify([
          getStudentId(record),
          getRecordClass(record),
          getExamName(record),
          getDate(record.date),
          getSubject(record),
        ]),
      );

      if (new Set(submittedKeys).size !== submittedKeys.length) {
        throw new Error("The same subject has been added more than once.");
      }

      const existingRecords = Array.isArray(selectedExam)
        ? selectedExam
        : selectedExam
          ? [selectedExam]
          : [];

      const existingIds = existingRecords
        .map((exam) => String(exam.id || exam._id || ""))
        .filter(Boolean);

      // IDs to preserve during edit
      const preservedIds = new Set();

      // --------------------------------
      // EDIT MODE
      // --------------------------------

      if (existingRecords.length > 0) {
        for (const record of records) {
          const recordId = record.id || record._id;

          // Existing subject: update it
          if (recordId) {
            if (!actions.updateExam) {
              throw new Error("Update exam action is missing.");
            }

            await actions.updateExam({
              ...record,
              id: recordId,
            });

            preservedIds.add(String(recordId));
            continue;
          }

          // New subject: check whether it already exists
          const duplicate = exams.find((exam) =>
            isSameExamRecord(exam, record),
          );

          if (duplicate) {
            const duplicateId = duplicate.id || duplicate._id;

            if (!duplicateId || !actions.updateExam) {
              throw new Error("Cannot update the existing exam record.");
            }

            await actions.updateExam({
              ...duplicate,
              ...record,
              id: duplicateId,
            });

            preservedIds.add(String(duplicateId));
          } else {
            if (!actions.addExam) {
              throw new Error("Add exam action is missing.");
            }

            await actions.addExam(record);
          }
        }

        // Delete only the old subjects removed from the form
        const removedIds = existingIds.filter((id) => !preservedIds.has(id));

        for (const id of removedIds) {
          if (!actions.deleteExam) {
            throw new Error("Delete exam action is missing.");
          }

          await actions.deleteExam(id);
        }

        return;
      }

      // --------------------------------
      // ADD MODE
      // --------------------------------

      for (const record of records) {
        const duplicate = exams.find((exam) => isSameExamRecord(exam, record));

        if (duplicate) {
          const duplicateId = duplicate.id || duplicate._id;

          if (!duplicateId || !actions.updateExam) {
            throw new Error("Cannot update the existing exam record.");
          }

          // Same student + class + exam + date + subject:
          // Update existing marks
          await actions.updateExam({
            ...duplicate,
            ...record,
            id: duplicateId,
          });
        } else {
          if (!actions.addExam) {
            throw new Error("Add exam action is missing.");
          }

          // No matching record: create a new subject result
          await actions.addExam(record);
        }
      }
    } catch (error) {
      console.error("Exam save error:", error);
      throw error;
    }
  };

  // --------------------------------
  // Delete Exam
  // --------------------------------

  const handleDelete = async (ids) => {
    try {
      await Promise.all(ids.map((id) => actions.deleteExam(id)));
    } catch (error) {
      console.error("Failed to delete exam results:", error);
      alert("Failed to delete exam results.");
    }
  };

  // --------------------------------
  // Reset Filters
  // --------------------------------

  const resetFilters = () => {
    setClassFilter("All");
    setSubjectFilter("All");
    setExamFilter("All");
    setSortBy("latest");
    setSearch("");
  };

  // --------------------------------
  // UI
  // --------------------------------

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
          exams={exams}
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
