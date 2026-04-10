import { useState, useEffect, useContext } from 'react';
import { ToastContext } from '../context/ToastContext';
import { Compass, CheckCircle2 } from 'lucide-react';
import api from '../api';
import TierBadge from '../components/student/TierBadge';

export default function BrowseProjects() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { success, error: showError } = useContext(ToastContext);

  // Tracking which applications have been successfully sent
  const [appliedIds, setAppliedIds] = useState(new Set());

  useEffect(() => {
    fetchProjects();
  }, []);

  const fetchProjects = async () => {
    try {
      const res = await api.get('/projects');
      setProjects(res.data);
    } catch (err) {
      console.error(err);
      setError("Failed to load projects.");
    } finally {
      setLoading(false);
    }
  };

  const handleApply = async (projectId) => {
    try {
      await api.post(`/projects/${projectId}/apply`);
      setAppliedIds(new Set(appliedIds).add(projectId));
      success("Application sent successfully!");
    } catch (err) {
      showError(err.response?.data?.msg || "Failed to submit application");
    }
  };

  if (loading) return <div className="text-textMuted py-10">Searching the ecosystem...</div>;

  return (
    <div className="max-w-6xl pb-20">
      <div className="mb-8 flex items-center gap-3">
        <Compass className="text-accentPurple" size={28} />
        <h1 className="text-3xl font-heading">Explore Opportunities</h1>
      </div>

      {error && <div className="text-accentRed mb-4">{error}</div>}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {projects.map((proj) => (
          <div key={proj.id} className="card flex flex-col justify-between group hover:border-accentPurple/50 transition-colors">
            <div>
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="text-xl font-heading font-semibold leading-tight mb-1">{proj.title}</h3>
                  <p className="text-textSecondary">{proj.startup}</p>
                </div>
                <TierBadge tier={proj.tier} />
              </div>
              
              <p className="text-sm text-textPrimary mb-6 line-clamp-3">{proj.description}</p>
              
              <div className="flex flex-wrap gap-2 mb-6">
                <span className="text-xs bg-bgSurface px-3 py-1 rounded-full border border-borderColor text-textMuted font-medium">Domain: {proj.domain}</span>
                <span className="text-xs bg-bgSurface px-3 py-1 rounded-full border border-borderColor text-accentTeal font-bold">Min AI Score: {proj.minScore}</span>
              </div>
            </div>

            <div className="pt-4 border-t border-borderColor">
              <button 
                onClick={() => handleApply(proj.id)}
                disabled={appliedIds.has(proj.id)}
                className={`w-full py-2.5 rounded-lg text-sm font-bold tracking-wide transition-all ${
                  appliedIds.has(proj.id) 
                    ? 'bg-accentTeal/10 text-accentTeal flex items-center justify-center gap-2 cursor-default'
                    : 'bg-accentPurple hover:bg-accentPurple/90 text-white shadow-lg shadow-accentPurple/20'
                }`}
              >
                {appliedIds.has(proj.id) ? <><CheckCircle2 size={16} /> Application Sent</> : 'Apply with AI Profile'}
              </button>
            </div>
          </div>
        ))}
        {projects.length === 0 && <div className="col-span-2 text-center text-textMuted py-12">No active projects matching criteria.</div>}
      </div>
    </div>
  );
}
