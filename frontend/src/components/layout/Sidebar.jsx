import { useContext } from 'react';
import { AuthContext } from '../../context/AuthContext';
import { ToastContext } from '../../context/ToastContext';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Compass, Lightbulb, FolderKanban, Inbox, User, Lock, Users, ShieldCheck } from 'lucide-react';

export default function Sidebar() {
  const { user } = useContext(AuthContext);
  const toast = useContext(ToastContext);

  if (!user) return null;

  const isUnverifiedStartup = user.role === 'STARTUP' && !user.isVerified;

  const studentLinks = [
    { label: 'Dashboard', path: '/dashboard', icon: <LayoutDashboard size={20} /> },
    ...(user.topScore ? [{ label: 'Browse Projects', path: '/projects', icon: <Compass size={20} /> }] : []),
    { label: 'My Projects', path: '/my-projects', icon: <FolderKanban size={20} /> },
    { label: 'My Applications', path: '/applications', icon: <Inbox size={20} /> },
    { label: 'My Profile', path: '/profile', icon: <User size={20} /> },
  ];

  const startupLinks = [
    { label: 'Dashboard', path: '/dashboard', icon: <LayoutDashboard size={20} />, alwaysEnabled: true },
    { label: 'Post Project', path: '/post-project', icon: <FolderKanban size={20} /> },
    { label: 'Student Projects', path: '/student-projects', icon: <Compass size={20} /> },
    { label: 'Applications', path: '/applications', icon: <Inbox size={20} /> },
    { label: 'My Profile', path: '/profile', icon: <User size={20} /> },
  ];

  const adminLinks = [
    { label: 'Dashboard', path: '/admin', icon: <LayoutDashboard size={20} /> },
    { label: 'Students', path: '/admin/students', icon: <Users size={20} /> },
    { label: 'Startups', path: '/admin/startups', icon: <ShieldCheck size={20} /> },
  ];

  const links = user.role === 'STUDENT' ? studentLinks : (user.role === 'ADMIN' ? adminLinks : startupLinks);

  const handleDisabledClick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (toast) {
      toast.error("Available after verification approval.");
    }
  };

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex flex-col w-64 border-r border-borderColor bg-bgSurface min-h-[calc(100vh-64px)] sticky top-16">
        <nav className="flex-1 py-6 flex flex-col gap-1">
          {links.map((link) => {
            const isDisabled = isUnverifiedStartup && !link.alwaysEnabled;

            if (isDisabled) {
              return (
                <button
                  key={link.label}
                  onClick={handleDisabledClick}
                  className="flex items-center gap-3 px-6 py-3 text-sm font-medium transition-all border-l-2 border-transparent text-textMuted cursor-not-allowed opacity-50 hover:opacity-60 w-full text-left"
                >
                  {link.icon}
                  <span className="flex-1">{link.label}</span>
                  <Lock size={14} className="text-textMuted shrink-0" />
                </button>
              );
            }

            return (
              <NavLink
                key={link.label}
                to={link.path}
                className={({ isActive }) => 
                  `flex items-center gap-3 px-6 py-3 text-sm font-medium transition-all border-l-2
                  ${isActive ? 'border-accentPurple bg-accentPurple/10 text-accentPurple' : 'border-transparent text-textSecondary hover:bg-bgCard hover:text-textPrimary'}`
                }
              >
                {link.icon}
                {link.label}
              </NavLink>
            );
          })}
        </nav>
      </aside>

      {/* Mobile Bottom Navigation */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 h-16 bg-bgSurface border-t border-borderColor z-40 flex justify-around items-center px-2 select-none">
        {links.map((link) => {
          const isDisabled = isUnverifiedStartup && !link.alwaysEnabled;

          if (isDisabled) {
            return (
              <button
                key={link.label}
                onClick={handleDisabledClick}
                className="flex flex-col items-center justify-center w-full h-full text-textMuted opacity-40 relative"
              >
                {link.icon}
                <Lock size={8} className="absolute top-2 right-1/4" />
              </button>
            );
          }

          return (
            <NavLink
              key={link.label}
              to={link.path}
              className={({ isActive }) => 
                `flex flex-col items-center justify-center w-full h-full text-textSecondary transition-colors
                ${isActive ? 'bottom-nav-active' : ''}`
              }
            >
              {link.icon}
            </NavLink>
          );
        })}
      </nav>
      {/* Spacer for mobile nav padding */}
      <div className="h-16 md:hidden w-full shrink-0"></div>
    </>
  );
}
