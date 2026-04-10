import { useContext, useRef, useEffect } from 'react';
import { NotificationContext } from '../../context/NotificationContext';
import { CheckCircle, Star, Heart, Trophy, Shield, Bell } from 'lucide-react';

export default function NotificationDropdown({ onClose }) {
  const { notifs, markAllRead } = useContext(NotificationContext);
  const ref = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (ref.current && !ref.current.contains(e.target)) onClose();
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [onClose]);

  const getIcon = (type) => {
    switch (type) {
      case 'application_status': return <CheckCircle size={18} className="text-accentTeal" />;
      case 'project_match': return <Star size={18} className="text-accentAmber" />;
      case 'idea_liked': return <Heart size={18} className="text-accentRed" />;
      case 'rating_received': return <Trophy size={18} className="text-accentPurple" />;
      case 'verification_approved': return <Shield size={18} className="text-accentTeal" />;
      case 'verification_rejected': return <Shield size={18} className="text-accentRed" />;
      case 'verification_request': return <Shield size={18} className="text-accentAmber" />;
      case 'verification_update': return <Shield size={18} className="text-accentBlue" />;
      default: return <Bell size={18} className="text-textSecondary" />;
    }
  };

  return (
    <div ref={ref} className="absolute right-0 top-12 w-80 bg-bgCard border border-borderColor rounded-xl shadow-2xl z-50 overflow-hidden">
      <div className="flex justify-between items-center p-4 border-b border-borderColor">
        <h3 className="font-heading font-bold text-base">Notifications</h3>
        <button onClick={markAllRead} className="text-xs text-accentPurple hover:text-accentPurple/80 transition-colors">Mark all as read</button>
      </div>
      <div className="max-h-96 overflow-y-auto">
        {notifs.map(n => (
          <div key={n.id} className="p-4 border-b border-borderColor last:border-0 hover:bg-bgSurface transition-colors flex gap-3 relative">
            <div className="mt-1">{getIcon(n.type)}</div>
            <div className="flex-1">
              <p className="text-sm text-textPrimary leading-snug">{n.message}</p>
              <span className="text-xs text-textMuted mt-1 block">{n.timestamp}</span>
            </div>
            {!n.read && <div className="absolute top-4 right-4 w-2 h-2 rounded-full bg-accentAmber"></div>}
          </div>
        ))}
      </div>
    </div>
  );
}
