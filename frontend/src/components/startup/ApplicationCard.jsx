import { useState, useContext } from 'react';
import RejectModal from '../shared/RejectModal';
import { Check, X, Lock } from 'lucide-react';
import api from '../../api';
import { ToastContext } from '../../context/ToastContext';

export default function ApplicationCard({ app }) {
  const { success, error: showError } = useContext(ToastContext);
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState(app.status || 'PENDING');
  const [showRejectModal, setShowRejectModal] = useState(false);

  const isFinalized = status === 'ACCEPTED' || status === 'REJECTED';

  const handleAccept = async () => {
    setLoading(true);
    try {
      await api.post(`/applications/${app.id}/accept`);
      setStatus('ACCEPTED');
      success("Student application accepted!");
    } catch (err) {
      showError(err.response?.data?.msg || "Failed to accept application");
    } finally {
      setLoading(false);
    }
  };
  
  const handleReject = async ({ category, reason }) => {
    setLoading(true);
    try {
      await api.post(`/applications/${app.id}/reject`, { reason: `${category}: ${reason}` });
      setStatus('REJECTED');
      success("Application rejected.");
      setShowRejectModal(false);
    } catch (err) {
      showError(err.response?.data?.msg || "Failed to reject application");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="card hover:border-accentPurple/30 transition-colors flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        
        {/* Candidate Info */}
        <div className="flex items-center gap-4">
           <div>
             <h3 className="text-lg font-heading leading-tight">{app.studentName}</h3>
             <p className="text-sm text-textSecondary">{app.date}</p>
           </div>
        </div>

        {/* Metrics */}
        <div className="flex gap-8 w-full md:w-auto">
           <div>
             <span className="block text-xs uppercase tracking-wide text-textMuted mb-1">Top Skill</span>
             <div className="text-sm font-medium">{app.topDomain} <span className="text-accentTeal font-bold ml-1">{app.topScore}</span></div>
           </div>
           <div>
             <span className="block text-xs uppercase tracking-wide text-textMuted mb-1">Completeness</span>
             <div className="text-sm font-medium">{app.completeness}%</div>
           </div>
           <div>
             <span className="block text-xs uppercase tracking-wide text-textMuted mb-1">Status</span>
             <span className={`badge ${status === 'ACCEPTED' ? 'bg-accentTeal/20 text-accentTeal' : status === 'REJECTED' ? 'bg-accentRed/20 text-accentRed' : 'bg-accentAmber/20 text-accentAmber'}`}>
               {status.toLowerCase()}
             </span>
           </div>
        </div>

        {/* Actions */}
        {!isFinalized && (
          <div className="flex w-full md:w-auto gap-3 shrink-0">
            <button 
               disabled={loading}
               onClick={handleAccept}
               className="flex-1 md:flex-none btn bg-accentTeal hover:bg-accentTeal/80 text-[#000] border px-3 flex items-center justify-center min-w-[100px]"
            >
               {loading ? "..." : <><Check size={16} className="mr-1" /> Accept</>}
            </button>
            <button 
               disabled={loading}
               onClick={() => setShowRejectModal(true)}
               className="flex-1 md:flex-none btn bg-accentRed hover:bg-accentRed/80 text-white border px-3 flex items-center justify-center min-w-[100px]"
            >
               {loading ? "..." : <><X size={16} className="mr-1" /> Reject</>}
            </button>
          </div>
        )}

      </div>

      {showRejectModal && <RejectModal title={`Reject ${app.studentName}`} onClose={() => setShowRejectModal(false)} onSubmit={handleReject} />}
    </>
  );
}
