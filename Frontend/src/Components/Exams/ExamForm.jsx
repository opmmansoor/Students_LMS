
import { useEffect, useState } from "react";
import { X } from "lucide-react";
import SubjectMarkFields from "./SubjectMarkFields";

const getToday = () => {
  const date = new Date();
  const offset = date.getTimezoneOffset();

  return new Date(date.getTime() - offset * 60000)
    .toISOString()
    .slice(0, 10);
};

const initialForm = () => ({
  studentId: "",
  examName: "Monthly Test-1",
  date: getToday(),
  remark: "",
});

const initialSubjects = () => [
  {
    subject: "",
    marks: "",
    total: 100,
  },
];

export default function ExamForm({
  students = [],
  selectedExam = null,
  onSave,
  onClose,
}) {
  const [form, setForm] = useState(initialForm);
  const [subjects, setSubjects] = useState(initialSubjects);
  const [saving, setSaving] = useState(false);

  // Convert selectedExam to an array.
  // Edit mode receives all submitted subject records.
  const selectedRecords = Array.isArray(selectedExam)
    ? selectedExam
    : selectedExam
      ? [selectedExam]
      : [];

  useEffect(() => {
    if (selectedRecords.length > 0) {
      const firstExam = selectedRecords[0];

      const studentId =
        typeof firstExam.studentId === "object"
          ? firstExam.studentId?._id ||
            firstExam.studentId?.id ||
            ""
          : firstExam.studentId || "";

      setForm({
        studentId: String(studentId),
        examName:
          firstExam.examName ||
          firstExam.exam ||
          "Monthly Test-1",
        date: firstExam.date
          ? String(firstExam.date).slice(0, 10)
          : getToday(),
        remark: firstExam.remark || "",
      });

      // Load every previously submitted subject
      setSubjects(
        selectedRecords.map((exam) => ({
          id: exam.id || exam._id,
          subject: exam.subject || "",
          marks: exam.marks ?? "",
          total: exam.total ?? 100,
        }))
      );
    } else {
      setForm(initialForm());
      setSubjects(initialSubjects());
    }
  }, [selectedExam]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.studentId || !form.examName.trim()) {
      alert("Please select a student and exam type.");
      return;
    }

    if (!form.date) {
      alert("Please select the exam date.");
      return;
    }

    if (subjects.length === 0) {
      alert("Please add at least one subject.");
      return;
    }

    const subjectNames = subjects.map((item) =>
      item.subject.trim().toLowerCase()
    );

    if (
      subjects.some((item) => !item.subject.trim()) ||
      new Set(subjectNames).size !== subjectNames.length
    ) {
      alert("Enter unique names for all subjects.");
      return;
    }

    const invalidMarks = subjects.some((item) => {
      const marks = Number(item.marks);
      const total = Number(item.total);

      return (
        item.marks === "" ||
        item.total === "" ||
        !Number.isFinite(marks) ||
        !Number.isFinite(total) ||
        total <= 0 ||
        marks < 0 ||
        marks > total
      );
    });

    if (invalidMarks) {
      alert("Please enter valid marks for all subjects.");
      return;
    }

    // Each subject is stored as an individual exam record.
    // Existing records keep their IDs.
    const examRecords = subjects.map((item) => ({
      ...(item.id ? { id: item.id } : {}),
      studentId: form.studentId,
      examName: form.examName.trim(),
      subject: item.subject.trim(),
      date: form.date,
      marks: Number(item.marks),
      total: Number(item.total),
      remark: form.remark,
    }));

    try {
      setSaving(true);

      // Parent handles update, add and removed subject records.
      await onSave(examRecords);

      onClose();
    } catch (error) {
      console.error("Exam form save error:", error);

      alert(
        error.response?.data?.message ||
          error.message ||
          "Unable to save examination results."
      );
    } finally {
      setSaving(false);
    }
  };

  const inputClass =
    "w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

  const isEditing = selectedRecords.length > 0;

  return (
    // Modal backdrop
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-3 sm:p-6"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget && !saving) {
          onClose();
        }
      }}
    >
      {/* Modal */}
      <section className="max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
        {/* Modal Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between border-b bg-white px-5 py-4">
          <div>
            <h2 className="text-lg font-bold text-slate-800">
              {isEditing
                ? "Edit Examination Results"
                : "Add Examination Results"}
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              {isEditing
                ? "Update the submitted subjects and marks."
                : "Enter student examination marks."}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 disabled:opacity-50"
            aria-label="Close modal"
          >
            <X size={20} />
          </button>
        </div>

        {students.length === 0 ? (
          <p className="m-5 rounded-lg bg-amber-50 p-4 text-sm text-amber-700">
            Add students before entering examination marks.
          </p>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5 p-5">
            {/* Student and Exam Details */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {/* Student */}
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Student *
                </label>

                <select
                  required
                  name="studentId"
                  value={form.studentId}
                  onChange={handleChange}
                  disabled={isEditing}
                  className={`${inputClass} disabled:bg-slate-100 disabled:text-slate-500`}
                >
                  <option value="">Select Student</option>

                  {students.map((student) => {
                    const id = student.id || student._id;

                    const name =
                      student.name ||
                      `${student.firstName || ""} ${
                        student.lastName || ""
                      }`.trim();

                    return (
                      <option key={id} value={id}>
                        {name || "Unnamed Student"}
                      </option>
                    );
                  })}
                </select>
              </div>

              {/* Exam Type */}
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Exam Type *
                </label>

                <input
                  required
                  list="exam-types"
                  name="examName"
                  value={form.examName}
                  onChange={handleChange}
                  className={inputClass}
                  placeholder="Enter exam type"
                />

                <datalist id="exam-types">
                  <option value="HALF-YEAR" />
                  <option value="ANNUAL EXAM" />
                  <option value="Monthly Test-1" />
                  <option value="Monthly Test-2" />
                  <option value="Monthly Test-3" />
                  <option value="QUARTERLY EXAM" />
                </datalist>
              </div>

              {/* Exam Date */}
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Exam Date *
                </label>

                <input
                  required
                  type="date"
                  name="date"
                  value={form.date}
                  onChange={handleChange}
                  className={inputClass}
                />
              </div>
            </div>

            {/* Submitted Subject Fields */}
            <div className="rounded-xl border border-slate-200 p-4">
              <div className="mb-4">
                <h3 className="font-semibold text-slate-800">
                  Subject Marks
                </h3>

                <p className="mt-1 text-xs text-slate-500">
                  {isEditing
                    ? "Previously submitted subjects are loaded below. You can edit, remove or add subjects."
                    : "Add the subjects and marks for this examination."}
                </p>
              </div>

              <SubjectMarkFields
                subjects={subjects}
                setSubjects={setSubjects}
                inputClass={inputClass}
              />
            </div>

            {/* Remarks */}
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Teacher Remarks
              </label>

              <input
                name="remark"
                value={form.remark}
                onChange={handleChange}
                placeholder="Optional feedback"
                className={inputClass}
              />
            </div>

            {/* Footer Buttons */}
            <div className="flex justify-end gap-3 border-t pt-4">
              <button
                type="button"
                onClick={onClose}
                disabled={saving}
                className="rounded-lg bg-slate-100 px-5 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-200 disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={saving}
                className="rounded-lg bg-[#176B55] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#125541] disabled:opacity-50"
              >
                {saving
                  ? "Saving..."
                  : isEditing
                    ? "Update Results"
                    : "Save Results"}
              </button>
            </div>
          </form>
        )}
      </section>
    </div>
  );
}
