import { Routes, Route, Navigate } from "react-router-dom";

import Sidebar from "./components/Sidebar";
import Navbar from "./components/Navbar";
import ProtectedRoute, { AdminRoute } from "./components/ProtectedRoute";

import Home from "./pages/Home";
import Dashboard from "./pages/Dashboard";
import AdminDashboard from "./pages/AdminDashboard";
import Students from "./pages/Students";
import AddStudent from "./pages/AddStudent";
import EditStudent from "./pages/EditStudent";
import Courses from "./pages/Courses";
import CourseLearning from "./pages/CourseLearning";
import Quiz from "./pages/Quiz";
import Certificate from "./pages/Certificate";
import Enrollments from "./pages/Enrollments";
import Settings from "./pages/Settings";
import Login from "./pages/Login";
import AdminLogin from "./pages/AdminLogin";
import Register from "./pages/Register";
import Chatbot from "./components/Chatbot";

import "./App.css";

function Layout({ children }) {
  return (
    <div className="app-layout">
      <Sidebar />
      <div className="main-area">
        <Navbar />
        <main className="page-content">
          {children}
        </main>
      </div>
    </div>
  );
}

function App() {
  return (
    <>
      <Routes>
        {/* Public Home Landing Page */}
        <Route path="/" element={<Home />} />

        {/* Student & Admin Separate Login Pages */}
        <Route path="/login" element={<Login />} />
        <Route path="/admin/login" element={<AdminLogin />} />
        <Route path="/register" element={<Register />} />

        {/* Dedicated Admin Portal Routes */}
        <Route element={<AdminRoute />}>
          <Route path="/admin/dashboard" element={<Layout><AdminDashboard /></Layout>} />
        </Route>

        {/* General Protected Routes (Students & Admins) */}
        <Route element={<ProtectedRoute />}>
          <Route path="/dashboard" element={<Layout><Dashboard /></Layout>} />
          <Route path="/courses" element={<Layout><Courses /></Layout>} />
          <Route path="/courses/:id/learn" element={<Layout><CourseLearning /></Layout>} />
          <Route path="/courses/:id/quiz" element={<Layout><Quiz /></Layout>} />
          <Route path="/courses/:id/certificate" element={<Layout><Certificate /></Layout>} />
          <Route path="/enrollments" element={<Layout><Enrollments /></Layout>} />
          <Route path="/students" element={<Layout><Students /></Layout>} />
          <Route path="/students/add" element={<Layout><AddStudent /></Layout>} />
          <Route path="/students/edit/:id" element={<Layout><EditStudent /></Layout>} />
          <Route path="/settings" element={<Layout><Settings /></Layout>} />
        </Route>

        {/* Catch-all redirects to Home */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>

      {/* Global floating chatbot — visible on every page */}
      <Chatbot />
    </>
  );
}

export default App;
