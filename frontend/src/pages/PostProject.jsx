import { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { ToastContext } from '../context/ToastContext';
import { FolderPlus } from 'lucide-react';
import api from '../api';

export default function PostProject() {
  const { user } = useContext(AuthContext);
  const { success, error: showError } = useContext(ToastContext);
  const navigate = useNavigate();
  
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [requiredDomains, setRequiredDomains] = useState('');
  const [minScore, setMinScore] = useState(20);
  
  const [error, setError] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);
    
    try {
      await api.post('/startup/projects', {
        title,
        description,
        required_domains: requiredDomains,
        min_skill_score: parseInt(minScore)
      });
      success("Project published successfully!");
      navigate('/');
    } catch (err) {
      const msg = err.response?.data?.msg || "An error occurred while posting your project. Ensure you haven't reached tier limits.";
      setError(msg);
      showError(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl pb-20">
      <div className="mb-8">
        <h1 className="text-3xl font-heading mb-2 flex items-center gap-3">
           <FolderPlus className="text-accentTeal" size={28} />
           Post New Project
        </h1>
        <p className="text-textSecondary">
           Draft your requirements to source verified students matching your AI skill thresholds.
        </p>
      </div>

      {error && (
        <div className="bg-accentRed/10 border border-accentRed text-accentRed rounded-xl p-4 mb-8">
           {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="card flex flex-col gap-6">
        
        {/* Basic Info */}
        <div className="flex flex-col gap-4 border-b border-borderColor pb-6">
           <div>
             <label className="block text-sm font-medium text-textSecondary mb-2">Project Title</label>
             <input 
               type="text" required
               value={title} onChange={(e) => setTitle(e.target.value)}
               className="w-full bg-bgSurface border border-borderColor rounded-lg px-4 py-3 text-white focus:outline-none focus:border-accentTeal transition-colors"
               placeholder="e.g. Full-Stack Developer for MVP Launch"
             />
           </div>
           <div>
             <label className="block text-sm font-medium text-textSecondary mb-2">Detailed Description</label>
             <textarea 
               required rows={4}
               value={description} onChange={(e) => setDescription(e.target.value)}
               className="w-full bg-bgSurface border border-borderColor rounded-lg px-4 py-3 text-white focus:outline-none focus:border-accentTeal transition-colors resize-y"
               placeholder="Describe the scope, the deliverables, and any specific technologies..."
             />
           </div>
        </div>

        {/* AI Skill Routing */}
        <div className="flex flex-col gap-4">
           <div>
             <label className="block text-sm font-medium text-textSecondary mb-2">Required Domains</label>
             <input 
               type="text" required
               value={requiredDomains} onChange={(e) => setRequiredDomains(e.target.value)}
               className="w-full bg-bgSurface border border-borderColor rounded-lg px-4 py-3 text-white focus:outline-none focus:border-accentTeal transition-colors"
               placeholder="e.g. Web Development, Data Science, Design"
             />
             <p className="text-xs text-textMuted mt-1">Separate specific technical domains by comma.</p>
           </div>
           
           <div>
             <label className="block text-sm font-medium text-textSecondary mb-2">Minimum AI Skill Score Required: <span className="text-accentTeal font-bold">{minScore}</span></label>
             <input 
               type="range" min="1" max="100" step="1"
               value={minScore} onChange={(e) => setMinScore(e.target.value)}
               className="w-full accent-accentTeal"
             />
             <div className="flex justify-between text-xs text-textMuted mt-1 w-full">
               <span>Novice (1)</span>
               <span>Expert (100)</span>
             </div>
           </div>
        </div>

        <div className="flex justify-end pt-4 border-t border-borderColor mt-2">
           <button 
             type="submit" 
             disabled={isSubmitting}
             className="btn bg-accentTeal hover:bg-[#11b5a4] text-white border-accentTeal shadow-lg shadow-accentTeal/20 disabled:opacity-50"
           >
             {isSubmitting ? "Publishing..." : "Publish Project"}
           </button>
        </div>
      </form>
    </div>
  );
}
