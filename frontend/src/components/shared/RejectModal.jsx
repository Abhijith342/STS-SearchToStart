import { useState } from 'react';
import { X } from 'lucide-react';

export default function RejectModal({ title, onClose, onSubmit }) {
  const [category, setCategory] = useState('');
  const [reason, setReason] = useState('');

  return (
    <div className="modal-overlay">
      <div className="bg-bgCard border border-borderColor w-full max-w-md rounded-xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        <div className="flex justify-between items-center p-4 border-b border-borderColor">
          <h2 className="text-lg font-heading">{title || "Reject Application"}</h2>
          <button onClick={onClose} className="text-textMuted hover:text-textPrimary">
            <X size={20} />
          </button>
        </div>
        
        <div className="p-6">
          <div className="mb-4">
            <label className="block text-sm text-textSecondary mb-2 font-medium">Rejection Category</label>
            <select 
              className="w-full bg-bgSurface border border-borderColor rounded-lg px-3 py-2 text-textPrimary outline-none focus:border-accentPurple"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              <option value="" disabled>Select a reason...</option>
              <option value="skill_gap">Skill Gap</option>
              <option value="capacity_filled">Capacity Filled</option>
              <option value="domain_mismatch">Domain Mismatch</option>
            </select>
          </div>
          
          <div className="mb-6">
            <label className="block text-sm text-textSecondary mb-2 font-medium">Detailed Explanation</label>
            <textarea 
              className="w-full bg-bgSurface border border-borderColor rounded-lg px-3 py-2 text-textPrimary outline-none focus:border-accentPurple min-h-[100px] resize-none"
              placeholder="Provide constructive feedback (min 20 chars)..."
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              minLength={20}
            />
            <p className="text-xs text-textMuted mt-1">{reason.length}/20 required characters</p>
          </div>
          
          <div className="flex justify-end gap-3 border-t border-borderColor pt-4">
            <button onClick={onClose} className="btn bg-bgSurface border border-borderColor hover:bg-borderColor text-textPrimary">Cancel</button>
            <button 
              disabled={!category || reason.length < 20}
              onClick={() => onSubmit({ category, reason })} 
              className="btn bg-accentRed hover:bg-accentRed/90 text-white"
            >
              Confirm Rejection
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
