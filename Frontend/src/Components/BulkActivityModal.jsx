
import { useMemo, useState } from "react";
import { X, Users } from "lucide-react";

const categories = [
  "Class participation",
  "Discipline",
  "Respect and attitude",
  "Homework completion",
  "punctuality",
  "Leadership",
  "Qiraath",
  "Helping others",
  "Swalath",
  "Niskaram",
  "Assignment",
  "Hifz",
  "Other",
];

const today = () => {
  const date = new Date();
  const offset = date.getTimezoneOffset();
  return new Date(date.getTime() - offset * 60000)
    .toISOString()
    .slice(0, 10);
};

export default function BulkActivityModal({
  students = [],
  onSave,
  onClose,
}) {
  const [date, setDate] = useState(today());
  const [className, setClassName] = useState("");
  const [category, setCategory] = useState("Qiraath");
  const [teacher, setTeacher] = useState("");
  const [selected, setSelected] = useState({});
  const [saving, setSaving] = useState(false);

  const classes = useMemo(
    () => [
      ...new Set(
        students
          .map((student) => student.className)
          .filter(Boolean)
      ),
    ].sort(),
    [students]
  );

  const classStudents = useMemo(
    () =>
      students.filter(
        (student) =>
          String(student.className) === String(className)
      ),
    [students, className]
  );

  const selectedCount = classStudents.filter(
    (student) => selected[String(student.id)]?.checked
  ).length;

  const toggleStudent = (studentId) => {
    const id = String(studentId);

    setSelected((prev) => ({
      ...prev,
      [id]: {
        checked: !prev[id]?.checked,
        points: prev[id]?.points ?? 2,
      },
    }));
  };

  const updatePoints = (studentId, value) => {
    const id = String(studentId);

    setSelected((prev) => ({
      ...prev,
      [id]: {
        checked: prev[id]?.checked ?? false,
        points: value,
      },
    }));
  };

  const selectAll = (checked) => {
    setSelected((prev) => {
      const updated = { ...prev };

      classStudents.forEach((student) => {
        const id = String(student.id);

        updated[id] = {
          checked,
          points: prev[id]?.points ?? 2,
        };
      });

      return updated;
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const records = classStudents
      .filter((student) => selected[String(student.id)]?.checked)
      .map((student) => ({
        studentId: student.id,
        date,
        category,
        description: `${category} activity`,
        points: Number(selected[String(student.id)].points),
        completed: true,
        teacher: teacher.trim(),
        note: "",
      }));

    if (!records.length) {
      alert("Please select at least one student.");
      return;
    }

    if (records.some((record) => !Number.isFinite(record.points))) {
      alert("Please enter valid marks for all selected students.");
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
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-3 sm:p-6"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget && !saving) onClose();
      }}
    >
      <div className="flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl bg-white shadow-xl">
        <div className="flex items-center justify-between border-b p-5">
          <div>
            <h2 className="text-xl font-bold text-slate-800">
              Bulk Daily Activity
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Record one activity for multiple students.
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

        <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col">
          <div className="grid gap-4 border-b p-5 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label className="mb-1 block text-sm font-semibold">
                Activity Date
              </label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
                className={inputClass}
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-semibold">
                Class
              </label>
              <select
                value={className}
                onChange={(e) => {
                  setClassName(e.target.value);
                  setSelected({});
                }}
                required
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
                Activity Type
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

            <div className="sm:col-span-2 lg:col-span-3">
              <label className="mb-1 block text-sm font-semibold">
                Teacher Name
              </label>
              <input
                value={teacher}
                onChange={(e) => setTeacher(e.target.value)}
                placeholder="Enter teacher name"
                className={inputClass}
              />
            </div>
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto p-5">
            {!className ? (
              <p className="rounded-lg bg-amber-50 p-5 text-center text-sm text-amber-700">
                Select a class to display its students.
              </p>
            ) : classStudents.length === 0 ? (
              <p className="rounded-lg bg-slate-50 p-5 text-center text-sm text-slate-500">
                No students found in this class.
              </p>
            ) : (
              <>
                <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2 font-semibold text-slate-700">
                    <Users size={18} />
                    Students ({classStudents.length})
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="text-sm text-emerald-700">
                      Selected: {selectedCount}
                    </span>
                    <button
                      type="button"
                      onClick={() => selectAll(true)}
                      className="text-sm font-semibold text-blue-700"
                    >
                      Select all
                    </button>
                    <button
                      type="button"
                      onClick={() => selectAll(false)}
                      className="text-sm font-semibold text-red-600"
                    >
                      Clear
                    </button>
                  </div>
                </div>

                <div className="overflow-x-auto rounded-xl border">
                  <table className="w-full min-w-[500px] text-left text-sm">
                    <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                      <tr>
                        <th className="p-3">Select</th>
                        <th className="p-3">Student</th>
                        <th className="p-3">Marks / Points</th>
                      </tr>
                    </thead>

                    <tbody className="divide-y">
                      {classStudents.map((student, index) => {
                        const id = String(student.id);
                        const isChecked = Boolean(selected[id]?.checked);

                        return (
                          <tr
                            key={student.id}
                            className={isChecked ? "bg-emerald-50/50" : ""}
                          >
                            <td className="p-3">
                              <input
                                type="checkbox"
                                checked={isChecked}
                                onChange={() => toggleStudent(id)}
                                className="h-4 w-4 accent-emerald-700"
                                aria-label={`Select ${student.name}`}
                              />
                            </td>

                            <td className="p-3 font-medium text-slate-700">
                              {index + 1}. {student.name}
                            </td>

                            <td className="p-3">
                              <input
                                type="number"
                                min="0"
                                step="any"
                                value={selected[id]?.points ?? 2}
                                onChange={(e) =>
                                  updatePoints(id, e.target.value)
                                }
                                disabled={!isChecked}
                                className="w-24 rounded-lg border px-3 py-2 disabled:bg-slate-100 disabled:text-slate-400"
                              />
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t bg-slate-50 p-5">
            <p className="text-sm text-slate-500">
              {selectedCount} student(s) selected
            </p>

            <div className="flex gap-3">
              <button
                type="button"
                onClick={onClose}
                disabled={saving}
                className="rounded-lg bg-white px-5 py-2.5 text-sm font-semibold text-slate-600 ring-1 ring-slate-200"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={saving || selectedCount === 0}
                className="rounded-lg bg-[#176B55] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#105541] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {saving ? "Saving..." : `Submit All (${selectedCount})`}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
