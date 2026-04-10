import { useContext, useEffect, useState } from 'react';
import { AuthContext } from '../context/AuthContext';
import ApplicationCard from '../components/startup/ApplicationCard';
import VerificationPendingScreen from '../components/startup/VerificationPendingScreen';
import { Link } from 'react-router-dom';
import { Star } from 'lucide-react';
import api from '../api';

export default function StartupDashboard() {
  const { user } = useContext(AuthContext);
  const [apps, setApps] = useState([]);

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
    loadApps();
  }, [user.isVerified]);

  // If startup is not verified, show the verification pending screen
  if (!user.isVerified) {
    return <VerificationPendingScreen />;
  }

  const activeProjects = 1; // Assuming we fetch this later
  const capacityPercent = (activeProjects / (user.tierLimit || 1)) * 100;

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
          <div className="text-[48px] font-heading font-semibold leading-none mb-4">{activeProjects} <span className="text-2xl text-textMuted font-medium">/ {user.tierLimit}</span></div>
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
