import { useState, useContext } from 'react';
import { X, Upload, FileText } from 'lucide-react';
import { ToastContext } from '../../context/ToastContext';
import api from '../../api';

export default function ResubmitDocumentsModal({ onClose, onSuccess }) {
  const [file, setFile] = useState(null);
  const [context, setContext] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const { success, error: showError } = useContext(ToastContext);

  const handleSubmit = async () => {
    if (!file) {
      showError("Please select a document to upload.");
      return;
    }
    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('verification_document', file);
      formData.append('additional_context', context);

      await api.post('/startup/verification-request', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      success("Documents resubmitted. The admin team will review your submission shortly.");
      if (onSuccess) onSuccess();
      onClose();
    } catch (err) {
      showError(err.response?.data?.msg || "Failed to resubmit documents");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="modal-overlay">
      <div className="bg-bgCard border border-borderColor w-full max-w-md rounded-xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="flex justify-between items-center p-5 border-b border-borderColor">
          <h2 className="text-lg font-heading font-semibold">Resubmit Verification Documents</h2>
          <button onClick={onClose} className="text-textMuted hover:text-textPrimary transition-colors">
            <X size={20} />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 flex flex-col gap-5">
          
          {/* File Upload */}
          <div>
            <label className="block text-sm font-medium text-textSecondary mb-2">Verification Document</label>
            <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-borderColor rounded-xl cursor-pointer hover:border-accentAmber/50 hover:bg-accentAmber/5 transition-all group">
              <input 
                type="file" 
                className="hidden" 
                accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
                onChange={(e) => setFile(e.target.files[0])}
              />
              {file ? (
                <div className="flex items-center gap-3 text-accentTeal">
                  <FileText size={24} />
                  <span className="text-sm font-medium truncate max-w-[200px]">{file.name}</span>
                </div>
              ) : (
                <div className="flex flex-col items-center gap-2 text-textMuted group-hover:text-accentAmber transition-colors">
                  <Upload size={28} />
                  <span className="text-sm">Click to upload document</span>
                  <span className="text-xs opacity-60">PDF, JPG, PNG, DOC</span>
                </div>
              )}
            </label>
          </div>

          {/* Additional Context */}
          <div>
            <label className="block text-sm font-medium text-textSecondary mb-2">Additional Context <span className="text-textMuted font-normal">(optional)</span></label>
            <textarea
              className="w-full bg-bgSurface border border-borderColor rounded-lg px-4 py-3 text-white focus:outline-none focus:border-accentAmber transition-colors resize-none min-h-[80px] text-sm"
              placeholder="Explain any changes or provide context for this resubmission..."
              value={context}
              onChange={(e) => setContext(e.target.value)}
            />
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
            disabled={submitting || !file}
            className="btn bg-accentAmber hover:bg-accentAmber/80 text-bgPrimary font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {submitting ? "Submitting..." : "Resubmit Documents"}
          </button>
        </div>
      </div>
    </div>
  );
}
