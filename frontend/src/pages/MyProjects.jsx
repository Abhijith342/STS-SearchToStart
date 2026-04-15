import { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { ToastContext } from '../context/ToastContext';
import { FolderKanban, PlusCircle, Globe, GitBranch } from 'lucide-react';
import api from '../api';
import StudentProjectFeed from '../components/startup/StudentProjectFeed';
import GithubPreviewModal from '../components/shared/GithubPreviewModal';

export default function MyProjects() {
  const { user } = useContext(AuthContext);
  const { success, error: showError } = useContext(ToastContext);
  
  const [activeTab, setActiveTab] = useState('portfolio'); // 'portfolio' | 'community'
  
  const [myProjects, setMyProjects] = useState([]);
  
  // Form State
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [techStack, setTechStack] = useState('');
  const [link, setLink] = useState('');
  const [isPosting, setIsPosting] = useState(false);

  // GitHub Preview State
  const [previewData, setPreviewData] = useState(null);
  const [previewLoading, setPreviewLoading] = useState(false);
  const [previewError, setPreviewError] = useState(null);
  const [showPreviewModal, setShowPreviewModal] = useState(false);

  useEffect(() => {
    if (activeTab === 'portfolio') {
      fetchMyProjects();
    }
  }, [activeTab]);

  const fetchMyProjects = async () => {
    try {
      const res = await api.get('/student-projects/me');
      setMyProjects(res.data);
    } catch (err) {
      console.error(err);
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

  const handlePostProject = async (e) => {
    e.preventDefault();
    setIsPosting(true);

    try {
      await api.post('/student-projects', { 
        title, 
        description, 
        tech_stack: techStack, 
        link 
      });
      success("Project portfolio published successfully!");
      setTitle('');
      setDescription('');
      setTechStack('');
      setLink('');
      fetchMyProjects();
    } catch (err) {
      showError(err.response?.data?.msg || "Failed to publish project.");
    } finally {
      setIsPosting(false);
    }
  };

  return (
    <div className="max-w-4xl pb-20 fade-in delay-2">
      <div className="mb-8 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <FolderKanban className="text-accentBlue" size={28} />
          <h1 className="text-3xl font-heading">Student Projects</h1>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-borderColor mb-8 gap-6">
        <button 
          className={`pb-3 text-sm font-bold transition-colors border-b-2 ${activeTab === 'portfolio' ? 'border-accentBlue text-white' : 'border-transparent text-textSecondary hover:text-white'}`}
          onClick={() => setActiveTab('portfolio')}
        >
          My Portfolio
        </button>
        <button 
          className={`pb-3 text-sm font-bold transition-colors border-b-2 flex items-center gap-2 ${activeTab === 'community' ? 'border-accentBlue text-white' : 'border-transparent text-textSecondary hover:text-white'}`}
          onClick={() => setActiveTab('community')}
        >
          <Globe size={16} /> Community Projects
        </button>
      </div>

      {activeTab === 'portfolio' ? (
        <>
          {/* Post Project Form */}
          <div className="card mb-10 border-accentBlue/30">
            <h2 className="text-xl font-heading mb-4 flex items-center gap-2">
               <PlusCircle size={20} className="text-accentBlue"/> Add Project to Portfolio
            </h2>
             
            <form onSubmit={handlePostProject} className="flex flex-col gap-4">
                <div>
                  <label className="block text-sm font-medium text-textSecondary mb-2">Project Title</label>
                  <input 
                    required type="text"
                    value={title} onChange={e => setTitle(e.target.value)}
                    className="w-full bg-bgSurface border border-borderColor rounded-lg px-4 py-2 text-white focus:outline-none focus:border-accentBlue transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-textSecondary mb-2">Description</label>
                  <textarea 
                    required rows={2}
                    value={description} onChange={e => setDescription(e.target.value)}
                    className="w-full bg-bgSurface border border-borderColor rounded-lg px-4 py-2 text-white focus:outline-none focus:border-accentBlue transition-colors resize-y"
                  />
                </div>
                <div className="flex gap-4">
                  <div className="flex-1">
                    <label className="block text-sm font-medium text-textSecondary mb-2">Tech Stack (comma separated)</label>
                    <input 
                      required type="text" placeholder="React, Node.js, Python"
                      value={techStack} onChange={e => setTechStack(e.target.value)}
                      className="w-full bg-bgSurface border border-borderColor rounded-lg px-4 py-2 text-white focus:outline-none focus:border-accentBlue transition-colors"
                    />
                  </div>
                  <div className="flex-1">
                    <label className="block text-sm font-medium text-textSecondary mb-2">GitHub / Demo Link</label>
                    <input 
                      type="url" placeholder="https://github.com/..."
                      value={link} onChange={e => setLink(e.target.value)}
                      className="w-full bg-bgSurface border border-borderColor rounded-lg px-4 py-2 text-white focus:outline-none focus:border-accentBlue transition-colors"
                    />
                  </div>
                </div>
                
                <div className="flex justify-end mt-2 pt-4 border-t border-borderColor">
                   <button type="submit" disabled={isPosting || !title.trim()} className="btn bg-accentBlue hover:bg-[#2088ff] text-white border-transparent">
                      {isPosting ? "Publishing..." : "Add to Portfolio"}
                   </button>
                </div>
            </form>
          </div>

          {/* List of my projects */}
          <h2 className="text-xl font-heading mb-4">My Published Projects</h2>
          <div className="flex flex-col gap-4">
             {myProjects.map(proj => (
                <div key={proj.id} className="card py-5 flex flex-col items-start gap-3 border-l-4 border-l-accentBlue">
                   <div>
                      <h3 className="text-lg leading-tight mb-1 font-bold">{proj.title}</h3>
                      <p className="text-sm text-textPrimary leading-relaxed">{proj.description}</p>
                   </div>
                   <div className="flex flex-wrap gap-2 mt-2">
                     {proj.techStack.map(ts => (
                        <span key={ts} className="text-xs text-textMuted bg-bgSurface px-2 py-0.5 rounded border border-borderColor">{ts.trim()}</span>
                     ))}
                   </div>
                   {/* Protected GitHub Preview Button */}
                   <button 
                     onClick={() => handleOpenGithubPreview(proj.id)}
                     className="flex items-center gap-2 px-3 py-1.5 bg-bgSurface hover:bg-borderColor/20 rounded-md text-accentBlue transition-colors border border-accentBlue/20 hover:border-accentBlue/50 text-xs font-medium mt-2"
                   >
                     <GitBranch size={16} />
                     <span>View GitHub Preview</span>
                   </button>
                </div>
             ))}
             {myProjects.length === 0 && (
                <div className="text-textMuted text-center py-8 border border-dashed border-borderColor rounded-xl">
                   No projects added to your portfolio yet.
                </div>
             )}
          </div>
        </>
      ) : (
        <section>
           <StudentProjectFeed />
        </section>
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
