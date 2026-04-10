import { useEffect, useState, useContext } from 'react';
import { ToastContext } from '../context/ToastContext';
import AdminRejectModal from '../components/shared/AdminRejectModal';
import { ShieldCheck, ShieldX, FileText, Calendar, Globe, Users, Layers } from 'lucide-react';
import api from '../api';

export default function AdminPanel() {
  const [pendingStartups, setPendingStartups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [rejectTarget, setRejectTarget] = useState(null); // { userId, companyName }
  const { success, error: showError } = useContext(ToastContext);

  useEffect(() => {
    fetchPending();
  }, []);

  const fetchPending = async () => {
    try {
      const res = await api.get('/admin/pending-startups');
      setPendingStartups(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (userId) => {
    try {
      await api.post(`/admin/resolve-verification/${userId}`, { action: 'APPROVE' });
      setPendingStartups(prev => prev.filter(s => s.userId !== userId));
      success("Startup approved successfully. They can now access all platform features.");
    } catch (err) {
      showError(err.response?.data?.msg || "Failed to approve startup");
    }
  };

  const handleReject = async (reason) => {
    if (!rejectTarget) return;
    try {
      await api.post(`/admin/resolve-verification/${rejectTarget.userId}`, { 
        action: 'REJECT', 
        rejection_reason: reason 
      });
      setPendingStartups(prev => prev.filter(s => s.userId !== rejectTarget.userId));
      success("Startup verification rejected. Notification sent.");
      setRejectTarget(null);
    } catch (err) {
      showError(err.response?.data?.msg || "Failed to reject startup");
      setRejectTarget(null);
    }
  };

  return (
    <div className="max-w-4xl mx-auto flex flex-col gap-10 pb-20">
      <div>
        <h1 className="text-3xl font-heading mb-2 text-accentPurple">Admin Panel</h1>
        <p className="text-textSecondary">Manage startup verifications and platform moderation.</p>
      </div>

      {/* Pending Startup Verifications */}
      <section className="card border-accentTeal/50">
        <div className="flex items-center gap-2 mb-6 border-b border-borderColor pb-3">
          <ShieldCheck size={20} className="text-accentTeal" />
          <h2 className="text-xl font-heading">Pending Startup Verifications</h2>
          <span className="ml-auto text-xs bg-accentAmber/20 text-accentAmber px-2.5 py-1 rounded-full font-medium">
            {pendingStartups.length} pending
          </span>
        </div>

        {loading ? (
          <p className="text-textMuted text-sm py-4">Loading pending verifications...</p>
        ) : pendingStartups.length === 0 ? (
          <div className="text-center py-8">
            <ShieldCheck size={32} className="text-accentTeal mx-auto mb-3 opacity-50" />
            <p className="text-textMuted text-sm">No pending verifications. All caught up!</p>
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            {pendingStartups.map((startup) => (
              <div key={startup.userId} className="bg-bgSurface border border-borderColor rounded-xl p-5 hover:border-accentTeal/30 transition-colors">
                
                {/* Top row: Name and actions */}
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="font-heading font-semibold text-textPrimary text-lg">{startup.companyName}</h3>
                    <p className="text-xs text-textMuted mt-0.5">{startup.email}</p>
                  </div>
                  <div className="flex gap-2 shrink-0">
                    <button 
                      onClick={() => handleApprove(startup.userId)}
                      className="btn bg-accentTeal hover:bg-accentTeal/80 text-bgPrimary text-sm py-1.5 px-4 flex items-center gap-1.5 font-semibold"
                    >
                      <ShieldCheck size={14} /> Approve
                    </button>
                    <button 
                      onClick={() => setRejectTarget({ userId: startup.userId, companyName: startup.companyName })}
                      className="btn bg-bgCard border border-borderColor hover:bg-accentRed/10 hover:border-accentRed/30 hover:text-accentRed text-textSecondary text-sm py-1.5 px-4 flex items-center gap-1.5"
                    >
                      <ShieldX size={14} /> Reject
                    </button>
                  </div>
                </div>

                {/* Detail grid */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  <div className="flex items-center gap-2 text-sm">
                    <Layers size={14} className="text-accentAmber shrink-0" />
                    <span className="text-textMuted">Tier:</span>
                    <span className="text-textPrimary font-medium">{startup.tier}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <Globe size={14} className="text-accentBlue shrink-0" />
                    <span className="text-textMuted">Domain:</span>
                    <span className="text-textPrimary font-medium truncate">{startup.domain}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <Users size={14} className="text-accentPurple shrink-0" />
                    <span className="text-textMuted">Team:</span>
                    <span className="text-textPrimary font-medium">{startup.teamSize}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <Calendar size={14} className="text-accentTeal shrink-0" />
                    <span className="text-textMuted">Registered:</span>
                    <span className="text-textPrimary font-medium">{startup.registrationDate}</span>
                  </div>
                </div>

                {/* Document preview */}
                {startup.documentUrl && (
                  <div className="mt-3 pt-3 border-t border-borderColor/50">
                    <div className="flex items-center gap-2 text-sm text-textMuted">
                      <FileText size={14} className="text-accentAmber" />
                      <span>Document:</span>
                      <span className="text-accentPurple font-medium truncate">{startup.documentUrl}</span>
                    </div>
                  </div>
                )}

                {startup.additionalContext && (
                  <div className="mt-2">
                    <p className="text-xs text-textMuted italic">"{startup.additionalContext}"</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Flagged Rejection Reasons — keeping existing section */}
      <section className="card border-accentAmber/50">
        <h2 className="text-xl mb-4 border-b border-borderColor pb-2">Flagged Rejection Reasons</h2>
        <div className="flex justify-between items-center bg-bgSurface p-4 rounded-lg">
           <div className="flex-1">
             <span className="badge bg-accentAmber/20 text-accentAmber mb-2">Vague / Automated</span>
             <p className="text-sm text-textPrimary">"Not what we are looking for right now sorry."</p>
             <p className="text-xs text-textMuted mt-1">Submitted by FinFlow to Student #31</p>
           </div>
           <div className="flex gap-2">
             <button className="btn bg-accentAmber hover:bg-accentAmber/80 text-[#000]">Review</button>
             <button className="btn bg-bgSurface border border-borderColor hover:bg-borderColor text-textPrimary">Dismiss</button>
           </div>
        </div>
      </section>

      {/* Reject Modal */}
      {rejectTarget && (
        <AdminRejectModal 
          startupName={rejectTarget.companyName}
          onClose={() => setRejectTarget(null)}
          onSubmit={handleReject}
        />
      )}
    </div>
  );
}
