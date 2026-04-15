import { useEffect, useState, useContext } from 'react';
import { ToastContext } from '../context/ToastContext';
import { ShieldCheck, Building2, Globe, Users, Calendar, ShieldAlert, ShieldX } from 'lucide-react';
import api from '../api';

export default function AdminStartups() {
  const [startups, setStartups] = useState([]);
  const [loading, setLoading] = useState(true);
  const { error: showError } = useContext(ToastContext);

  useEffect(() => {
    fetchStartups();
  }, []);

  const fetchStartups = async () => {
    try {
      const res = await api.get('/admin/startups');
      setStartups(res.data);
    } catch (err) {
      showError(err.response?.data?.msg || "Failed to fetch startups");
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'VERIFIED':
        return <span className="flex items-center gap-1 text-xs bg-accentTeal/20 text-accentTeal px-2 py-1 rounded-full font-medium"><ShieldCheck size={12} /> Verified</span>;
      case 'PENDING':
        return <span className="flex items-center gap-1 text-xs bg-accentAmber/20 text-accentAmber px-2 py-1 rounded-full font-medium"><ShieldAlert size={12} /> Pending</span>;
      case 'REJECTED':
        return <span className="flex items-center gap-1 text-xs bg-accentRed/20 text-accentRed px-2 py-1 rounded-full font-medium"><ShieldX size={12} /> Rejected</span>;
      default:
        return <span className="flex items-center gap-1 text-xs bg-textMuted/20 text-textMuted px-2 py-1 rounded-full font-medium">Unverified</span>;
    }
  };

  return (
    <div className="max-w-6xl mx-auto flex flex-col gap-8 pb-20">
      <div>
        <h1 className="text-3xl font-heading mb-2 text-accentPurple flex items-center gap-3">
          <Building2 size={32} />
          Startup Management
        </h1>
        <p className="text-textSecondary">Monitor and manage all startup profiles and their verification status.</p>
      </div>

      <div className="card overflow-hidden">
        <div className="flex items-center gap-2 mb-6 border-b border-borderColor pb-3">
          <h2 className="text-xl font-heading">All Startups</h2>
          <span className="ml-auto text-xs bg-accentPurple/20 text-accentPurple px-2.5 py-1 rounded-full font-medium">
            {startups.length} Total
          </span>
        </div>

        {loading ? (
          <div className="py-20 text-center text-textMuted animate-pulse">Loading startup database...</div>
        ) : startups.length === 0 ? (
          <div className="py-20 text-center text-textMuted italic">No startups registered yet.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-borderColor text-textMuted text-sm">
                  <th className="py-4 px-4 font-semibold">Company Name</th>
                  <th className="py-4 px-4 font-semibold">Status & Tier</th>
                  <th className="py-4 px-4 font-semibold">Domain</th>
                  <th className="py-4 px-4 font-semibold">Team Size</th>
                  <th className="py-4 px-4 font-semibold">Joined</th>
                </tr>
              </thead>
              <tbody>
                {startups.map((startup) => (
                  <tr key={startup.userId} className="border-b border-borderColor/50 hover:bg-bgCard/30 transition-colors group">
                    <td className="py-5 px-4">
                      <div className="flex flex-col">
                        <span className="font-semibold text-textPrimary group-hover:text-accentPurple transition-colors">{startup.companyName}</span>
                        <span className="text-xs text-textMuted">{startup.email}</span>
                      </div>
                    </td>
                    <td className="py-5 px-4">
                      <div className="flex flex-col gap-1.5">
                        {getStatusBadge(startup.verificationStatus)}
                        {startup.tier && (
                          <span className="text-[10px] uppercase tracking-wider text-textMuted font-bold pl-1">
                            {startup.tier} Tier
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="py-5 px-4">
                      <div className="flex items-center gap-1.5 text-textSecondary text-sm">
                        <Globe size={14} className="text-accentBlue" />
                        {startup.domain || 'N/A'}
                      </div>
                    </td>
                    <td className="py-5 px-4">
                      <div className="flex items-center gap-1.5 text-textSecondary text-sm">
                        <Users size={14} className="text-accentPurple" />
                        {startup.teamSize} employees
                      </div>
                    </td>
                    <td className="py-5 px-4 font-mono text-xs text-textMuted">
                      <div className="flex items-center gap-1.5">
                        <Calendar size={13} />
                        {startup.registrationDate}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
