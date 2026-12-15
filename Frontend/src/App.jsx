
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

// AUTH
import Login from "./api/AUTH/Login";
import ProtectedRoute from "./Components/ProtectedRoute";

// ADMIN
import AdminRoute from "./Admin/components/AdminRoute";
import AdminDashboard from "./Admin/Pages/AdminDashBoard";

// API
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

// COMPONENTS
import Sidebar from "./Components/Sidebar";
import Header from "./Components/Header";
import Overview from "./Components/Overview";
import StudentsList from "./Components/StudentsList";
import Activities from "./Components/Activities";
import Exams from "./Components/Exams/Exams";
import Reports from "./Components/Reports";
import Dashboard from "./Components/Dashboard";
import MonthlyStatus from "./Components/MonthlyStatus";

export default function App() {
  const dashboardProps = {
    components: {
      Sidebar,
      Header,
      Overview,
      StudentsList,
      Activities,
      Exams,
      Reports,
      MonthlyStatus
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
        {/* PUBLIC */}
        <Route path="/login" element={<Login />} />

        {/* AUTHENTICATED USERS */}
        <Route element={<ProtectedRoute />}>
          
          {/* ADMIN ONLY */}
          <Route element={<AdminRoute />}>
            <Route
              path="/admin"
              element={<AdminDashboard />}
            />
          </Route>

          {/* NORMAL LMS DASHBOARD */}
          <Route
            path="/*"
            element={<Dashboard {...dashboardProps} />}
          />
        </Route>

        {/* FALLBACK */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
