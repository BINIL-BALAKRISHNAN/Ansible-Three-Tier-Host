import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  BookOpen,
  ClipboardList,
  Settings,
  GraduationCap,
  Shield,
  ExternalLink
} from "lucide-react";
import { useAuth } from "../context/AuthContext";

function Sidebar() {
  const { user, isAdmin } = useAuth();

  return (
    <aside className="sidebar">
      <div className="brand">
        <GraduationCap size={30} />
        <span>StudentHub</span>
      </div>

      <p className="menu-label">{isAdmin ? "ADMIN CONTROL" : "STUDENT LEARNING"}</p>

      <nav className="sidebar-nav">
        {isAdmin ? (
          <>
            <NavLink to="/admin/dashboard">
              <Shield size={19} color="#ef4444" />
              Admin Center
            </NavLink>
            <NavLink to="/courses">
              <BookOpen size={19} />
              Manage Courses
            </NavLink>
            <NavLink to="/students">
              <Users size={19} />
              Student Accounts
            </NavLink>
            <NavLink to="/enrollments">
              <ClipboardList size={19} />
              All Enrollments
            </NavLink>
          </>
        ) : (
          <>
            <NavLink to="/dashboard">
              <LayoutDashboard size={19} />
              Dashboard
            </NavLink>
            <NavLink to="/courses">
              <BookOpen size={19} />
              Browse Courses
            </NavLink>
            <NavLink to="/enrollments">
              <ClipboardList size={19} />
              My Enrolled Courses
            </NavLink>
          </>
        )}
      </nav>

      <p className="menu-label">ACCOUNT</p>

      <nav className="sidebar-nav">
        <NavLink to="/settings">
          <Settings size={19} />
          Profile & Settings
        </NavLink>
      </nav>

      <div className="sidebar-footer">
        <strong>StudentHub</strong>
        <small>{isAdmin ? "Administrator Mode" : "Free Student Edition"}</small>
      </div>
    </aside>
  );
}

export default Sidebar;
