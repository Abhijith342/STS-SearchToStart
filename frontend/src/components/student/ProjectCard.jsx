import { useContext } from 'react';
import { AuthContext } from '../../context/AuthContext';
import TierBadge from '../shared/TierBadge';
import DomainTag from '../shared/DomainTag';

export default function ProjectCard({ project }) {
  const { user } = useContext(AuthContext);
  
  const studentScore = user.topScore;
  const isEligible = studentScore >= project.minScore;
  
  // Calculate width for indicator
  const barWidth = Math.min(100, (studentScore / project.minScore) * 100);

  return (
    <div className="card hover:shadow-lg hover:shadow-accentPurple/5 flex flex-col md:flex-row gap-6 items-start md:items-center">
      
      <div className="flex items-center gap-4 flex-1">
        <div className="w-12 h-12 rounded-xl bg-bgSurface flex items-center justify-center shrink-0 border border-borderColor">
          <span className="font-heading font-bold text-lg">{project.startup.charAt(0)}</span>
        </div>
        <div>
          <h3 className="text-lg leading-tight mb-1">{project.title}</h3>
          <p className="text-sm text-textSecondary">{project.startup}</p>
          <div className="flex gap-2 mt-3 flex-wrap">
            <TierBadge tier={project.tier} />
            <DomainTag domain={project.domain} />
          </div>
        </div>
      </div>

      <div className="flex-1 w-full md:max-w-xs xl:max-w-sm shrink-0">
        <div className="flex justify-between text-xs mb-1">
          <span className="text-textMuted">Match Indicator</span>
          <span className="font-semibold text-textSecondary">
            Score: <span className={isEligible ? "text-accentTeal" : "text-accentRed"}>{studentScore}</span> / {project.minScore}
          </span>
        </div>
        <div className="h-1.5 w-full bg-bgSurface rounded-full overflow-hidden">
          <div className={`h-full ${isEligible ? 'bg-accentTeal' : 'bg-accentRed'}`} style={{ width: `${barWidth}%` }}></div>
        </div>
      </div>

      <div className="shrink-0 group relative w-full md:w-auto">
        <button 
          disabled={!isEligible}
          className="btn w-full md:w-auto"
        >
          Apply Now
        </button>
        {!isEligible && (
          <div className="absolute top-[-40px] left-1/2 -translate-x-1/2 bg-bgCard border border-borderColor text-white text-xs px-2 py-1 rounded shadow-xl opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
            Your score does not meet the minimum requirement.
          </div>
        )}
      </div>

    </div>
  );
}
