
import { useMemo, useState } from "react";
import { X, Save } from "lucide-react";

const categories = [
  "Qirath",
  "Niskaram",
  "Swalath",
  "Class participation",
  "Discipline",
  "Respect and attitude",
  "Homework completion",
  "Attendance / punctuality",
  "Leadership",
  "Helping others",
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

  const classes = useMemo(
    () =>
      [...new Set(students.map((s) => s.className || s.class).filter(Boolean))]
        .sort(),
    [students],
  );

  const classStudents = useMemo(
    () =>
      students.filter(
        (student) =>
          String(student.className || student.class) === String(className),
      ),
    [students, className],
  );

  const updateStudent = (studentId, changes) => {
    setStudentMarks((prev) => ({
      ...prev,
      [studentId]: {
        checked: false,
        points: 0,
        ...prev[studentId],
        ...changes,
      },
    }));
  };

  const selectedCount = classStudents.filter(
    (student) => studentMarks[student.id]?.checked,
  ).length;

  const handleSubmit = async (e) => {
    e.preventDefault();

    const records = classStudents
      .filter((student) => studentMarks[student.id]?.checked)
      .map((student) => ({
        studentId: student.id,
        date,
        category,
        description: description.trim() || category,
        points: Number(studentMarks[student.id]?.points || 0),
        completed: true,
        teacher: teacher.trim(),
        note: "",
      }));

    if (!className) {
      alert("Please select a class.");
      return;
    }

    if (records.length === 0) {
      alert("Please select at least one student.");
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

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-3"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-2xl bg-white shadow-xl">
        <div className="sticky top-0 z-10 flex items-center justify-between border-b bg-white p-5">
          <div>
            <h2 className="text-xl font-bold text-slate-800">
              Class Activity Register
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Record one activity for multiple students.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
            aria-label="Close modal"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 p-5">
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
                className="w-full rounded-lg border px-3 py-2.5 text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-semibold">
                Class *
              </label>
              <select
                required
                value={className}
                onChange={(e) => {
                  setClassName(e.target.value);
                  setStudentMarks({});
                }}
                className="w-full rounded-lg border px-3 py-2.5 text-sm"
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
                className="w-full rounded-lg border px-3 py-2.5 text-sm"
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
                name="teacher"
                value={teacher}
                onChange={(e) => setTeacher(e.target.value)}
                placeholder="Teacher name"
                className="w-full rounded-lg border px-3 py-2.5 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-sm font-semibold">
              Description (optional)
            </label>
            <input
              name="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Example: Monthly Qiraath assessment"
              className="w-full rounded-lg border px-3 py-2.5 text-sm"
            />
          </div>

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
              <div className="flex items-center justify-between bg-slate-50 p-3">
                <h3 className="font-bold text-slate-700">
                  Students — {className}
                </h3>
                <span className="text-sm font-semibold text-emerald-700">
                  {selectedCount} / {classStudents.length} selected
                </span>
              </div>

              <table className="w-full min-w-[500px] text-left text-sm">
                <thead className="bg-slate-100 text-xs uppercase text-slate-600">
                  <tr>
                    <th className="p-3">Select</th>
                    <th className="p-3">Student</th>
                    <th className="p-3">Mark / Points</th>
                  </tr>
                </thead>

                <tbody className="divide-y">
                  {classStudents.map((student) => {
                    const selected =
                      Boolean(studentMarks[student.id]?.checked);

                    return (
                      <tr key={student.id} className="hover:bg-slate-50">
                        <td className="p-3">
                          <input
                            type="checkbox"
                            checked={selected}
                            onChange={(e) =>
                              updateStudent(student.id, {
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
                          <input
                            type="number"
                            min="0"
                            step="any"
                            disabled={!selected}
                            value={studentMarks[student.id]?.points ?? 0}
                            onChange={(e) =>
                              updateStudent(student.id, {
                                points: e.target.value,
                              })
                            }
                            className="w-28 rounded-lg border px-3 py-2 disabled:bg-slate-100 disabled:text-slate-400"
                          />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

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
              {saving ? "Saving..." : `Save Activity (${selectedCount})`}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
