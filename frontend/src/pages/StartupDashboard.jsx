import { useContext, useEffect, useState } from 'react';
import { AuthContext } from '../context/AuthContext';
import { ToastContext } from '../context/ToastContext';
import ApplicationCard from '../components/startup/ApplicationCard';
import VerificationPendingScreen from '../components/startup/VerificationPendingScreen';
import { Link } from 'react-router-dom';
import { Star } from 'lucide-react';
import api from '../api';
export default function StartupDashboard() {
  const { user, setUser } = useContext(AuthContext);
  const { success, error: showError } = useContext(ToastContext);
  const [apps, setApps] = useState([]);
  const [myProjects, setMyProjects] = useState([]);
  const [loadingProjects, setLoadingProjects] = useState(true);

  useEffect(() => {
    // Only fetch apps if verified
    if (!user.isVerified) return;
    
    const loadApps = async () => {
      try {
        const res = await api.get('/applications');
        setApps(res.data);
      } catch (err) {
        console.error(err);
      }
    };
    
    const loadMyProjects = async () => {
      try {
        const res = await api.get('/startup/my-projects');
        setMyProjects(res.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoadingProjects(false);
      }
    };

    loadApps();
    loadMyProjects();
  }, [user.isVerified]);

  const handleToggleActive = async (projectId) => {
    try {
      const res = await api.post(`/startup/projects/${projectId}/toggle-active`);
      success(res.data.msg);
      
      // Update local state
      setMyProjects(prev => prev.map(p => 
        p.id === projectId ? { ...p, is_active: res.data.is_active } : p
      ));

      // Refresh user info to update global activeProjectsCount
      const userRes = await api.get('/user/me');
      setUser(userRes.data);
    } catch (err) {
      showError(err.response?.data?.msg || "Failed to update project status");
    }
  };

  // If startup is not verified, show the verification pending screen
  if (!user.isVerified) {
    return <VerificationPendingScreen />;
  }

  const activeProjectsCount = user.activeProjectsCount || 0;
  const capacityPercent = (activeProjectsCount / (user.tierLimit || 1)) * 100;

  return (
    <div className="flex flex-col gap-10 pb-20">
      
      {/* Metric Cards Grid */}
      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        
        <div className="card">
          <h3 className="text-textSecondary text-sm uppercase tracking-widest mb-4 font-body font-normal">Account Status</h3>
          <div className="inline-flex items-center px-4 py-2 rounded-full font-heading font-medium text-sm bg-accentTeal/20 text-accentTeal">
            VERIFIED STARTUP
          </div>
        </div>

        <div className="card">
          <h3 className="text-textSecondary text-sm uppercase tracking-widest mb-2 font-body font-normal">Active Projects</h3>
          <div className="text-[48px] font-heading font-semibold leading-none mb-4">{activeProjectsCount} <span className="text-2xl text-textMuted font-medium">/ {user.tierLimit}</span></div>
          <div className="h-1.5 w-full bg-borderColor rounded-full overflow-hidden">
            <div className={`h-full ${capacityPercent >= 100 ? 'bg-accentRed' : 'bg-accentPurple'}`} style={{ width: `${capacityPercent}%` }}></div>
          </div>
        </div>

        <div className="card flex flex-col justify-between">
          <div>
            <h3 className="text-textSecondary text-sm uppercase tracking-widest mb-2 font-body font-normal">Applications</h3>
            <div className="text-[48px] font-heading font-semibold leading-none mb-2">{apps.length}</div>
          </div>
          <Link to="/applications" className="text-accentPurple text-sm font-medium hover:underline w-fit">View All Applications</Link>
        </div>

        <div className="card">
          <h3 className="text-textSecondary text-sm uppercase tracking-widest mb-2 font-body font-normal">Reputation</h3>
          <div className="flex items-center gap-2 mb-2">
            <div className="text-[48px] font-heading font-semibold leading-none">{user.reputation}</div>
            <Star size={32} className="text-accentAmber fill-accentAmber" />
          </div>
          <p className="text-sm text-textMuted">Platform ranking out of 5</p>
        </div>

      </section>

      {/* Projects Management Section */}
      <section>
        <div className="flex justify-between items-end mb-6">
          <h2 className="text-2xl font-heading">Your Projects</h2>
          <Link to="/post-project" className="text-accentTeal text-sm font-medium hover:underline">Post New Project</Link>
        </div>
        <div className="card overflow-hidden p-0">
          {loadingProjects ? (
            <div className="p-8 text-center text-textMuted italic">Loading your projects...</div>
          ) : myProjects.length === 0 ? (
            <div className="p-10 text-center flex flex-col items-center gap-4">
               <p className="text-textMuted italic">You haven't posted any projects yet.</p>
               <Link to="/post-project" className="btn bg-accentTeal text-bgPrimary font-bold">Launch First Project</Link>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-bgSurface/50 text-textMuted text-xs uppercase tracking-wider">
                  <tr>
                    <th className="px-6 py-4 font-semibold">Project Title</th>
                    <th className="px-6 py-4 font-semibold">Status</th>
                    <th className="px-6 py-4 font-semibold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-borderColor/50">
                  {myProjects.map(proj => (
                    <tr key={proj.id} className="hover:bg-bgSurface/20 transition-colors">
                      <td className="px-6 py-4">
                        <div className="font-medium text-textPrimary">{proj.title}</div>
                        <div className="text-xs text-textMuted truncate max-w-[300px]">{proj.description}</div>
                      </td>
                      <td className="px-6 py-4">
                        {proj.is_active ? (
                          <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold bg-accentTeal/10 text-accentTeal border border-accentTeal/20">ACTIVE</span>
                        ) : (
                          <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold bg-textMuted/10 text-textMuted border border-borderColor">INACTIVE</span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button 
                          onClick={() => handleToggleActive(proj.id)}
                          className={`text-xs font-bold px-3 py-1.5 rounded transition-all ${proj.is_active ? 'text-accentRed hover:bg-accentRed/10' : 'text-accentTeal hover:bg-accentTeal/10'}`}
                        >
                          {proj.is_active ? 'Archive' : 'Activate'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>

      {/* Applications Received Section */}
      <section>
        <div className="flex justify-between items-end mb-6">
          <h2 className="text-2xl">Incoming Applications</h2>
        </div>
        <div className="flex flex-col gap-4">
          {apps.filter(app => (app.status || 'PENDING') === 'PENDING').map(app => (
            <ApplicationCard key={app.id} app={app} />
          ))}
          {apps.filter(app => (app.status || 'PENDING') === 'PENDING').length === 0 && (
            <div className="text-center py-10 bg-bgSurface/50 rounded-xl border border-dashed border-borderColor">
              <p className="text-sm text-textMuted italic">No new applications at the moment.</p>
            </div>
          )}
        </div>
      </section>

    </div>
  );
}
