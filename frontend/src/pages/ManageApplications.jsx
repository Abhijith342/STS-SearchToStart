import { useContext, useEffect, useState } from 'react';
import { AuthContext } from '../context/AuthContext';
import { ToastContext } from '../context/ToastContext';
import { Inbox, CheckCircle2, XCircle } from 'lucide-react';
import api from '../api';

export default function ManageApplications() {
  const { user } = useContext(AuthContext);
  const { success, error: showError } = useContext(ToastContext);
  const [apps, setApps] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchApps();
  }, []);

  const fetchApps = async () => {
    try {
      const res = await api.get('/applications');
      setApps(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const processApplication = async (appId, action) => {
    try {
      const payload = action === 'reject' ? { reason: 'SKILL_GAP' } : {};
      await api.post(`/applications/${appId}/${action}`, payload);
      // Optimistic update
      setApps(prevApps => prevApps.map(a => a.id === appId ? { ...a, status: action === 'accept' ? 'ACCEPTED' : 'REJECTED' } : a));
      success(`Application ${action === 'accept' ? 'accepted' : 'declined'} successfully`);
    } catch (err) {
      console.error(err);
      showError(err.response?.data?.msg || "Failed to process application");
    }
  };

  if (loading) return <div className="text-textMuted py-10">Loading application pipeline...</div>;

  return (
    <div className="max-w-4xl pb-20">
      <div className="mb-8 flex items-center gap-3">
        <Inbox className="text-accentBlue" size={28} />
        <h1 className="text-3xl font-heading">Manage Applications</h1>
      </div>

      <div className="flex flex-col gap-4">
        {apps.length === 0 ? (
          <div className="card text-center py-12 text-textSecondary">You have no inbound applications currently.</div>
        ) : apps.map(app => (
          <div key={app.id} className="card flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            
            <div className="flex items-center gap-4">
              <div>
                <h3 className="text-lg font-medium leading-tight mb-1">{app.studentName}</h3>
                <div className="flex gap-3 text-xs text-textMuted">
                  <span className="flex items-center gap-1.5"><span className="text-accentTeal font-bold">Top Score:</span> {app.topDomain} ({app.topScore})</span>
                  <span>|</span>
                  <span>Applied: {app.date}</span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3 w-full md:w-auto mt-2 md:mt-0 pt-3 md:pt-0 border-t border-borderColor md:border-transparent">
               
               {app.status === 'PENDING' ? (
                 <>
                   <button 
                     onClick={() => processApplication(app.id, 'reject')}
                     className="flex-1 md:flex-none btn bg-transparent hover:bg-accentRed/10 text-accentRed hover:text-accentRed border-transparent py-1.5 px-3 flex items-center gap-2 text-sm"
                   >
                     <XCircle size={16} /> Decline
                   </button>
                   <button 
                     onClick={() => processApplication(app.id, 'accept')}
                     className="flex-1 md:flex-none btn bg-accentTeal/10 hover:bg-accentTeal text-accentTeal hover:text-bgPrimary border-transparent hover:border-transparent py-1.5 px-3 flex items-center gap-2 text-sm"
                   >
                     <CheckCircle2 size={16} /> Accept Contact
                   </button>
                 </>
               ) : (
                 <span className={`px-3 py-1 rounded text-xs font-bold font-body ${app.status === 'ACCEPTED' ? 'text-accentTeal bg-accentTeal/10' : 'text-accentRed bg-accentRed/10'}`}>
                    {app.status}
                 </span>
               )}
            </div>

          </div>
        ))}
      </div>
    </div>
  );
}
