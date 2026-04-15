import { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../../context/AuthContext';
import RatingModal from '../shared/RatingModal';
import DomainTag from '../shared/DomainTag';
import { ToastContext } from '../../context/ToastContext';
import { GitBranch, Globe, Star, MessageSquare, Heart, Eye, User, Mail } from 'lucide-react';
import api from '../../api';
import GithubPreviewModal from '../shared/GithubPreviewModal';

export default function StudentProjectFeed() {
  const { user } = useContext(AuthContext);
  const { success, error: showError } = useContext(ToastContext);
  const [selectedProject, setSelectedProject] = useState(null);
  const [projects, setProjects] = useState([]);
  
  // GitHub Preview State
  const [previewData, setPreviewData] = useState(null);
  const [previewLoading, setPreviewLoading] = useState(false);
  const [previewError, setPreviewError] = useState(null);
  const [showPreviewModal, setShowPreviewModal] = useState(false);

  const fetchProjects = () => {
     api.get('/student-projects')
       .then(res => setProjects(res.data))
       .catch(err => console.warn("Student projects API mapping:", err.message));
  };

  useEffect(() => {
     fetchProjects();
  }, []);

  const handleRatingSubmit = async (data) => {
    try {
       await api.post('/rating', {
          reviewee_id: selectedProject.studentId,
          target_type: 'STUDENT_PROJECT',
          target_id: selectedProject.id,
          score_technical: data.techScore,
          score_creativity: data.creatScore,
          score_presentation: data.presScore,
          feedback: data.review
       });
       success("Rating successfully submitted and saved!");
       setSelectedProject(null);
       fetchProjects();
    } catch (err) {
       showError(err.response?.data?.msg || "Failed to submit rating");
    }
  };

  const handleToggleLike = async (projectId) => {
    try {
       await api.post(`/student-projects/${projectId}/like`);
       fetchProjects();
    } catch (err) {
       showError(err.response?.data?.msg || "Failed to toggle like");
    }
  };

  const handleOpenGithubPreview = async (projectId) => {
    setShowPreviewModal(true);
    setPreviewLoading(true);
    setPreviewError(null);
    setPreviewData(null);
    
    try {
      const res = await api.get(`/student/projects/${projectId}/github-preview`);
      setPreviewData(res.data);
    } catch (err) {
      setPreviewError(err.response?.data?.msg || "Failed to fetch repository metadata.");
    } finally {
      setPreviewLoading(false);
    }
  };

  return (
    <div className="flex flex-col gap-4">
      {projects.length > 0 ? projects.map(proj => (
        <div key={proj.id} className="card flex flex-col md:flex-row justify-between items-start md:items-center gap-4 hover:border-accentTeal/50 transition-colors">
          <div className="w-full md:w-auto flex-1">
             <div className="flex items-center gap-4 mb-3">
                 <div className="flex items-center gap-1.5 text-xs font-bold text-accentPurple bg-accentPurple/10 px-2.5 py-1 rounded-full border border-accentPurple/20">
                    <User size={14} /> {proj.studentName}
                 </div>
                 <div className="flex items-center gap-1.5 text-xs text-textSecondary">
                    <Mail size={14} className="text-textMuted" /> {proj.studentEmail}
                 </div>
              </div>
              <div className="flex items-center gap-3 mb-2 font-body">
               <DomainTag domain={proj.domain} />
             </div>
             <h3 className="text-lg leading-tight mb-2 flex items-center gap-3">
               {proj.title}
               {proj.avgRating ? (
                  <span className="flex items-center gap-1 text-xs font-bold leading-none bg-accentAmber/20 text-accentAmber px-2 py-1.5 rounded-md">
                     <Star size={12} fill="currentColor" /> {proj.avgRating.toFixed(1)} / 10
                  </span>
               ) : null}
             </h3>
             <div className="flex flex-wrap gap-2 mb-3">
               {proj.techStack.map(tech => (
                 <span key={tech} className="text-xs text-textMuted bg-bgSurface px-2 py-0.5 rounded border border-borderColor">
                   {tech}
                 </span>
               ))}
             </div>
             
             {/* Highlight specifically if startups have reviewed it */}
             {proj.startupReviewCount > 0 && (
                <div className="mt-3 p-3 bg-accentAmber/10 border border-accentAmber/30 rounded-lg inline-block w-full">
                   <div className="flex items-center gap-2 text-accentAmber font-bold text-xs mb-1 uppercase tracking-wider">
                      <Star fill="currentColor" size={14} /> 
                      {proj.startupReviewCount >= 2 ? `${proj.startupReviewCount}+ Startups have reviewed this` : 'A Startup has reviewed this'}
                   </div>
                   {proj.startupComments && proj.startupComments.length > 0 && (
                      <ul className="space-y-2 mt-2">
                        {proj.startupComments.map((c, i) => (
                          <li key={i} className="text-sm text-textSecondary flex items-start gap-2">
                            <MessageSquare size={14} className="mt-0.5 shrink-0 text-textMuted" />
                            <span><span className="font-semibold text-textPrimary">{c.startup}:</span> "{c.comment}"</span>
                          </li>
                        ))}
                      </ul>
                   )}
                </div>
             )}
          </div>
          
          <div className="flex items-center gap-4 shrink-0 w-full md:w-auto justify-between md:justify-end border-t border-borderColor md:border-t-0 pt-3 md:pt-0 mt-2 md:mt-0">
             <div className="flex items-center gap-2">
                 {/* Protected GitHub Preview Button */}
                 {((user.role === 'STARTUP' && user.isVerified) || (user.role === 'STUDENT' && proj.studentId === user.id)) && (
                   <button 
                     onClick={() => handleOpenGithubPreview(proj.id)}
                     className="flex items-center gap-2 px-3 py-1.5 bg-bgSurface hover:bg-bgCard rounded-md text-accentPurple transition-colors border border-accentPurple/20 hover:border-accentPurple/50 text-xs font-medium"
                     title="View GitHub Metadata (Link Protected)"
                   >
                     <GitBranch size={16} />
                     <span>GitHub Preview</span>
                   </button>
                 )}
                 
                 {proj.demoUrl && (
                   <a href={proj.demoUrl} target="_blank" rel="noreferrer" className="p-2 bg-bgSurface hover:bg-bgCard rounded-full text-textSecondary transition-colors border border-transparent hover:border-borderColor">
                     <Globe size={18} />
                   </a>
                 )}
              </div>
             
             {/* Students conditionally see the interactive Like button (if not their own project) */}
             {user.role === 'STUDENT' && proj.studentId !== user.id && (
                <button 
                  onClick={() => handleToggleLike(proj.id)} 
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md border text-xs font-medium transition-colors ${proj.isLikedByMe ? 'bg-accentRed/10 border-accentRed/30 text-accentRed hover:bg-accentRed/20' : 'bg-bgSurface border-borderColor text-textSecondary hover:border-accentRed hover:text-accentRed'}`}
                >
                  <Heart size={14} fill={proj.isLikedByMe ? "currentColor" : "none"} />
                  {proj.likeCount > 0 ? proj.likeCount : 'Like'}
                </button>
             )}

             {/* If it's their own project, or they are a Startup, they just see the static count if > 0 */}
             {((user.role === 'STARTUP') || (user.role === 'STUDENT' && proj.studentId === user.id)) && proj.likeCount > 0 && (
                <div className="flex items-center gap-1.5 text-accentRed text-xs font-semibold px-2 py-1 bg-accentRed/10 rounded-md">
                   <Heart size={14} fill="currentColor" /> {proj.likeCount}
                </div>
             )}

             {/* Startups uniquely see the Rate Project button */}
             {user.role === 'STARTUP' && (
                <button onClick={() => setSelectedProject(proj)} className="btn bg-bgSurface border border-borderColor hover:border-accentTeal text-textPrimary px-4 py-1.5 h-auto min-h-0 text-xs">
                   Rate Project
                </button>
             )}
          </div>
        </div>
      )) : (
         <div className="col-span-full text-center text-textMuted py-8">No student projects published yet.</div>
      )}
      
      {selectedProject && (
        <RatingModal 
          title={`Rating Project: ${selectedProject.title}`}
          onClose={() => setSelectedProject(null)}
          onSubmit={handleRatingSubmit}
        />
      )}

      {showPreviewModal && (
        <GithubPreviewModal 
          data={previewData}
          loading={previewLoading}
          error={previewError}
          onClose={() => setShowPreviewModal(false)}
        />
      )}
    </div>
  );
}
