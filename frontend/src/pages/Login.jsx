import { useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { Rocket } from 'lucide-react';
import { Navigate, Link } from 'react-router-dom';

export default function Login() {
  const { user, login } = useContext(AuthContext);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);

  if (user) {
    return <Navigate to="/dashboard" />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    
    if (!email || !password) {
      setError("Please fill in all fields.");
      return;
    }

    const { success, msg } = await login(email, password);
    if (!success) {
      setError(msg);
    }
  };

  return (
    <div className="min-h-screen bg-bgPrimary flex flex-col justify-center items-center p-4">
      <div className="w-full max-w-md card">
         
         <div className="flex flex-col items-center gap-3 mb-8">
            <div className="w-12 h-12 rounded-xl bg-accentPurple flex items-center justify-center">
              <Rocket size={24} className="text-white" />
            </div>
            <div className="font-heading font-bold text-2xl tracking-tight text-center">
              <span className="text-white">Search</span>
              <span className="text-accentPurple">ToStart</span>
            </div>
            <p className="text-textSecondary text-sm">Sign in to orchestrate your startup journey.</p>
         </div>

         {error && (
            <div className="bg-accentRed/10 border-l-4 border-accentRed p-3 mb-6 text-sm text-accentRed rounded-r-lg">
               {error}
            </div>
         )}

         <form onSubmit={handleSubmit} className="flex flex-col gap-5">
            <div>
               <label className="block text-sm font-medium text-textSecondary mb-2">Email Address</label>
               <input 
                 type="email" 
                 value={email}
                 onChange={(e) => setEmail(e.target.value)}
                 className="w-full bg-bgSurface border border-borderColor rounded-lg px-4 py-3 text-white focus:outline-none focus:border-accentPurple transition-colors"
                 placeholder="name@university.edu"
               />
            </div>
            <div>
               <label className="block text-sm font-medium text-textSecondary mb-2">Password</label>
               <input 
                 type="password" 
                 value={password}
                 onChange={(e) => setPassword(e.target.value)}
                 className="w-full bg-bgSurface border border-borderColor rounded-lg px-4 py-3 text-white focus:outline-none focus:border-accentPurple transition-colors"
                 placeholder="••••••••"
               />
            </div>
            <button type="submit" className="btn w-full mt-2 py-3 text-base">
               Secure Login
            </button>
         </form>

      </div>
      
      {/* Helper credentials for testing the seed script context easily */}
      <div className="mt-8 text-center text-xs text-textMuted max-w-md bg-bgSurface p-4 rounded-xl border border-borderColor/50">
         <span className="font-bold text-textSecondary block mb-2 uppercase tracking-wider">Test Sandbox Credentials</span>
         <div className="grid grid-cols-2 gap-4 text-left">
           <div>
              <strong className="text-accentTeal block mb-1">Student</strong>
              <p>alex.johnson@university.edu</p>
              <p>pw: student123</p>
           </div>
           <div>
              <strong className="text-accentPurple block mb-1">Startup</strong>
              <p>contact@nexusai.io</p>
              <p>pw: startup123</p>
           </div>
         </div>
         <p className="mt-3 text-center border-t border-borderColor/50 pt-2 text-[#e0e0e0]">Admin: admin@searchtostart.com / pw: admin123</p>
      </div>
      <p className="mt-6 text-sm text-textSecondary">
         New to SearchToStart? <Link to="/register" className="text-accentPurple hover:underline font-medium">Create an Account</Link>
      </p>
    </div>
  );
}
