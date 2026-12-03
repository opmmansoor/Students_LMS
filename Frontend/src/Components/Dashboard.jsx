import { useCallback, useEffect, useState } from "react";
import { Menu } from "lucide-react";

export default function Dashboard({ components, api }) {
  // =================================
  // COMPONENTS
  // =================================

  const {
    Sidebar,
    Header,
    Overview,
    StudentsList,
    Activities,
    Exams,
    Reports,
  } = components;

  // =================================
  // API FUNCTIONS
  // =================================

  const {
    getStudents,
    createStudent,
    updateStudentApi,
    deleteStudentApi,

    getActivities,
    createActivity,
    updateActivityApi,
    deleteActivityApi,

    getExams,
    createExam,
    updateExamApi,
    deleteExamApi,
  } = api;

  // =================================
  // INITIAL DATA
  // =================================

  const empty = {
    students: [],
    activities: [],
    exams: [],
  };

  const [data, setData] = useState(empty);

  const [page, setPage] = useState("overview");

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  // =================================
  // SIDEBAR OPEN / CLOSE
  // =================================

  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  const toggleSidebar = () => {
    setIsSidebarOpen((prev) => !prev);
  };

  // =================================
  // NORMALIZE MONGODB ID REFERENCES
  // =================================

  const normalizeRecord = (item) => ({
    ...item,

    id: String(item._id || item.id),

    studentId: item.studentId
      ? String(
          item.studentId._id ||
          item.studentId.id ||
          item.studentId
        )
      : "",
  });

  // =================================
  // NORMALIZE STUDENT DATA
  // =================================

  const normalizeStudent = (student) => ({
    ...normalizeRecord(student),

    name:
      student.name ||
      `${student.firstName || ""} ${student.lastName || ""}`.trim(),

    className: student.className || student.class || "",

    code: student.code || student.admissionNumber || "",

    status:
      student.status ||
      (student.isActive === false ? "TC" : "Active"),
  });

  // =================================
  // GET TODAY'S DATE
  // =================================

  const todayString = () => {
    const date = new Date();

    return new Date(
      date.getTime() - date.getTimezoneOffset() * 60000
    )
      .toISOString()
      .slice(0, 10);
  };

  const today = todayString();

  const currentMonth = today.slice(0, 7);

  // =================================
  // TODAY'S ACTIVITIES COUNT
  // =================================

  const todayActivities = data.activities.filter(
    (activity) =>
      String(activity.date).slice(0, 10) === today
  ).length;

  // =================================
  // FETCH ALL DATA
  // =================================

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const [students, activities, exams] = await Promise.all([
        getStudents(),
        getActivities(),
        getExams(),
      ]);

      setData({
        students: students.map(normalizeStudent),
        activities: activities.map(normalizeRecord),
        exams: exams.map(normalizeRecord),
      });
    } catch (error) {
      console.error("Data fetching error:", error);

      setError(
        error.response?.data?.message ||
          error.message ||
          "Unable to load data. Check backend and MongoDB connection."
      );
    } finally {
      setLoading(false);
    }
  }, [getStudents, getActivities, getExams]);

  // =================================
  // LOAD DATA WHEN APP STARTS
  // =================================

  useEffect(() => {
    loadData();
  }, [loadData]);

  // =================================
  // ACTIVITY POINT CALCULATION
  // =================================

  const getPoints = (studentId = "", period = "") => {
    return data.activities
      .filter((activity) => {
        const matchesStudent =
          !studentId ||
          String(activity.studentId) === String(studentId);

        const matchesPeriod =
          !period ||
          (period.length === 7
            ? String(activity.date).slice(0, 7) === period
            : String(activity.date).slice(0, 10) === period);

        return matchesStudent && matchesPeriod;
      })
      .reduce(
        (sum, activity) =>
          sum + (Number(activity.points) || 0),
        0
      );
  };

  // =================================
  // EXAM AVERAGE CALCULATION
  // =================================

  const getExamAverage = (studentId = "") => {
    const examList = data.exams.filter((exam) => {
      const matchesStudent =
        !studentId ||
        String(exam.studentId) === String(studentId);

      const validTotal = Number(exam.total) > 0;

      return matchesStudent && validTotal;
    });

    if (examList.length === 0) {
      return null;
    }

    const totalPercentage = examList.reduce((sum, exam) => {
      const percentage =
        (Number(exam.marks) / Number(exam.total)) * 100;

      return sum + percentage;
    }, 0);

    return totalPercentage / examList.length;
  };

  // =================================
  // STUDENT CRUD - MONGODB
  // =================================

  // CREATE STUDENT

  const addStudent = async (student) => {
    const response = await createStudent(student);

    const savedStudent = normalizeStudent(response);

    setData((prev) => ({
      ...prev,
      students: [savedStudent, ...prev.students],
    }));

    return savedStudent;
  };

  // UPDATE STUDENT

  const updateStudent = async (student) => {
    const studentId = student.id || student._id;

    const response = await updateStudentApi(studentId, student);

    const updatedStudent = normalizeStudent(response);

    setData((prev) => ({
      ...prev,
      students: prev.students.map((item) =>
        String(item.id) === String(studentId)
          ? updatedStudent
          : item
      ),
    }));

    return updatedStudent;
  };

  // DELETE STUDENT

  const removeStudent = async (id) => {
    await deleteStudentApi(id);

    setData((prev) => ({
      ...prev,
      students: prev.students.filter(
        (student) => String(student.id) !== String(id)
      ),
    }));
  };

  // =================================
  // ACTIVITY CRUD - MONGODB
  // =================================

  // CREATE ACTIVITY

  const addActivity = async (activity) => {
    const response = await createActivity(activity);

    const savedActivity = normalizeRecord(response);

    setData((prev) => ({
      ...prev,
      activities: [savedActivity, ...prev.activities],
    }));

    return savedActivity;
  };

  // UPDATE ACTIVITY

  const updateActivity = async (activity) => {
    const activityId = activity.id || activity._id;

    const response = await updateActivityApi(
      activityId,
      activity
    );

    const updatedActivity = normalizeRecord(response);

    setData((prev) => ({
      ...prev,
      activities: prev.activities.map((item) =>
        String(item.id) === String(activityId)
          ? updatedActivity
          : item
      ),
    }));

    return updatedActivity;
  };

  // DELETE ACTIVITY

  const removeActivity = async (id) => {
    await deleteActivityApi(id);

    setData((prev) => ({
      ...prev,
      activities: prev.activities.filter(
        (activity) => String(activity.id) !== String(id)
      ),
    }));
  };

  // =================================
  // EXAM CRUD - MONGODB
  // =================================

  // CREATE EXAM

  const addExam = async (exam) => {
    const response = await createExam(exam);

    const savedExam = normalizeRecord(response);

    setData((prev) => ({
      ...prev,
      exams: [savedExam, ...prev.exams],
    }));

    return savedExam;
  };

  // UPDATE EXAM

  const updateExam = async (exam) => {
    const examId = exam.id || exam._id;

    const response = await updateExamApi(examId, exam);

    const updatedExam = normalizeRecord(response);

    setData((prev) => ({
      ...prev,
      exams: prev.exams.map((item) =>
        String(item.id) === String(examId)
          ? updatedExam
          : item
      ),
    }));

    return updatedExam;
  };

  // DELETE EXAM

  const removeExam = async (id) => {
    await deleteExamApi(id);

    setData((prev) => ({
      ...prev,
      exams: prev.exams.filter(
        (exam) => String(exam.id) !== String(id)
      ),
    }));
  };

 // =================================
  // ALL ACTIONS
  // =================================

  const actions = {
    addStudent,
    updateStudent,
    deleteStudent: removeStudent,

    addActivity,
    updateActivity,
    deleteActivity: removeActivity,

    addExam,
    updateExam,
    deleteExam: removeExam,
  };

  // =================================
  // PAGE TITLES
  // =================================

  const titles = {
    overview: "Overview",
    students: "Students",
    activities: "Daily Activities",
    exams: "Examination Results",
    reports: "Reports",
  };

  // =================================
  // SHARED PROPS
  // =================================

  const shared = {
    data,
    actions,
    getPoints,
    getExamAverage,
    today,
    currentMonth,
    todayActivities,
  };

  // =================================
  // RENDER
  // =================================

  return (
    <div className="min-h-screen bg-slate-50">

      {/* SIDEBAR */}

      <Sidebar
        page={page}
        setPage={setPage}
        isOpen={isSidebarOpen}
        toggleSidebar={toggleSidebar}
      />

      {/* MAIN CONTENT */}

      <main
        className={`min-h-screen min-w-0 transition-all duration-300 ${
          isSidebarOpen ? "md:ml-64" : "md:ml-20"
        }`}
      >

        {/* HEADER */}

        <div className="sticky top-0 z-30 flex h-16 items-center gap-4 border-b border-slate-200 bg-white px-4 md:px-8">

          {/* OPEN SIDEBAR BUTTON */}

          <button
            onClick={toggleSidebar}
            className="rounded-lg p-2 text-[#173B32] transition hover:bg-slate-100"
            title="Open / Close Sidebar"
          >
            <Menu size={23} />
          </button>

          {/* EXISTING HEADER */}

          <div className="min-w-0 flex-1">
            <Header title={titles[page]} />
          </div>

        </div>

        {/* PAGE CONTENT */}

        <div className="p-4 md:p-8">

          {/* LOADING */}

          {loading && (
            <p className="mb-4 text-blue-600">
              Loading LMS data...
            </p>
          )}

          {/* ERROR */}

          {error && (
            <div className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">
              {error}

              <button
                className="ml-2 underline"
                onClick={loadData}
              >
                Retry
              </button>
            </div>
          )}

          {/* OVERVIEW */}

          {page === "overview" && (
            <Overview
              {...shared}
              setPage={setPage}
            />
          )}

          {/* STUDENTS */}

          {page === "students" && (
            <StudentsList {...shared} />
          )}

          {/* ACTIVITIES */}

          {page === "activities" && (
            <Activities {...shared} />
          )}

          {/* EXAMS */}

          {page === "exams" && (
            <Exams
              {...shared}
              students={data.students}
              exams={data.exams}
            />
          )}

          {/* REPORTS */}

          {page === "reports" && (
            <Reports {...shared} />
          )}

          {/* FOOTER */}

          <footer className="mt-8 text-center text-xs text-slate-400">
            Campus LMS · Student Performance Management
          </footer>

        </div>
      </main>
    </div>
  );
}