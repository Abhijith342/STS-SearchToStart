import { useContext, useState } from 'react';
import { AuthContext } from '../../context/AuthContext';
import { ShieldAlert, Rocket, Mail, RefreshCw, Building2, Globe, Layers } from 'lucide-react';
import ResubmitDocumentsModal from './ResubmitDocumentsModal';

export default function VerificationPendingScreen() {
  const { user } = useContext(AuthContext);
  const [showResubmit, setShowResubmit] = useState(false);

  const isRejected = user?.verificationStatus === 'REJECTED';

  return (
    <>
      <div className="flex flex-col items-center justify-center min-h-[calc(100vh-200px)] px-4">
        
        {/* Logo */}
        <div className="flex items-center gap-3 mb-10">
          <div className="w-10 h-10 rounded-xl bg-accentPurple flex items-center justify-center shadow-lg shadow-accentPurple/20">
            <Rocket size={22} className="text-white" />
          </div>
          <div className="font-heading font-bold text-2xl tracking-tight">
            <span className="text-white">Search</span>
            <span className="text-accentPurple">ToStart</span>
          </div>
        </div>

        {/* Main Card */}
        <div className="w-full max-w-lg">
          
          {/* Shield Icon */}
          <div className="flex justify-center mb-6">
            <div className={`w-20 h-20 rounded-2xl flex items-center justify-center ${isRejected ? 'bg-accentRed/15' : 'bg-accentAmber/15'}`}>
              <ShieldAlert size={40} className={isRejected ? 'text-accentRed' : 'text-accentAmber'} />
            </div>
          </div>

          {/* Heading */}
          <h1 className="text-3xl font-heading font-bold text-center mb-3">
            {isRejected ? 'Verification Not Approved' : 'Verification Pending'}
          </h1>

          {/* Description */}
          <p className="text-textSecondary text-center text-sm leading-relaxed max-w-md mx-auto mb-8">
            {isRejected 
              ? 'Your verification was not approved by the admin team. Please review the feedback and resubmit your documents for reconsideration.'
              : 'Our admin team is currently reviewing the documents you submitted during registration. You will be notified once your account has been approved. This typically takes 1–2 business days.'
            }
          </p>

          {/* Summary Card */}
          <div className="card border-borderColor mb-6">
            <h3 className="text-xs uppercase tracking-widest text-textMuted mb-4 font-medium">Submitted Details</h3>
            <div className="flex flex-col gap-3">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-accentPurple/10 flex items-center justify-center shrink-0">
                  <Building2 size={16} className="text-accentPurple" />
                </div>
                <div>
                  <span className="text-xs text-textMuted block">Company Name</span>
                  <span className="text-sm font-medium text-textPrimary">{user?.name || 'N/A'}</span>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-accentTeal/10 flex items-center justify-center shrink-0">
                  <Layers size={16} className="text-accentTeal" />
                </div>
                <div>
                  <span className="text-xs text-textMuted block">Tier</span>
                  <span className="text-sm font-medium text-textPrimary">{user?.tier || 'Pending Assignment'}</span>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-accentBlue/10 flex items-center justify-center shrink-0">
                  <Globe size={16} className="text-accentBlue" />
                </div>
                <div>
                  <span className="text-xs text-textMuted block">Domain</span>
                  <span className="text-sm font-medium text-textPrimary">{user?.domain || 'Not specified'}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col items-center gap-3">
            {isRejected && (
              <button
                onClick={() => setShowResubmit(true)}
                className="btn bg-accentAmber hover:bg-accentAmber/80 text-bgPrimary font-semibold w-full max-w-xs flex items-center justify-center gap-2 shadow-lg shadow-accentAmber/10"
              >
                <RefreshCw size={16} />
                Resubmit Documents
              </button>
            )}

            <a
              href="mailto:support@searchtostart.com"
              className="flex items-center gap-2 text-sm text-accentPurple hover:text-accentPurple/80 hover:underline transition-colors mt-2"
            >
              <Mail size={14} />
              Contact Support
            </a>
          </div>

        </div>
      </div>

      {showResubmit && (
        <ResubmitDocumentsModal 
          onClose={() => setShowResubmit(false)} 
          onSuccess={() => {
            // Could refresh user data here
            window.location.reload();
          }}
        />
      )}
    </>
  );
}
