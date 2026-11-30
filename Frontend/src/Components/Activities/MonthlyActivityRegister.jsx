
import { useMemo, useState } from "react";
import { Search, ArrowDownUp } from "lucide-react";

export default function MonthlyActivityRegister({
  activities = [],
  students = [],
  month,
}) {
  const [search, setSearch] = useState("");
  const [classFilter, setClassFilter] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [sortBy, setSortBy] = useState("total");
  const [sortOrder, setSortOrder] = useState("desc");

  const classes = useMemo(
    () =>
      [...new Set(
        students.map((s) => s.className || s.class).filter(Boolean),
      )].sort(),
    [students],
  );

  const { categories, rows } = useMemo(() => {
    const monthlyActivities = activities.filter(
      (activity) => String(activity.date).slice(0, 7) === month,
    );

    const categoryNames = [
      ...new Set(
        monthlyActivities.map((a) => a.category).filter(Boolean),
      ),
    ].sort();

    const studentRows = students.map((student) => {
      const studentActivities = monthlyActivities.filter(
        (activity) =>
          String(activity.studentId) === String(student.id),
      );

      const marks = {};

      categoryNames.forEach((category) => {
        marks[category] = studentActivities
          .filter((activity) => activity.category === category)
          .reduce(
            (sum, activity) => sum + (Number(activity.points) || 0),
            0,
          );
      });

      const total = Object.values(marks).reduce(
        (sum, mark) => sum + mark,
        0,
      );

      return {
        id: student.id,
        name: student.name,
        className: student.className || student.class || "",
        marks,
        total,
      };
    });

    return {
      categories: categoryNames,
      rows: studentRows,
    };
  }, [activities, students, month]);

  const visibleCategories = categoryFilter
    ? categories.filter((category) => category === categoryFilter)
    : categories;

  const filteredRows = useMemo(() => {
    const result = rows.filter((row) => {
      const matchesSearch = row.name
        .toLowerCase()
        .includes(search.toLowerCase());

      const matchesClass =
        !classFilter || row.className === classFilter;

      return matchesSearch && matchesClass;
    });

    return result.sort((a, b) => {
      let comparison = 0;

      if (sortBy === "name") {
        comparison = a.name.localeCompare(b.name);
      } else {
        const aValue =
          sortBy === "total" ? a.total : a.marks[sortBy] || 0;
        const bValue =
          sortBy === "total" ? b.total : b.marks[sortBy] || 0;

        comparison = aValue - bValue;
      }

      return sortOrder === "asc" ? comparison : -comparison;
    });
  }, [rows, search, classFilter, sortBy, sortOrder]);

  const inputClass =
    "rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-emerald-600";

  return (
    <section className="mb-6 overflow-hidden rounded-xl border bg-white">
      <div className="border-b p-5">
        <h2 className="text-lg font-bold text-slate-800">
          Monthly Student Activity Register
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Search, filter and compare student marks by category.
        </p>
      </div>

      {/* SEARCH AND FILTERS */}
      <div className="grid gap-3 border-b p-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="flex items-center gap-2 rounded-lg border px-3">
          <Search size={17} className="text-slate-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search student..."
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
          onChange={(e) => {
            setCategoryFilter(e.target.value);
            if (e.target.value) setSortBy(e.target.value);
            else setSortBy("total");
          }}
          className={inputClass}
        >
          <option value="">All Categories</option>
          {categories.map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </select>

        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          className={inputClass}
        >
          <option value="total">Sort by Total Marks</option>
          <option value="name">Sort by Student Name</option>
          {categories.map((category) => (
            <option key={category} value={category}>
              Sort by {category} Marks
            </option>
          ))}
        </select>

        <button
          type="button"
          onClick={() =>
            setSortOrder((prev) => (prev === "desc" ? "asc" : "desc"))
          }
          className="flex items-center justify-center gap-2 rounded-lg border px-3 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
        >
          <ArrowDownUp size={16} />
          {sortOrder === "desc" ? "Highest to Lowest" : "Lowest to Highest"}
        </button>
      </div>

      {/* REGISTER TABLE */}
      {categories.length === 0 ? (
        <p className="p-8 text-center text-sm text-slate-400">
          No activity records found for this month.
        </p>
      ) : filteredRows.length === 0 ? (
        <p className="p-8 text-center text-sm text-slate-400">
          No students match your search or filters.
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-max text-left text-sm">
            <thead className="bg-[#F1F5F3] text-xs uppercase text-[#365B50]">
              <tr>
                <th className="sticky left-0 bg-[#F1F5F3] p-3">
                  Student
                </th>
                <th className="p-3">Class</th>

                {visibleCategories.map((category) => (
                  <th key={category} className="min-w-28 p-3 text-center">
                    {category}
                  </th>
                ))}

                <th className="bg-emerald-50 p-3 text-center">
                  Total
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {filteredRows.map((row) => (
                <tr key={row.id} className="hover:bg-slate-50">
                  <td className="sticky left-0 bg-white p-3 font-semibold text-slate-800">
                    {row.name}
                  </td>

                  <td className="p-3 text-slate-500">
                    {row.className || "—"}
                  </td>

                  {visibleCategories.map((category) => (
                    <td
                      key={category}
                      className="p-3 text-center font-semibold text-slate-700"
                    >
                      {row.marks[category] || 0}
                    </td>
                  ))}

                  <td className="bg-emerald-50 p-3 text-center font-bold text-emerald-700">
                    {row.total}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="border-t p-3 text-xs text-slate-500">
        Showing {filteredRows.length} of {rows.length} students
      </div>
    </section>
  );
}
