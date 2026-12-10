
import { useMemo, useState } from "react";
import { Plus, Search, Users } from "lucide-react";

import ActivityForm from "./Activities/ActivityForm";
import ActivityTable from "./Activities/ActivityTable";
import BatchActivityModal from "./Activities/BatchActivityModal";
import MonthlyActivityRegister from "./Activities/MonthlyActivityRegister";

export default function Activities({
  data,
  actions,
  getPoints,
  today,
  currentMonth,
}) {
  const [showForm, setShowForm] = useState(false);
  const [showBatchModal, setShowBatchModal] = useState(false);
  const [selectedActivity, setSelectedActivity] = useState(null);

  const [search, setSearch] = useState("");
  const [dateFilter, setDateFilter] = useState("");
  const [monthFilter, setMonthFilter] = useState("");
  const [classFilter, setClassFilter] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [sortBy, setSortBy] = useState("newest");

  const selectedMonth = monthFilter || currentMonth;

  // GET AVAILABLE CLASSES
  const classes = useMemo(
    () =>
      [
        ...new Set(
          data.students
            .map((student) => student.className || student.class)
            .filter(Boolean)
        ),
      ].sort(),
    [data.students]
  );

  // GET AVAILABLE CATEGORIES
  const categories = useMemo(
    () =>
      [
        ...new Set(
          data.activities
            .map((activity) => activity.category)
            .filter(Boolean)
        ),
      ].sort(),
    [data.activities]
  );

  // ACTIVITY HISTORY SEARCH, FILTER AND SORT
  const filtered = useMemo(() => {
    const result = data.activities.filter((activity) => {
      const student = data.students.find(
        (item) => String(item.id) === String(activity.studentId)
      );

      const studentClass =
        student?.className || student?.class || "";

      const term =
        `${student?.name || ""} ${activity.category || ""} ${activity.description || ""} ${activity.teacher || ""}`.toLowerCase();

      return (
        term.includes(search.toLowerCase()) &&
        (!classFilter || studentClass === classFilter) &&
        (!categoryFilter || activity.category === categoryFilter) &&
        (!dateFilter ||
          String(activity.date).slice(0, 10) === dateFilter) &&
        (!monthFilter ||
          String(activity.date).slice(0, 7) === monthFilter)
      );
    });

    return result.sort((a, b) => {
      switch (sortBy) {
        case "oldest":
          return String(a.date).localeCompare(String(b.date));

        case "highest":
          return Number(b.points || 0) - Number(a.points || 0);

        case "lowest":
          return Number(a.points || 0) - Number(b.points || 0);

        case "student": {
          const studentA = data.students.find(
            (s) => String(s.id) === String(a.studentId)
          );

          const studentB = data.students.find(
            (s) => String(s.id) === String(b.studentId)
          );

          return (studentA?.name || "").localeCompare(
            studentB?.name || ""
          );
        }

        case "newest":
        default:
          return String(b.date).localeCompare(String(a.date));
      }
    });
  }, [
    data.activities,
    data.students,
    search,
    classFilter,
    categoryFilter,
    dateFilter,
    monthFilter,
    sortBy,
  ]);

  // SAVE OR UPDATE NORMAL SINGLE ACTIVITY
  const save = async (activity) => {
    if (selectedActivity) {
      await actions.updateActivity({
        ...activity,
        id: selectedActivity.id || selectedActivity._id,
      });
    } else {
      await actions.addActivity(activity);
    }
  };

  // SAVE OR UPDATE CLASS-WISE ACTIVITIES
  const saveBatch = async (records) => {
    if (!Array.isArray(records) || records.length === 0) {
      throw new Error("No activity records submitted.");
    }

    const operations = records.map(async (record) => {
      // Find an existing record for the same student,
      // date and activity category.
      const existingActivity = data.activities.find(
        (activity) =>
          String(activity.studentId) === String(record.studentId) &&
          String(activity.date).slice(0, 10) ===
            String(record.date).slice(0, 10) &&
          String(activity.category).toLowerCase() ===
            String(record.category).toLowerCase()
      );

      if (existingActivity) {
        // UPDATE EXISTING RECORD
        const id = existingActivity.id || existingActivity._id;

        if (!id) {
          throw new Error("Existing activity ID is missing.");
        }

        return actions.updateActivity({
          ...existingActivity,
          ...record,
          id,
        });
      }

      // CREATE A NEW RECORD
      return actions.addActivity(record);
    });

    await Promise.all(operations);
  };

  // CLOSE NORMAL ACTIVITY FORM
  const closeForm = () => {
    setShowForm(false);
    setSelectedActivity(null);
  };

  // DELETE ACTIVITY
  const remove = async (id) => {
    if (window.confirm("Delete this activity?")) {
      try {
        await actions.deleteActivity(id);
      } catch (error) {
        alert(error.message || "Unable to delete activity.");
      }
    }
  };

  // CLEAR FILTERS
  const resetFilters = () => {
    setSearch("");
    setClassFilter("");
    setCategoryFilter("");
    setDateFilter("");
    setMonthFilter("");
    setSortBy("newest");
  };

  const inputClass =
    "rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-emerald-600";

  return (
    <div>
      {/* PAGE HEADER */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">
            Daily Activity Register
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Monitor student behaviour and daily performance.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => {
              setSelectedActivity(null);
              setShowForm(true);
            }}
            className="flex items-center gap-2 rounded-lg bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-800"
          >
            <Plus size={17} />
            Add Activity
          </button>

          <button
            onClick={() => setShowBatchModal(true)}
            className="flex items-center gap-2 rounded-lg bg-[#176B55] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#125642]"
          >
            <Users size={17} />
            Add Class Activity
          </button>
        </div>
      </div>

      {/* NORMAL ACTIVITY FORM */}
      {showForm && (
        <ActivityForm
          students={data.students}
          selectedActivity={selectedActivity}
          onSave={save}
          onClose={closeForm}
        />
      )}

      {/* BATCH ACTIVITY MODAL */}
      {showBatchModal && (
        <BatchActivityModal
          students={data.students}
          activities={data.activities}
          onSave={saveBatch}
          onClose={() => setShowBatchModal(false)}
        />
      )}

      {/* POINTS SUMMARY */}
      <div className="mb-6 grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl border bg-white p-5">
          <p className="text-sm text-slate-500">
            Daily Activity Points
          </p>

          <h2 className="mt-2 text-3xl font-bold text-[#176B55]">
            {getPoints("", dateFilter || today)}
          </h2>
        </div>

        <div className="rounded-xl border bg-white p-5">
          <p className="text-sm text-slate-500">
            Monthly Activity Points
          </p>

          <h2 className="mt-2 text-3xl font-bold text-emerald-700">
            {getPoints("", selectedMonth)}
          </h2>
        </div>
      </div>

      {/* MONTHLY ACTIVITY REGISTER */}
      <MonthlyActivityRegister
        activities={data.activities}
        students={data.students}
        month={selectedMonth}
      />

      {/* ACTIVITY HISTORY */}
      <section className="rounded-xl border bg-white p-5">
        <div className="mb-5">
          <h2 className="text-lg font-bold text-slate-800">
            Activity History
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Search, filter and sort activity records.
          </p>
        </div>

        {/* SEARCH AND FILTERS */}
        <div className="mb-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <div className="flex items-center gap-2 rounded-lg border px-3">
            <Search size={17} className="text-slate-400" />

            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search student or activity..."
              className="w-full py-2.5 text-sm outline-none"
            />
          </div>

          <select
            value={classFilter}
            onChange={(e) => setClassFilter(e.target.value)}
            className={inputClass}
          >
            <option value="">All Classes</option>

            {classes.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className={inputClass}
          >
            <option value="">All Categories</option>

            {categories.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>

          <input
            type="date"
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            className={inputClass}
          />

          <input
            type="month"
            value={monthFilter}
            onChange={(e) => setMonthFilter(e.target.value)}
            className={inputClass}
          />

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className={inputClass}
          >
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
            <option value="highest">Highest Marks First</option>
            <option value="lowest">Lowest Marks First</option>
            <option value="student">Student Name A-Z</option>
          </select>

          <button
            type="button"
            onClick={resetFilters}
            className="rounded-lg bg-slate-100 px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-200 sm:col-span-2 lg:col-span-3"
          >
            Clear All Filters
          </button>
        </div>

        <div className="mb-3 text-xs text-slate-500">
          Showing {filtered.length} of {data.activities.length} activity records
        </div>

        <ActivityTable
          activities={filtered}
          students={data.students}
          onToggleComplete={(activity) =>
            actions.updateActivity({
              ...activity,
              completed: !activity.completed,
            })
          }
          onEdit={(activity) => {
            setSelectedActivity(activity);
            setShowForm(true);
          }}
          onDelete={remove}
        />
      </section>
    </div>
  );
}
