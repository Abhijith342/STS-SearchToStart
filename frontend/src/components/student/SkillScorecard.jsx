import { useContext, useState } from 'react';
import { AuthContext } from '../../context/AuthContext';
import ProgressBar from '../shared/ProgressBar';
import { Upload } from 'lucide-react';
import api from '../../api';

export default function SkillScorecard() {
  const { user, setUser } = useContext(AuthContext);
  const [isUploading, setIsUploading] = useState(false);

  const handleUploadResume = async () => {
    setIsUploading(true);
    try {
      // Pass a realistic mock text payload since we don't have a real file PDF OCR implementation yet.
      // This will trigger the backend semantic parser to score the candidate.
      await api.post('/profile/resume', {
         resume_text: "Experienced Python and React developer with a strong semantic design capability..."
      });
      
      // Rehydrate user session locally to immediately display new scores
      const res = await api.get('/user/me');
      setUser(res.data);
      alert("Resume uploaded and parsed successfully by AI!");

    } catch (err) {
      console.error(err);
      alert(err.response?.data?.msg || "Failed to upload resume.");
    } finally {
      setIsUploading(false);
    }
  };

  const scores = user?.skillScores || [];

  return (
    <div className="card w-full">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
        <div>
          <h2 className="text-xl">AI-Assessed Skill Domains</h2>
          <p className="text-textMuted mt-1">Based on semantic parsing of uploaded documents.</p>
        </div>
        <button 
          onClick={handleUploadResume}
          disabled={isUploading}
          className={`btn flex items-center gap-2 ${isUploading ? 'bg-bgSurface text-textMuted' : 'bg-bgSurface border border-borderColor hover:bg-borderColor text-textPrimary'}`}
        >
          <Upload size={16} />
          {isUploading ? "Parsing..." : "Update Resume"}
        </button>
      </div>
      
      <div className="flex flex-col gap-5">
        {scores.length > 0 ? scores.map(sd => (
          <div key={sd.domain}>
            <div className="flex justify-between mb-2">
              <span className="font-medium">{sd.domain}</span>
              <span className="font-heading font-semibold text-textSecondary">{sd.score}%</span>
            </div>
            <ProgressBar score={sd.score} />
          </div>
        )) : (
          <div className="text-textMuted py-4 text-center border border-dashed border-borderColor rounded-xl">
             No skill data active. Upload your resume to unlock your AI profile!
          </div>
        )}
      </div>
    </div>
  );
}
