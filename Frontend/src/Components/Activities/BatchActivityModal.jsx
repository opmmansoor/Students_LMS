import { useEffect, useMemo, useState } from "react";
import { X, Save } from "lucide-react";

const categories = [
  "Qirath",
  "Niskaram",
  "Swalath",
  "Class participation",
  "Discipline",
  "Respect and attitude",
  "Homework completion",
  "punctuality",
  "Leadership",
  "Helping others",
  "Assignment",
  "Hifz",
  "Other",
];

const todayString = () => {
  const date = new Date();

  return new Date(date.getTime() - date.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 10);
};

export default function BatchActivityModal({
  students = [],
  activities = [],
  onSave,
  onClose,
}) {
  const [date, setDate] = useState(todayString());
  const [className, setClassName] = useState("");
  const [category, setCategory] = useState("Qirath");
  const [teacher, setTeacher] = useState("");
  const [description, setDescription] = useState("");
  const [studentMarks, setStudentMarks] = useState({});
  const [saving, setSaving] = useState(false);

  // AVAILABLE CLASSES
  const classes = useMemo(
    () =>
      [
        ...new Set(
          students
            .map((student) => student.className || student.class)
            .filter(Boolean),
        ),
      ].sort(),
    [students],
  );

  // STUDENTS IN SELECTED CLASS — SORT BY STUDENT ID
const classStudents = useMemo(
  () =>
    students
      .filter(
        (student) =>
          String(student.className || student.class) === String(className),
      )
      .sort((a, b) =>
        String(a.code || a.admissionNumber || a.id || "").localeCompare(
          String(b.code || b.admissionNumber || b.id || ""),
          undefined,
          { numeric: true, sensitivity: "base" },
        ),
      ),
  [students, className],
);

  // LOAD EXISTING RECORDS FOR DATE + CLASS + CATEGORY
  useEffect(() => {
    if (!date || !className || !category) {
      setStudentMarks({});
      return;
    }

    const updatedMarks = {};

    classStudents.forEach((student) => {
      const existingActivity = activities.find(
        (activity) =>
          String(activity.studentId) === String(student.id) &&
          String(activity.date).slice(0, 10) === date &&
          String(activity.category).toLowerCase() === category.toLowerCase(),
      );

      if (existingActivity) {
        updatedMarks[String(student.id)] = {
          checked: true,
          points: existingActivity.points ?? 0,
        };
      }
    });

    setStudentMarks(updatedMarks);
  }, [date, className, category, classStudents, activities]);

  // UPDATE ONE STUDENT
  const updateStudent = (studentId, changes) => {
    const id = String(studentId);

    setStudentMarks((prev) => ({
      ...prev,
      [id]: {
        checked: false,
        points: 0,
        ...prev[id],
        ...changes,
      },
    }));
  };

  // SELECTED STUDENT COUNT
  const selectedCount = classStudents.filter(
    (student) => studentMarks[String(student.id)]?.checked,
  ).length;

  // SELECT ALL STUDENTS
  const selectAll = () => {
    setStudentMarks((prev) => {
      const updated = { ...prev };

      classStudents.forEach((student) => {
        const id = String(student.id);

        updated[id] = {
          checked: true,
          points: prev[id]?.points ?? 0,
        };
      });

      return updated;
    });
  };

  // CLEAR SELECTION
  const clearSelection = () => {
    setStudentMarks((prev) => {
      const updated = { ...prev };

      classStudents.forEach((student) => {
        const id = String(student.id);

        updated[id] = {
          ...prev[id],
          checked: false,
        };
      });

      return updated;
    });
  };

  // SUBMIT ACTIVITIES
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!date) {
      alert("Please select a date.");
      return;
    }

    if (!className) {
      alert("Please select a class.");
      return;
    }

    const records = classStudents
      .filter((student) => studentMarks[String(student.id)]?.checked)
      .map((student) => ({
        studentId: student.id,
        date,
        category,
        description: description.trim() || category,
        points: Number(studentMarks[String(student.id)]?.points ?? 0),
        completed: true,
        teacher: teacher.trim(),
        note: "",
      }));

    if (records.length === 0) {
      alert("Please select at least one student.");
      return;
    }

    const invalidMarks = records.some(
      (record) => !Number.isFinite(record.points),
    );

    if (invalidMarks) {
      alert("Please enter valid marks.");
      return;
    }

    try {
      setSaving(true);
      await onSave(records);
      onClose();
    } catch (error) {
      alert(error.message || "Unable to save activities.");
    } finally {
      setSaving(false);
    }
  };

  const inputClass =
    "w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-emerald-600";

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-3"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget && !saving) {
          onClose();
        }
      }}
    >
      <div className="max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-2xl bg-white shadow-xl">
        {/* HEADER */}
        <div className="sticky top-0 z-10 flex items-center justify-between border-b bg-white p-5">
          <div>
            <h2 className="text-xl font-bold text-slate-800">
              Class Activity Register
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Add a new activity or update previously saved marks.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
            aria-label="Close modal"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 p-5">
          {/* ACTIVITY DETAILS */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label className="mb-1 block text-sm font-semibold">
                Activity Date *
              </label>

              <input
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className={inputClass}
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-semibold">
                Class *
              </label>

              <select
                required
                value={className}
                onChange={(e) => setClassName(e.target.value)}
                className={inputClass}
              >
                <option value="">Select Class</option>

                {classes.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-sm font-semibold">
                Activity Category *
              </label>

              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className={inputClass}
              >
                {categories.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-sm font-semibold">
                Teacher
              </label>

              <input
                value={teacher}
                onChange={(e) => setTeacher(e.target.value)}
                placeholder="Teacher name"
                className={inputClass}
              />
            </div>
          </div>

          {/* DESCRIPTION */}
          <div>
            <label className="mb-1 block text-sm font-semibold">
              Description (optional)
            </label>

            <input
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Example: Monthly Qiraath assessment"
              className={inputClass}
            />
          </div>

          {/* STUDENT LIST */}
          {!className ? (
            <div className="rounded-lg bg-amber-50 p-5 text-center text-sm text-amber-700">
              Select a class to display its students.
            </div>
          ) : classStudents.length === 0 ? (
            <div className="rounded-lg bg-amber-50 p-5 text-center text-sm text-amber-700">
              No students found in this class.
            </div>
          ) : (
            <div className="overflow-x-auto rounded-xl border">
              <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-50 p-3">
                <div>
                  <h3 className="font-bold text-slate-700">
                    Students — {className}
                  </h3>

                  <p className="mt-1 text-xs text-slate-500">
                    Previously saved students are automatically selected.
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <span className="text-sm font-semibold text-emerald-700">
                    {selectedCount} / {classStudents.length}
                  </span>

                  <button
                    type="button"
                    onClick={selectAll}
                    className="text-sm font-semibold text-blue-700"
                  >
                    Select all
                  </button>

                  <button
                    type="button"
                    onClick={clearSelection}
                    className="text-sm font-semibold text-red-600"
                  >
                    Clear
                  </button>
                </div>
              </div>

              <table className="w-full min-w-[500px] text-left text-sm">
                <thead className="bg-slate-100 text-xs uppercase text-slate-600">
                  <tr>
                    <th className="p-3">Select</th>
                    <th className="p-3">Student</th>
                    <th className="p-3">Mark / Points</th>
                    <th className="p-3">Status</th>
                  </tr>
                </thead>

                <tbody className="divide-y">
                  {classStudents.map((student) => {
                    const id = String(student.id);
                    const selected = Boolean(studentMarks[id]?.checked);

                    const existingActivity = activities.find(
                      (activity) =>
                        String(activity.studentId) === id &&
                        String(activity.date).slice(0, 10) === date &&
                        String(activity.category).toLowerCase() ===
                          category.toLowerCase(),
                    );

                    return (
                      <tr
                        key={id}
                        className={
                          selected ? "bg-emerald-50/50" : "hover:bg-slate-50"
                        }
                      >
                        <td className="p-3">
                          <input
                            type="checkbox"
                            checked={selected}
                            onChange={(e) =>
                              updateStudent(id, {
                                checked: e.target.checked,
                              })
                            }
                            className="h-4 w-4 accent-emerald-700"
                            aria-label={`Select ${student.name}`}
                          />
                        </td>

                        <td className="p-3 font-medium text-slate-800">
                          {student.name}
                        </td>

                        <td className="p-3">
                          <div>
                            <input
                              type="number"
                              step="1"
                              disabled={!selected}
                              value={studentMarks[id]?.points ?? 0}
                              onChange={(e) =>
                                updateStudent(id, {
                                  points: e.target.value,
                                })
                              }
                              placeholder="Enter points"
                              className={`w-28 rounded-lg border px-3 py-2 outline-none focus:ring-2 focus:ring-emerald-100 disabled:bg-slate-100 disabled:text-slate-400 ${
                                Number(studentMarks[id]?.points) < 0
                                  ? "border-red-300 text-red-600 focus:border-red-500"
                                  : "border-slate-200 text-emerald-700 focus:border-emerald-600"
                              }`}
                            />

                            <p
                              className={`mt-1 text-[10px] ${
                                Number(studentMarks[id]?.points) < 0
                                  ? "text-red-500"
                                  : "text-slate-400"
                              }`}
                            >
                              {Number(studentMarks[id]?.points) < 0
                                ? "Points will be deducted"
                                : "Points will be added"}
                            </p>
                          </div>
                        </td>

                        <td className="p-3">
                          {existingActivity ? (
                            <span className="rounded-full bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700">
                              Existing
                            </span>
                          ) : (
                            <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
                              New
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {/* FOOTER */}
          <div className="flex flex-wrap justify-end gap-3 border-t pt-4">
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="rounded-lg bg-slate-100 px-5 py-2.5 text-sm font-semibold text-slate-600"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={saving || !className || selectedCount === 0}
              className="flex items-center gap-2 rounded-lg bg-[#176B55] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#125642] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Save size={16} />
              {saving ? "Saving..." : `Save / Update (${selectedCount})`}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
