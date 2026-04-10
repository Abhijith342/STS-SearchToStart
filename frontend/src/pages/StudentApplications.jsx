import { useEffect, useState, useContext } from 'react';
import { ToastContext } from '../context/ToastContext';
import { Inbox, XCircle, ChevronDown, ChevronUp, Eye } from 'lucide-react';
import api from '../api';

export default function StudentApplications() {
  const [apps, setApps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedFeedback, setExpandedFeedback] = useState({});
  const { success, error: showError } = useContext(ToastContext);

  useEffect(() => {
    fetchApps();
  }, []);

  const fetchApps = async () => {
    try {
      const res = await api.get('/applications');
      setApps(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleWithdraw = async (appId) => {
    try {
      await api.post(`/applications/${appId}/withdraw`);
      setApps(prevApps => prevApps.map(a => a.id === appId ? { ...a, status: 'WITHDRAWN' } : a));
      success("Application withdrawn successfully");
    } catch (err) {
      showError(err.response?.data?.msg || "Failed to withdraw application");
    }
  };

  const toggleFeedback = (appId) => {
    setExpandedFeedback(prev => ({ ...prev, [appId]: !prev[appId] }));
  };

  const rejectionCategoryLabels = {
    'SKILL_GAP': 'Skill Gap',
    'CAPACITY_FILLED': 'Capacity Filled',
    'DOMAIN_MISMATCH': 'Domain Mismatch',
    'CANDIDATE_MISMATCH': 'Candidate Mismatch'
  };

  if (loading) return <div className="text-textMuted py-10">Fetching applications...</div>;

  return (
    <div className="max-w-4xl pb-20">
      <div className="mb-8 flex items-center gap-3">
        <Inbox className="text-accentBlue" size={28} />
        <h1 className="text-3xl font-heading">My Applications</h1>
      </div>

      <div className="flex flex-col gap-4">
        {apps.length === 0 ? (
          <div className="card text-center py-12 text-textSecondary">You have not applied to any projects yet.</div>
        ) : apps.map(app => {

          const isRejected = app.status === 'REJECTED';
          const isPending = app.status === 'PENDING';
          const isViewedByStartup = app.viewedByStartup;
          const hasLongFeedback = app.rejectionDetails && app.rejectionDetails.length > 100;
          const isFeedbackExpanded = expandedFeedback[app.id];

          // REJECTED card — read-only, muted style, red left border
          if (isRejected) {
            return (
              <div 
                key={app.id} 
                className="card border-l-4 border-l-accentRed opacity-70 hover:opacity-80 transition-opacity"
              >
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                  <div className="flex-1">
                    <h3 className="text-lg font-medium leading-tight mb-1">{app.projectTitle}</h3>
                    <div className="flex gap-3 text-xs text-textMuted">
                      <span>{app.startupName}</span>
                      <span>|</span>
                      <span>Applied: {app.date}</span>
                    </div>
                  </div>

                  <span className="inline-block px-3 py-1 rounded text-xs font-bold font-body uppercase tracking-wider text-accentRed bg-accentRed/10">
                    {app.status}
                  </span>
                </div>

                {/* Rejection details */}
                <div className="mt-4 pt-3 border-t border-borderColor/50">
                  {app.rejectionReason && (
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-xs font-medium text-textMuted uppercase tracking-wide">Reason:</span>
                      <span className="text-xs px-2 py-0.5 rounded bg-accentRed/10 text-accentRed font-medium">
                        {rejectionCategoryLabels[app.rejectionReason] || app.rejectionReason}
                      </span>
                    </div>
                  )}

                  {app.rejectionDetails && (
                    <div>
                      <p className={`text-sm text-textSecondary leading-relaxed ${!isFeedbackExpanded && hasLongFeedback ? 'line-clamp-2' : ''}`}>
                        {app.rejectionDetails}
                      </p>
                      {hasLongFeedback && (
                        <button 
                          onClick={() => toggleFeedback(app.id)}
                          className="flex items-center gap-1 mt-2 text-xs text-accentPurple hover:text-accentPurple/80 transition-colors"
                        >
                          {isFeedbackExpanded ? (
                            <><ChevronUp size={12} /> Hide Feedback</>
                          ) : (
                            <><ChevronDown size={12} /> View Feedback</>
                          )}
                        </button>
                      )}
                      {!hasLongFeedback && app.rejectionDetails && (
                        <button 
                          onClick={() => toggleFeedback(app.id)}
                          className="flex items-center gap-1 mt-2 text-xs text-accentPurple hover:text-accentPurple/80 transition-colors"
                        >
                          <Eye size={12} /> View Feedback
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>
            );
          }

          // Non-rejected cards (PENDING, ACCEPTED, WITHDRAWN)
          return (
            <div key={app.id} className="card flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              
              <div>
                 <h3 className="text-lg font-medium leading-tight mb-1">{app.projectTitle}</h3>
                 <div className="flex gap-3 text-xs text-textMuted">
                   <span>{app.startupName}</span>
                   <span>|</span>
                   <span>Applied: {app.date}</span>
                 </div>
              </div>

              <div className="mt-2 md:mt-0 pt-3 md:pt-0 border-t border-borderColor md:border-transparent w-full md:w-auto text-right flex items-center justify-end gap-3">
                 
                 {/* Withdraw logic for PENDING */}
                 {isPending && !isViewedByStartup && (
                   <button 
                     onClick={() => handleWithdraw(app.id)}
                     className="flex items-center gap-1.5 text-xs text-textMuted hover:text-accentRed transition-colors"
                   >
                     <XCircle size={14} /> Withdraw
                   </button>
                 )}
                 
                 {isPending && isViewedByStartup && (
                   <span className="text-xs text-textMuted italic">
                     Under review — withdrawal unavailable.
                   </span>
                 )}

                 <span className={`inline-block px-3 py-1 rounded text-xs font-bold font-body uppercase tracking-wider
                   ${app.status === 'ACCEPTED' ? 'text-accentTeal bg-accentTeal/10' 
                   : app.status === 'WITHDRAWN' ? 'text-textMuted bg-bgSurface border border-borderColor'
                   : 'text-accentAmber bg-accentAmber/10'}`}>
                    {app.status}
                 </span>
              </div>

            </div>
          );
        })}
      </div>
    </div>
  );
}
