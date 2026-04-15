import { useContext, useEffect, useState } from 'react';
import { AuthContext } from '../context/AuthContext';
import { ToastContext } from '../context/ToastContext';
import { Inbox } from 'lucide-react';
import api from '../api';
import ApplicationCard from '../components/startup/ApplicationCard';

export default function ManageApplications() {
  const { user } = useContext(AuthContext);
  const { error: showError } = useContext(ToastContext);
  const [apps, setApps] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchApps();
  }, []);

  const fetchApps = async () => {
    try {
      const res = await api.get('/applications');
      const activeApps = res.data.filter(app => app.status !== 'REJECTED');
      setApps(activeApps);
    } catch (err) {
      console.error(err);
      showError("Failed to load applications");
    } finally {
      setLoading(false);
    }
  };

  if (loading) return (
    <div className="flex flex-col items-center justify-center py-20 text-textMuted">
      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-accentTeal mb-4"></div>
      <p>Loading application pipeline...</p>
    </div>
  );

  return (
    <div className="max-w-4xl pb-20 fade-in">
      <div className="mb-10 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-accentBlue/10 rounded-lg">
            <Inbox className="text-accentBlue" size={28} />
          </div>
          <div>
            <h1 className="text-3xl font-heading">Manage Applications</h1>
            <p className="text-sm text-textMuted mt-1">Review inbound requests and view student portfolios</p>
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-6">
        {apps.length === 0 ? (
          <div className="card text-center py-16 text-textSecondary border-dashed">
            <Inbox className="mx-auto text-textMuted mb-4" size={40} opacity={0.3} />
            <p className="text-lg font-medium">No inbound applications yet</p>
            <p className="text-sm text-textMuted mt-1">New applications for your projects will appear here.</p>
          </div>
        ) : (
          apps.map(app => (
            <ApplicationCard key={app.id} app={app} />
          ))
        )}
      </div>
    </div>
  );
}
