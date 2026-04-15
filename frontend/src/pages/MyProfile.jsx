import { useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { ToastContext } from '../context/ToastContext';
import { UploadCloud, CheckCircle2, AlertCircle, TrendingUp, ShieldCheck } from 'lucide-react';
import api from '../api';
import { domainsList } from '../mockData';

export default function MyProfile() {
  const { user, setUser } = useContext(AuthContext);
  const { success, error: showError } = useContext(ToastContext);
  
  const [studentName, setStudentName] = useState(user.name || '');
  const [phone, setPhone] = useState(user.phone || '');

  const [gradYear, setGradYear] = useState(user.gradYear || 2024);
  const [selectedInterests, setSelectedInterests] = useState(user.interests || []);

  const [companyName, setCompanyName] = useState(user.name || '');
  const [foundedYear, setFoundedYear] = useState(user.foundedYear || 2020);
  const [teamSize, setTeamSize] = useState(user.teamSize || 1);
  const [startupDomain, setStartupDomain] = useState(user.domain || '');

  const [isSaving, setIsSaving] = useState(false);

  const handleSaveProfile = async () => {
    setIsSaving(true);
    try {
      const payload = user.role === 'STARTUP' 
        ? { companyName, foundedYear, teamSize, domain: startupDomain } 
        : { name: studentName, phone, gradYear, interests: selectedInterests };
        
      await api.put('/user/profile', payload);
      // Re-fetch to update global user session state so subsequent navigation reflects changes
      const res = await api.get('/user/me');
      setUser(res.data);
      
      success("Profile saved successfully!");
    } catch (err) {
      showError(err.response?.data?.msg || "Failed to save profile");
    } finally {
      setIsSaving(false);
    }
  };
  
  const [isVerifying, setIsVerifying] = useState(false);
  const handleVerifyStartup = async () => {
    setIsVerifying(true);
    try {
      await api.post('/user/verify-startup');
      const res = await api.get('/user/me');
      setUser(res.data);
      success("Verified successfully!");
    } catch (err) {
      showError(err.response?.data?.msg || "Failed to verify startup");
    } finally {
      setIsVerifying(false);
    }
  };

  const [isUploading, setIsUploading] = useState(false);
  const [scoresResult, setScoresResult] = useState(user.skillScores || null);

  const handleResumeUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setIsUploading(true);
    try {
      // Pass a dummy text to trigger the mock AI parser in backend
      const res = await api.post('/profile/resume', { resume_text: file.name + ' content mock' });
      setScoresResult(res.data.scores);
      success("Resume successfully verified and scored by AI!");
    } catch (err) {
      showError(err.response?.data?.msg || "Failed to process resume");
    } finally {
      setIsUploading(false);
      e.target.value = null; // Reset input
    }
  };

  const toggleInterest = (domain) => {
    if (selectedInterests.includes(domain)) {
      setSelectedInterests(selectedInterests.filter(d => d !== domain));
    } else {
      setSelectedInterests([...selectedInterests, domain]);
    }
  };

  const years = Array.from({length: 6}, (_, i) => new Date().getFullYear() + i - 1); // Current year - 1 to +4

  if (user.role === 'STARTUP') {
    return (
      <div className="max-w-3xl mx-auto flex flex-col gap-8 pb-20">
        <div>
          <h1 className="text-3xl font-heading mb-2">Startup Profile</h1>
          <p className="text-textSecondary">Manage your company presence, domain, and size metrics.</p>
        </div>

        <section className="card flex flex-col gap-5">
          <h2 className="text-xl mb-2 border-b border-borderColor pb-2">Company Information</h2>
          <div>
            <label className="block text-sm text-textSecondary mb-2 font-medium">Company Name</label>
            <input 
              type="text" 
              className="bg-bgSurface border border-borderColor rounded-lg px-4 py-2.5 text-textPrimary outline-none focus:border-accentPurple w-full"
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
            />
          </div>
          <div className="flex flex-col md:flex-row gap-5">
             <div className="flex-1">
               <label className="block text-sm text-textSecondary mb-2 font-medium">Founded Year</label>
               <input 
                 type="number" 
                 className="bg-bgSurface border border-borderColor rounded-lg px-4 py-2.5 text-textPrimary outline-none focus:border-accentPurple w-full"
                 value={foundedYear}
                 onChange={(e) => setFoundedYear(parseInt(e.target.value))}
               />
             </div>
             <div className="flex-1">
               <label className="block text-sm text-textSecondary mb-2 font-medium">Team Size</label>
               <input 
                 type="number" 
                 className="bg-bgSurface border border-borderColor rounded-lg px-4 py-2.5 text-textPrimary outline-none focus:border-accentPurple w-full"
                 value={teamSize}
                 onChange={(e) => setTeamSize(parseInt(e.target.value))}
               />
             </div>
          </div>
          <div>
             <label className="block text-sm text-textSecondary mb-2 font-medium">Primary Domain</label>
             <select 
               className="bg-bgSurface border border-borderColor rounded-lg px-4 py-2.5 text-textPrimary outline-none focus:border-accentPurple w-full"
               value={startupDomain}
               onChange={(e) => setStartupDomain(e.target.value)}
             >
               <option value="">Select Domain</option>
               {domainsList.map(d => <option key={d} value={d}>{d}</option>)}
             </select>
          </div>
        </section>

        {/* Verification Status */}
        {user.isVerified ? (
          <section className="card bg-accentTeal/5 border-accentTeal/20">
            <h2 className="text-xl mb-4 border-b border-borderColor pb-2 flex items-center gap-2">
               <TrendingUp className="text-accentTeal" size={20}/> 
               <span className="text-accentTeal font-bold">Verified Startup Status Active</span>
            </h2>
            <div className="flex items-center gap-4">
              <ShieldCheck className="text-accentTeal shrink-0" size={40} />
              <div className="flex-1">
                 <p className="text-sm text-textSecondary leading-tight mb-2">
                   Your Startup is verified and currently placed in the <strong className="text-accentTeal">{user.tier}</strong> Tier.
                 </p>
                 
                 {/* Capacity Meter */}
                 <div className="bg-bgCard/50 border border-borderColor/30 rounded-lg p-3 mt-2">
                    <div className="flex justify-between items-center mb-1.5">
                      <span className="text-xs font-semibold text-textSecondary uppercase tracking-wider">Project Capacity</span>
                      <span className="text-xs font-bold text-accentTeal">{user.activeProjectsCount} / {user.tierLimit} Projects</span>
                    </div>
                    <div className="w-full bg-bgPrimary rounded-full h-1.5 overflow-hidden">
                      <div 
                        className="bg-accentTeal h-full rounded-full transition-all duration-500" 
                        style={{ width: `${(user.activeProjectsCount / user.tierLimit) * 100}%` }}
                      ></div>
                    </div>
                    <p className="text-[10px] text-textMuted mt-1.5">
                      {user.activeProjectsCount >= user.tierLimit 
                        ? "Capacity reached. Archive old projects to post new ones." 
                        : `You can post ${user.tierLimit - user.activeProjectsCount} more projects.`}
                    </p>
                 </div>
              </div>
            </div>
          </section>
        ) : (
          <section className="card bg-accentAmber/5 border-accentAmber/20">
            <h2 className="text-xl mb-4 border-b border-borderColor pb-2 flex items-center gap-2">
               <AlertCircle className="text-accentAmber" size={20}/> Account Verification Required
            </h2>
            <p className="text-sm text-textSecondary mb-4">
              Your startup is currently <strong>unverified</strong>. You must verify your organization to post projects and interact with students.
            </p>
            <button 
              onClick={handleVerifyStartup}
              disabled={isVerifying}
              className="btn bg-accentAmber text-bgPrimary hover:bg-accentAmber/80 font-bold px-6 py-2"
            >
              {isVerifying ? "Verifying..." : "Verify Startup Now"}
            </button>
          </section>
        )}

        <div className="flex justify-end pt-4 border-t border-borderColor">
          <button 
            onClick={handleSaveProfile}
            disabled={isSaving}
            className="btn bg-accentPurple hover:bg-[#a975ff] text-white disabled:opacity-50 min-w-[150px]"
          >
            {isSaving ? "Saving..." : "Save Startup Profile"}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto flex flex-col gap-8 pb-20">
      <div>
        <h1 className="text-3xl font-heading mb-2">My Profile</h1>
        <p className="text-textSecondary">Manage your identity, visibility, and AI skill verification.</p>
      </div>

      {/* Personal Information */}
      <section className="card">
         <h2 className="text-xl mb-4 border-b border-borderColor pb-2">Personal Information</h2>
         <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="block text-sm text-textSecondary mb-2 font-medium">Full Name</label>
              <input 
                type="text" 
                className="bg-bgSurface border border-borderColor rounded-lg px-4 py-2.5 text-textPrimary outline-none focus:border-accentPurple w-full"
                value={studentName}
                onChange={(e) => setStudentName(e.target.value)}
                placeholder="Enter your full name"
              />
            </div>
            <div>
              <label className="block text-sm text-textSecondary mb-2 font-medium">Phone Number</label>
              <input 
                type="text" 
                className="bg-bgSurface border border-borderColor rounded-lg px-4 py-2.5 text-textPrimary outline-none focus:border-accentPurple w-full"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="Enter your phone number"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm text-textSecondary mb-2 font-medium">Email Address (Read-only)</label>
              <input 
                type="email" 
                className="bg-bgSurface/50 border border-borderColor rounded-lg px-4 py-2.5 text-textMuted outline-none cursor-not-allowed w-full"
                value={user.email}
                readOnly
              />
            </div>
         </div>
      </section>

      {/* AI Resume Verification */}
      <section className="card border-accentTeal/30">
        <h2 className="text-xl mb-4 border-b border-borderColor pb-2 flex items-center gap-2">
           <AlertCircle className="text-accentTeal" size={20}/> AI Skill Verification
        </h2>
        <p className="text-sm text-textSecondary mb-6">
           Upload your latest resume. Our AI will automatically parse it and assign skill scores across domains. 
           Startups require a minimum score to accept applications.
        </p>

        <div className="flex flex-col md:flex-row gap-6 items-start">
           <div className="flex-1 w-full border-2 border-dashed border-borderColor rounded-xl p-8 flex flex-col items-center justify-center text-center bg-bgSurface/50 relative hover:border-accentTeal/50 transition-colors">
              <input 
                type="file" 
                accept=".pdf,.txt,.doc,.docx"
                onChange={handleResumeUpload}
                disabled={isUploading}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-not-allowed"
              />
              <UploadCloud className={`mb-3 ${isUploading ? 'text-accentTeal animate-bounce' : 'text-textMuted'}`} size={32} />
              <p className="font-medium text-textPrimary mb-1">
                 {isUploading ? 'AI is analyzing your resume...' : 'Click to Upload Resume'}
              </p>
              <p className="text-xs text-textMuted text-center">PDF, DOCX, TXT up to 5MB</p>
           </div>

           {(scoresResult && scoresResult.length > 0) ? (
              <div className="flex-1 w-full bg-bgSurface rounded-xl p-6 border border-borderColor">
                 <h3 className="font-bold flex items-center gap-2 mb-4 text-accentTeal"><CheckCircle2 size={18}/> Verified AI Scores</h3>
                 <div className="flex flex-col gap-3">
                    {scoresResult.map((st, i) => (
                       <div key={i}>
                          <div className="flex justify-between text-sm mb-1">
                             <span>{st.domain}</span>
                             <span className="font-bold">{st.score}/100</span>
                          </div>
                          <div className="w-full bg-bgCard rounded-full h-2">
                             <div className="bg-accentTeal h-2 rounded-full" style={{ width: `${st.score}%` }}></div>
                          </div>
                       </div>
                    ))}
                 </div>
              </div>
           ) : (
              <div className="flex-1 w-full flex items-center justify-center text-textMuted text-sm border border-dashed border-borderColor rounded-xl p-6 bg-bgSurface/20 min-h-[160px]">
                 Upload resume to see scores
              </div>
           )}
        </div>
      </section>


      {/* Graduation */}
      <section className="card">
         <h2 className="text-xl mb-4 border-b border-borderColor pb-2">Academic Status</h2>
         <div>
            <label className="block text-sm text-textSecondary mb-2 font-medium">Expected Graduation Year</label>
            <select 
              className="bg-bgSurface border border-borderColor rounded-lg px-4 py-2.5 text-textPrimary outline-none focus:border-accentPurple w-full max-w-xs"
              value={gradYear}
              onChange={(e) => setGradYear(parseInt(e.target.value))}
            >
              {years.map(y => <option key={y} value={y}>{y}</option>)}
            </select>
            {gradYear < new Date().getFullYear() && (
              <p className="text-sm text-accentAmber mt-3 p-3 bg-accentAmber/10 rounded-lg">
                Notice: Since your graduation year passed, your account is queued for Alumni transition.
              </p>
            )}
         </div>
      </section>

      {/* Interests */}
      <section className="card">
         <h2 className="text-xl mb-4 border-b border-borderColor pb-2">Domain Interests</h2>
         <p className="text-sm text-textSecondary mb-4">Select domains to customize your project feed.</p>
         <div className="flex flex-wrap gap-3">
           {domainsList.map(domain => {
             const isSelected = selectedInterests.includes(domain);
             return (
               <button 
                 key={domain} 
                 onClick={() => toggleInterest(domain)}
                 className={`px-4 py-2 rounded-full border text-sm transition-all
                  ${isSelected ? 'bg-accentPurple border-accentPurple text-white' : 'bg-transparent border-borderColor text-textSecondary hover:border-textSecondary'}`}
               >
                 {domain}
               </button>
             );
           })}
         </div>
      </section>

      {/* Save Button */}
      <div className="flex justify-end pt-4 border-t border-borderColor">
        <button 
          onClick={handleSaveProfile}
          disabled={isSaving}
          className="btn bg-accentPurple hover:bg-[#a975ff] text-white disabled:opacity-50 min-w-[150px]"
        >
          {isSaving ? "Saving..." : "Save Profile"}
        </button>
      </div>

    </div>
  );
}
