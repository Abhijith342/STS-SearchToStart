import { useContext, useEffect, useState } from 'react';
import { AuthContext } from '../context/AuthContext';
import { skillDomains } from '../mockData'; // Sticking to mock for the specific skill list UI since the backend only calculates topScore currently
import SkillScorecard from '../components/student/SkillScorecard';
import ProjectCard from '../components/student/ProjectCard';
import { Link } from 'react-router-dom';
import api from '../api';

export default function StudentDashboard() {
  const { user } = useContext(AuthContext);
  const [projects, setProjects] = useState([]);
  
  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const projRes = await api.get('/projects');
        setProjects(projRes.data);
      } catch (err) {
         console.error("Dashboard Fetch Error", err);
      }
    };
    fetchDashboardData();
  }, []);

  const currentYear = new Date().getFullYear();
  const isAlumni = user.gradYear && user.gradYear < currentYear;

  return (
    <div className="flex flex-col gap-10 pb-20">
      
      {isAlumni && (
        <div className="bg-accentAmber/10 border-l-4 border-accentAmber p-4 flex flex-col sm:flex-row justify-between items-center rounded-r-lg gap-4">
          <p className="text-accentAmber font-medium text-sm">
            Your graduation year has passed. Update your profile to switch to Alumni access or your account will be archived in 30 days.
          </p>
          <Link to="/profile" className="btn bg-accentAmber text-bgPrimary hover:bg-accentAmber/80 shrink-0">Update Profile</Link>
        </div>
      )}

      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div className="card flex items-center justify-between">
          <div>
            <h3 className="text-textSecondary text-sm uppercase tracking-widest mb-2 font-body font-normal">Completeness</h3>
            <div className="text-[48px] font-heading font-semibold leading-none">{user.completeness}%</div>
          </div>
          <div className="w-16 h-16 rounded-full border-4 border-borderColor relative flex items-center justify-center">
             <svg className="absolute inset-0 w-full h-full transform -rotate-90">
                <circle cx="30" cy="30" r="28" stroke="var(--accent-purple)" strokeWidth="4" fill="none" strokeDasharray="175" strokeDashoffset={175 - (175 * user.completeness) / 100} className="transition-all duration-1000" />
             </svg>
          </div>
        </div>

        <div className="card">
          <h3 className="text-textSecondary text-sm uppercase tracking-widest mb-2 font-body font-normal">AI Top Domain</h3>
          <div className="text-[48px] font-heading font-semibold leading-none mb-2">{user.topScore}</div>
          <p className="text-sm text-textPrimary mb-3">{user.topDomain}</p>
          <div className="flex gap-1 h-1.5 w-full bg-borderColor rounded-full overflow-hidden">
            <div className="h-full bg-accentTeal w-1/3"></div>
            <div className="h-full bg-accentAmber w-1/3"></div>
            <div className="h-full bg-accentTeal w-1/3 text-transparent"></div>
          </div>
        </div>

        <div className="card">
          <h3 className="text-textSecondary text-sm uppercase tracking-widest mb-2 font-body font-normal">Active Applications</h3>
          <div className="text-[48px] font-heading font-semibold leading-none mb-4">1</div>
          <div className="flex items-center gap-3 text-xs text-textMuted">
             <span className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-accentAmber"></div> 1 Pending</span>
             <span className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-accentBlue"></div> 0 Reviewing</span>
             <span className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-accentTeal"></div> 0 Accepted</span>
          </div>
        </div>
      </section>

      <section>
        <SkillScorecard />
      </section>

    </div>
  );
}
