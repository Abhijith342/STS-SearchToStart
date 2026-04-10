import { useState } from 'react';
import { X, Star } from 'lucide-react';

export default function RatingModal({ title, onClose, onSubmit }) {
  const [techScore, setTechScore] = useState(5);
  const [creatScore, setCreatScore] = useState(5);
  const [presScore, setPresScore] = useState(5);
  const [review, setReview] = useState('');

  return (
    <div className="modal-overlay">
      <div className="bg-bgCard border border-borderColor w-full max-w-lg rounded-xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        <div className="flex justify-between items-center p-4 border-b border-borderColor">
          <h2 className="text-lg font-heading flex flex-row items-center gap-2"><Star size={18} className="text-accentAmber fill-accentAmber"/> {title || "Rate & Review"}</h2>
          <button onClick={onClose} className="text-textMuted hover:text-textPrimary">
            <X size={20} />
          </button>
        </div>
        
        <div className="p-6">
          
          <div className="flex flex-col gap-5 mb-6">
            <div>
              <div className="flex justify-between mb-1">
                <label className="text-sm font-medium text-textSecondary">Technical Quality</label>
                <span className="text-sm font-bold text-accentPurple">{techScore}/10</span>
              </div>
              <input type="range" min="1" max="10" value={techScore} onChange={(e) => setTechScore(parseInt(e.target.value))} className="w-full accent-accentPurple" />
            </div>

            <div>
              <div className="flex justify-between mb-1">
                <label className="text-sm font-medium text-textSecondary">Creativity</label>
                <span className="text-sm font-bold text-accentTeal">{creatScore}/10</span>
              </div>
              <input type="range" min="1" max="10" value={creatScore} onChange={(e) => setCreatScore(parseInt(e.target.value))} className="w-full accent-accentTeal" />
            </div>

            <div>
              <div className="flex justify-between mb-1">
                <label className="text-sm font-medium text-textSecondary">Presentation</label>
                <span className="text-sm font-bold text-accentAmber">{presScore}/10</span>
              </div>
              <input type="range" min="1" max="10" value={presScore} onChange={(e) => setPresScore(parseInt(e.target.value))} className="w-full accent-accentAmber" />
            </div>
          </div>
          
          <div className="mb-6">
            <label className="block text-sm text-textSecondary mb-2 font-medium">Written Review</label>
            <textarea 
              className="w-full bg-bgSurface border border-borderColor rounded-lg px-3 py-2 text-textPrimary outline-none focus:border-accentPurple min-h-[100px] resize-none"
              placeholder="Leave detailed feedback for the student..."
              value={review}
              onChange={(e) => setReview(e.target.value)}
            />
          </div>
          
          <div className="flex justify-end gap-3 border-t border-borderColor pt-4">
            <button onClick={onClose} className="btn bg-bgSurface border border-borderColor hover:bg-borderColor text-textPrimary">Cancel</button>
            <button 
              onClick={() => onSubmit({ techScore, creatScore, presScore, review })} 
              className="btn btn-primary"
            >
              Submit Rating
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
