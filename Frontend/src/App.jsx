import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

// AUTH IMPORTS
import Login from "./api/AUTH/Login";
// import Registration from "./api/AUTH/Registration";
import ProtectedRoute from "./Components/ProtectedRoute";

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
  // Dashboard props
  const dashboardProps = {
    components: {
      Sidebar,
      Header,
      Overview,
      StudentsList,
      Activities,
      Exams,
      Reports,
    },

    api: {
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
    },
  };

  return (
    <BrowserRouter>
      <Routes>
        {/* PUBLIC ROUTES */}
        <Route path="/login" element={<Login />} />

        {/* <Route path="/register" element={<Registration />} /> */}

        {/* PROTECTED ROUTES */}
        <Route element={<ProtectedRoute />}>
          <Route
            path="/*"
            element={<Dashboard {...dashboardProps} />}
          />
        </Route>

        {/* FALLBACK ROUTE */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}