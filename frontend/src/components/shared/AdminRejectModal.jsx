import { useState } from 'react';
import { X } from 'lucide-react';

export default function AdminRejectModal({ startupName, onClose, onSubmit }) {
  const [reason, setReason] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [error, setError] = useState('');

  const handleSubmit = () => {
    if (reason.length < 10) {
      setError('Please provide a reason of at least 10 characters.');
      return;
    }
    setError('');
    setSubmitting(true);
    onSubmit(reason);
  };

  return (
    <div className="modal-overlay">
      <div className="bg-bgCard border border-borderColor w-full max-w-md rounded-xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="flex justify-between items-center p-5 border-b border-borderColor">
          <h2 className="text-lg font-heading font-semibold text-accentRed">Reject {startupName}</h2>
          <button onClick={onClose} className="text-textMuted hover:text-textPrimary transition-colors">
            <X size={20} />
          </button>
        </div>

        {/* Body */}
        <div className="p-6">
          <p className="text-sm text-textSecondary mb-4">
            Provide a detailed reason for rejecting this startup's verification. The startup will see this message.
          </p>
          
          <div>
            <label className="block text-sm font-medium text-textSecondary mb-2">Rejection Reason</label>
            <textarea
              className={`w-full bg-bgSurface border rounded-lg px-4 py-3 text-white focus:outline-none transition-colors resize-none min-h-[120px] text-sm ${error ? 'border-accentRed' : 'border-borderColor focus:border-accentRed'}`}
              placeholder="Explain why the verification was not approved (minimum 10 characters)..."
              value={reason}
              onChange={(e) => {
                setReason(e.target.value);
                if (e.target.value.length >= 10) setError('');
              }}
            />
            <div className="flex justify-between mt-1.5">
              <p className={`text-xs ${reason.length >= 10 ? 'text-accentTeal' : 'text-textMuted'}`}>
                {reason.length}/10 minimum characters
              </p>
              {error && <p className="text-xs text-accentRed font-medium italic">{error}</p>}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex justify-end gap-3 p-5 border-t border-borderColor">
          <button 
            onClick={onClose} 
            className="btn bg-bgSurface border border-borderColor hover:bg-borderColor text-textPrimary"
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            disabled={submitting}
            className="btn bg-accentRed hover:bg-accentRed/90 text-white min-w-[140px]"
          >
            {submitting ? "Rejecting..." : "Confirm Rejection"}
          </button>
        </div>
      </div>
    </div>
  );
}
