import { useContext } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthContext } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import Header from './components/layout/Header';
import Sidebar from './components/layout/Sidebar';

// Pages
import StudentDashboard from './pages/StudentDashboard';
import StartupDashboard from './pages/StartupDashboard';
import MyProfile from './pages/MyProfile';
import AdminPanel from './pages/AdminPanel';
import BrowseStudentProjects from './pages/BrowseStudentProjects';
import MyProjects from './pages/MyProjects';
import Login from './pages/Login';
import Register from './pages/Register';
import PostProject from './pages/PostProject';
import ManageApplications from './pages/ManageApplications';
import BrowseProjects from './pages/BrowseProjects';
import StudentApplications from './pages/StudentApplications';
import Settings from './pages/Settings';
import AdminStudents from './pages/AdminStudents';
import AdminStartups from './pages/AdminStartups';

function AppLayout({ children }) {
  return (
    <div className="min-h-screen flex flex-col bg-bgPrimary">
      <Header />
      <div className="flex flex-1 relative max-w-[1600px] w-full mx-auto">
        <Sidebar />
        <main className="flex-1 w-full max-w-full overflow-x-hidden p-6 md:p-10">
          {children}
        </main>
      </div>
    </div>
  );
}

export default function App() {
  const { user, loading } = useContext(AuthContext);

  if (loading) {
     return <div className="min-h-screen bg-bgPrimary flex items-center justify-center text-accentPurple font-heading">Validating Session...</div>;
  }

  if (!user) {
     return (
        <Routes>
           <Route path="/register" element={<Register />} />
           <Route path="*" element={<Login />} />
        </Routes>
     );
  }

  const DashboardHome = () => {
    if (user.role === 'STUDENT') return <StudentDashboard />;
    if (user.role === 'STARTUP') return <StartupDashboard />;
    return <Navigate to="/admin" />;
  };

  return (
    <ToastProvider>
      <AppLayout>
        <Routes>
          <Route path="/" element={<DashboardHome />} />
          <Route path="/dashboard" element={<DashboardHome />} />
          <Route path="/login" element={<Navigate to="/dashboard" replace />} />
          <Route path="/profile" element={<MyProfile />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="/student-projects" element={<BrowseStudentProjects />} />
          
          {/* Student Specific Routes */}
          <Route path="/projects" element={<BrowseProjects />} />
          <Route path="/my-projects" element={<MyProjects />} />
          
          {/* Startup Specific Routes */}
          <Route path="/post-project" element={<PostProject />} />

          {/* Shared */}
          <Route path="/applications" element={user.role === 'STARTUP' ? <ManageApplications /> : <StudentApplications />} />

          <Route path="/admin" element={user.role === 'ADMIN' ? <AdminPanel /> : <Navigate to="/" />} />
          <Route path="/admin/students" element={user.role === 'ADMIN' ? <AdminStudents /> : <Navigate to="/" />} />
          <Route path="/admin/startups" element={user.role === 'ADMIN' ? <AdminStartups /> : <Navigate to="/" />} />
          <Route path="*" element={<div className="p-10 text-center text-textMuted text-xl">Module coming soon.</div>} />
        </Routes>
      </AppLayout>
    </ToastProvider>
  );
}
