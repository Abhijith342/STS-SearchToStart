import { useState, useContext } from 'react';
import { AuthContext } from '../../context/AuthContext';
import { NotificationContext } from '../../context/NotificationContext';
import NotificationDropdown from './NotificationDropdown';
import { Bell, Rocket, ChevronDown } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Header() {
  const { user, logout } = useContext(AuthContext);
  const { unreadCount } = useContext(NotificationContext);
  const [showNotifs, setShowNotifs] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);

  if (!user) return null;

  return (
    <header className="h-16 bg-bgPrimary border-b border-borderColor flex items-center justify-between px-6 sticky top-0 z-40">
      
      {/* Brand */}
      <Link to="/" className="flex items-center gap-2 group">
        <div className="w-8 h-8 rounded-lg bg-accentPurple flex items-center justify-center transform group-hover:-translate-y-0.5 transition-transform">
          <Rocket size={18} className="text-white" />
        </div>
        <div className="font-heading font-bold text-xl tracking-tight hidden sm:block">
          <span className="text-white">Search</span>
          <span className="text-accentPurple">ToStart</span>
        </div>
      </Link>

      {/* Right Controls */}
      <div className="flex items-center gap-4">
        
        {/* Notification Bell */}
        <div className="relative">
          <button 
            onClick={() => setShowNotifs(!showNotifs)}
            className="p-2 text-textSecondary hover:text-textPrimary transition-colors relative"
          >
            <Bell size={20} />
            {unreadCount > 0 && (
              <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-accentRed rounded-full border-2 border-bgPrimary"></span>
            )}
          </button>
          {showNotifs && <NotificationDropdown onClose={() => setShowNotifs(false)} />}
        </div>

        {/* Profile Dropdown */}
        <div className="relative">
          <button 
            onClick={() => setShowProfileMenu(!showProfileMenu)}
            className="flex items-center gap-2 py-1 px-2 hover:bg-bgSurface rounded-lg transition-colors border border-transparent hover:border-borderColor"
          >
            <span className="text-sm font-medium text-textPrimary hidden md:block">{user.name}</span>
            <ChevronDown size={14} className="text-textMuted hidden md:block" />
          </button>

          {showProfileMenu && (
            <>
              {/* Invisible overlay to catch clicks */}
              <div className="fixed inset-0 z-40" onClick={() => setShowProfileMenu(false)}></div>
              <div className="absolute right-0 top-12 w-48 bg-bgCard border border-borderColor rounded-xl shadow-xl z-50 overflow-hidden py-1">
                <Link to="/profile" className="block px-4 py-2 text-sm text-textPrimary hover:bg-bgSurface" onClick={() => setShowProfileMenu(false)}>My Profile</Link>
                <Link to="/settings" className="block px-4 py-2 text-sm text-textPrimary hover:bg-bgSurface" onClick={() => setShowProfileMenu(false)}>Settings</Link>
                <div className="h-px bg-borderColor my-1"></div>
                <button className="block w-full text-left px-4 py-2 text-sm text-accentRed hover:bg-bgSurface" onClick={() => { setShowProfileMenu(false); logout(); }}>Sign Out</button>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
