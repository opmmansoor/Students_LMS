
export default function SubjectMarkFields({
  subjects,
  setSubjects,
  inputClass,
}) {
  const handleChange = (index, field, value) => {
    setSubjects((prev) =>
      prev.map((item, i) =>
        i === index
          ? { ...item, [field]: value }
          : item
      )
    );
  };

  const addSubject = () => {
    setSubjects((prev) => [
      ...prev,
      {
        subject: "",
        marks: "",
        total: 100,
      },
    ]);
  };

  const removeSubject = (index) => {
    setSubjects((prev) =>
      prev.filter((_, i) => i !== index)
    );
  };

  return (
    <div className="space-y-4 sm:col-span-2 lg:col-span-3">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-slate-800">
          Subject Marks
        </h3>

        <button
          type="button"
          onClick={addSubject}
          className="rounded-lg bg-emerald-50 px-4 py-2 text-sm font-semibold text-emerald-700"
        >
          + Add Subject
        </button>
      </div>

      {subjects.map((item, index) => (
        <div
          key={index}
          className="grid grid-cols-1 gap-3 rounded-xl border border-slate-200 p-4 sm:grid-cols-3"
        >
          <div>
            <label className="form-label">
              Subject {index + 1} *
            </label>

            <input
              required
              name="subject"
              value={item.subject}
              onChange={(e) =>
                handleChange(
                  index,
                  "subject",
                  e.target.value
                )
              }
              placeholder="Mathematics"
              className={inputClass}
            />
          </div>

          <div>
            <label className="form-label">
              Marks Obtained *
            </label>

            <input
              required
              type="number"
              min="0"
              step="0.5"
              value={item.marks}
              onChange={(e) =>
                handleChange(
                  index,
                  "marks",
                  e.target.value
                )
              }
              placeholder="85"
              className={inputClass}
            />
          </div>

          <div>
            <label className="form-label">
              Total Marks *
            </label>

            <div className="flex gap-2">
              <input
                required
                type="number"
                min="0.5"
                step="0.5"
                value={item.total}
                onChange={(e) =>
                  handleChange(
                    index,
                    "total",
                    e.target.value
                  )
                }
                className={inputClass}
              />

              {subjects.length > 1 && (
                <button
                  type="button"
                  onClick={() => removeSubject(index)}
                  className="rounded-lg bg-red-50 px-3 text-red-600"
                  aria-label={`Remove subject ${index + 1}`}
                >
                  ✕
                </button>
              )}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
