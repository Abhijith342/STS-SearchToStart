import { useState } from 'react';
import { Rocket } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api';

export default function Register() {
  const [role, setRole] = useState('STUDENT');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [foundedYear, setFoundedYear] = useState('');
  const [teamSize, setTeamSize] = useState('');
  
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    
    if (!email || !password || (role === 'STARTUP' && !companyName)) {
      setError("Please fill in all required fields.");
      return;
    }

    try {
      const payload = { email, password, role };
      if (role === 'STARTUP') {
         payload.company_name = companyName;
         payload.founded_year = parseInt(foundedYear, 10);
         payload.team_size = parseInt(teamSize, 10);
      }

      await api.post('/auth/register', payload);
      setSuccess(true);
      setTimeout(() => navigate('/'), 2000);
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.msg || "Registration failed. Try a different email.");
    }
  };

  if (success) {
     return (
       <div className="min-h-screen bg-bgPrimary flex flex-col justify-center items-center p-4">
         <div className="w-full max-w-md card text-center flex flex-col items-center">
            <div className="w-16 h-16 rounded-full bg-accentTeal/20 flex items-center justify-center mb-6">
              <Rocket size={32} className="text-accentTeal" />
            </div>
            <h2 className="text-2xl font-heading mb-2">Registration Successful!</h2>
            <p className="text-textSecondary mb-6">Your SearchToStart account has been created. Redirecting to login...</p>
         </div>
       </div>
     );
  }

  return (
    <div className="min-h-screen bg-bgPrimary flex flex-col justify-center items-center p-4 py-12">
      <div className="w-full max-w-md card">
         
         <div className="flex flex-col items-center gap-3 mb-8">
            <div className="font-heading font-bold text-2xl tracking-tight text-center">
              <span className="text-white">Search</span>
              <span className="text-accentPurple">ToStart</span>
            </div>
            <p className="text-textSecondary text-sm">Create your trusted account.</p>
         </div>

         {error && (
            <div className="bg-accentRed/10 border-l-4 border-accentRed p-3 mb-6 text-sm text-accentRed rounded-r-lg">
               {error}
            </div>
         )}

         <div className="flex bg-bgSurface p-1 rounded-lg border border-borderColor mb-6">
            <button 
              onClick={() => setRole('STUDENT')}
              className={`flex-1 py-2 text-sm rounded-md transition-colors ${role === 'STUDENT' ? 'bg-accentPurple text-white font-medium' : 'text-textSecondary hover:text-white'}`}
            >
               Student
            </button>
            <button 
              onClick={() => setRole('STARTUP')}
              className={`flex-1 py-2 text-sm rounded-md transition-colors ${role === 'STARTUP' ? 'bg-accentTeal text-white font-medium' : 'text-textSecondary hover:text-white'}`}
            >
               Startup
            </button>
         </div>

         <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div>
               <label className="block text-sm font-medium text-textSecondary mb-1.5">Email Address</label>
               <input 
                 type="email" 
                 value={email}
                 onChange={(e) => setEmail(e.target.value)}
                 className="w-full bg-bgSurface border border-borderColor rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-accentPurple transition-colors"
                 placeholder="name@university.edu"
               />
            </div>
            
            {role === 'STARTUP' && (
              <>
                <div>
                   <label className="block text-sm font-medium text-textSecondary mb-1.5">Company Name</label>
                   <input 
                     required type="text" 
                     value={companyName}
                     onChange={(e) => setCompanyName(e.target.value)}
                     className="w-full bg-bgSurface border border-borderColor rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-accentTeal transition-colors"
                     placeholder="Your Startup Inc."
                   />
                </div>
                <div className="flex gap-4">
                  <div className="flex-1">
                     <label className="block text-sm font-medium text-textSecondary mb-1.5">Founded Year</label>
                     <input 
                       required type="number" 
                       value={foundedYear}
                       onChange={(e) => setFoundedYear(e.target.value)}
                       className="w-full bg-bgSurface border border-borderColor rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-accentTeal transition-colors"
                       placeholder="e.g. 2022"
                     />
                  </div>
                  <div className="flex-1">
                     <label className="block text-sm font-medium text-textSecondary mb-1.5">Team Size</label>
                     <input 
                       required type="number" min="1"
                       value={teamSize}
                       onChange={(e) => setTeamSize(e.target.value)}
                       className="w-full bg-bgSurface border border-borderColor rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-accentTeal transition-colors"
                       placeholder="e.g. 5"
                     />
                  </div>
                </div>
              </>
            )}

            <div>
               <label className="block text-sm font-medium text-textSecondary mb-1.5">Password</label>
               <input 
                 type="password" 
                 value={password}
                 onChange={(e) => setPassword(e.target.value)}
                 className="w-full bg-bgSurface border border-borderColor rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-accentPurple transition-colors"
                 placeholder="••••••••"
               />
            </div>
            
            <button type="submit" className={`btn w-full mt-4 py-3 text-base ${role === 'STUDENT' ? 'hover:shadow-accentPurple/20' : 'bg-accentTeal hover:bg-[#11b5a4] hover:shadow-accentTeal/20 border-accentTeal'}`}>
               Create {role === 'STUDENT' ? 'Student' : 'Startup'} Account
            </button>
         </form>

         <p className="mt-8 text-center text-sm text-textSecondary">
            Already have an account? <Link to="/login" className="text-accentPurple hover:underline font-medium">Log in</Link>
         </p>
      </div>
    </div>
  );
}
