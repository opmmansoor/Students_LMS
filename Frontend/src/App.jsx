
// API IMPORTS
import {
  getStudents,
  createStudent,
  updateStudent as updateStudentApi,
  deleteStudent as deleteStudentApi,
} from "./api/studentApi";

import {
  getActivities,
  createActivity,
  updateActivity as updateActivityApi,
  deleteActivity as deleteActivityApi,
} from "./api/activityApi";

import {
  getExams,
  createExam,
  updateExam as updateExamApi,
  deleteExam as deleteExamApi,
} from "./api/examApi";

// COMPONENT IMPORTS
import Sidebar from "./Components/Sidebar";
import Header from "./Components/Header";
import Overview from "./Components/Overview";
import StudentsList from "./Components/StudentsList";
import Activities from "./Components/Activities";
import Exams from "./Components/Exams/Exams";
import Reports from "./Components/Reports";

// DASHBOARD
import Dashboard from "./Components/Dashboard";

export default function App() {
  return (
    <Dashboard
      components={{
        Sidebar,
        Header,
        Overview,
        StudentsList,
        Activities,
        Exams,
        Reports,
      }}
      api={{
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
      }}
    />
  );
}
