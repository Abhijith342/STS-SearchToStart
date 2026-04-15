import { useState, useContext } from 'react';
import RejectModal from '../shared/RejectModal';
import { Check, X, Lock, Mail, Phone } from 'lucide-react';
import api from '../../api';
import { ToastContext } from '../../context/ToastContext';

export default function ApplicationCard({ app }) {
  const { success, error: showError } = useContext(ToastContext);
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState(app.status || 'PENDING');
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [showDetails, setShowDetails] = useState(false);
  const [appDetails, setAppDetails] = useState({
    email: app.studentEmail || null,
    phone: app.studentPhone || null,
    projects: app.projects || []
  });

  const isFinalized = status === 'ACCEPTED' || status === 'REJECTED';

  const handleAccept = async () => {
    setLoading(true);
    try {
      const res = await api.post(`/applications/${app.id}/accept`);
      const updatedApp = res.data.application;
      setStatus('ACCEPTED');
      setAppDetails({
        email: updatedApp.studentEmail,
        phone: updatedApp.studentPhone,
        projects: updatedApp.projects || []
      });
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
      <div 
        onClick={() => setShowDetails(!showDetails)}
        className={`card transition-all flex flex-col gap-4 cursor-pointer ${status === 'ACCEPTED' ? 'hover:border-accentTeal/50' : 'hover:border-accentPurple/30'}`}
      >
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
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
            <div className="flex w-full md:w-auto gap-3 shrink-0" onClick={(e) => e.stopPropagation()}>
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

        {/* Click to expand hint */}
        {!showDetails && (
          <div className="text-center py-1 border-t border-borderColor/50 text-[10px] text-textMuted uppercase tracking-widest font-bold">
             Click to view {status === 'ACCEPTED' ? 'candidate info & projects' : 'portfolio projects'}
          </div>
        )}

        {/* Expanded Details Panel */}
        {showDetails && (
          <div className="mt-2 pt-6 border-t border-borderColor animate-in slide-in-from-top-2 duration-300">
             <div className="grid md:grid-cols-2 gap-8 mb-8">
                {/* Contact Info (Protected) */}
                <div className="flex flex-col gap-3 bg-bgSurface/50 p-5 rounded-2xl border border-borderColor/50 relative overflow-hidden">
                  {status !== 'ACCEPTED' && (
                    <div className="absolute inset-0 bg-bgSurface/60 backdrop-blur-[2px] z-10 flex flex-col items-center justify-center text-center p-4">
                       <Lock size={20} className="text-textMuted mb-2" />
                       <p className="text-[10px] font-bold text-textMuted uppercase tracking-widest">Contact details hidden</p>
                       <p className="text-[10px] text-textMuted/70 mt-1">Accept application to unlock email and phone</p>
                    </div>
                  )}
                  
                  <h4 className={`text-xs font-bold uppercase tracking-widest mb-2 flex items-center gap-2 ${status === 'ACCEPTED' ? 'text-accentTeal' : 'text-textMuted'}`}>
                    {status === 'ACCEPTED' ? <><Check size={14}/> Contact Verified</> : <><Lock size={14}/> Contact Locked</>}
                  </h4>
                  
                  <div className="flex items-center gap-3 text-sm text-textPrimary group cursor-pointer" onClick={(e) => { e.stopPropagation(); if(status === 'ACCEPTED') window.location.href = `mailto:${appDetails.email}`; }}>
                     <div className={`p-2 bg-bgSurface rounded-lg border border-borderColor transition-colors ${status === 'ACCEPTED' ? 'group-hover:border-accentTeal' : ''}`}>
                        <Mail size={16} className={`text-textMuted ${status === 'ACCEPTED' ? 'group-hover:text-accentTeal' : ''}`} />
                     </div>
                     <span className={`${status === 'ACCEPTED' ? 'group-hover:text-accentTeal' : 'filter blur-[4px]'} transition-colors`}>{appDetails.email || 'student@example.com'}</span>
                  </div>
                  
                  <div className="flex items-center gap-3 text-sm text-textPrimary group">
                    <div className="p-2 bg-bgSurface rounded-lg border border-borderColor">
                       <Phone size={16} className="text-textMuted" />
                    </div>
                    <span className={status === 'ACCEPTED' ? '' : 'filter blur-[4px]'}>{appDetails.phone || '+1 234 567 890'}</span>
                  </div>
                </div>

                {/* Status Message */}
                <div className="flex flex-col justify-center text-sm text-textSecondary italic leading-relaxed">
                  {status === 'ACCEPTED' 
                    ? "This candidate has been officially accepted into your project pipeline. You can now use the contact details above for further technical interviews or onboarding."
                    : "You can review the candidate's portfolio projects below to help with your decision. Contact information is only shared after you accept the application."}
                </div>
             </div>

             {/* Projects Section */}
             <div>
                <h4 className="text-xs font-bold text-textSecondary uppercase tracking-widest mb-4 flex items-center gap-2">
                   Student Portfolio & Projects
                </h4>
                <div className="grid gap-3">
                   {appDetails.projects.length > 0 ? appDetails.projects.map(proj => (
                      <div key={proj.id} className="p-4 bg-bgSurface/30 border border-borderColor/50 rounded-xl hover:border-accentTeal/30 transition-colors group">
                         <div className="flex justify-between items-start mb-2">
                            <h5 className="font-bold text-textPrimary">{proj.title}</h5>
                         </div>
                         <p className="text-sm text-textSecondary mb-3 line-clamp-2">{proj.description}</p>
                         <div className="flex flex-wrap gap-2">
                            {proj.techStack.map(tech => (
                               <span key={tech} className="text-[10px] text-textMuted bg-bgSurface px-2 py-0.5 rounded border border-borderColor">
                                  {tech.trim()}
                               </span>
                            ))}
                         </div>
                      </div>
                   )) : (
                      <div className="text-center py-6 text-sm text-textMuted border border-dashed border-borderColor rounded-xl">
                         No additional projects found in portfolio.
                      </div>
                   )}
                </div>
             </div>
          </div>
        )}
      </div>

      {showRejectModal && <RejectModal title={`Reject ${app.studentName}`} onClose={() => setShowRejectModal(false)} onSubmit={handleReject} />}
    </>
  );
}
