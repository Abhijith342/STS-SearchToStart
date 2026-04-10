import { useState, useContext } from 'react';
import { ToastContext } from '../context/ToastContext';
import { Lock, ShieldCheck } from 'lucide-react';
import api from '../api';

export default function Settings() {
  const { success, error: showError } = useContext(ToastContext);

  const [passwords, setPasswords] = useState({
    current: '',
    new: '',
    confirm: ''
  });
  const [loading, setLoading] = useState(false);

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (passwords.new !== passwords.confirm) {
      showError("New passwords do not match");
      return;
    }
    if (passwords.new.length < 6) {
      showError("Password must be at least 6 characters");
      return;
    }

    setLoading(true);
    try {
      await api.post('/auth/change-password', {
        current_password: passwords.current,
        new_password: passwords.new
      });
      success("Password updated successfully");
      setPasswords({ current: '', new: '', confirm: '' });
    } catch (err) {
      showError(err.response?.data?.msg || "Failed to update password");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto flex flex-col gap-10 pb-20">
      <div>
        <h1 className="text-3xl font-heading mb-2 text-accentPurple">Settings</h1>
        <p className="text-textSecondary">Manage your account security and preferences.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        
        {/* Navigation Sidebar-style column */}
        <div className="lg:col-span-1">
          <nav className="flex flex-col gap-2">
            <div className="p-3 bg-accentPurple/10 text-accentPurple rounded-lg border border-accentPurple/20 flex items-center gap-3">
              <ShieldCheck size={20} />
              <span className="font-medium">Account Security</span>
            </div>
            {/* Future settings placeholder */}
            <div className="p-3 text-textMuted rounded-lg flex items-center gap-3 grayscale opacity-50 cursor-not-allowed">
              <Lock size={20} />
              <span>Other Settings</span>
            </div>
          </nav>
        </div>

        {/* Content Area */}
        <div className="lg:col-span-2 flex flex-col gap-8">
          
          {/* Password Section */}
          <section className="card">
            <h2 className="text-xl mb-4 border-b border-borderColor pb-4 flex items-center gap-2">
              <Lock size={20} className="text-accentRed" />
              Change Password
            </h2>
            <form onSubmit={handlePasswordChange} className="flex flex-col gap-5">
              <div>
                <label className="block text-sm font-medium text-textSecondary mb-2">Current Password</label>
                <input 
                  type="password" 
                  required
                  className="w-full bg-bgSurface border border-borderColor rounded-lg px-4 py-3 text-textPrimary focus:outline-none focus:border-accentPurple transition-colors"
                  value={passwords.current}
                  onChange={e => setPasswords({...passwords, current: e.target.value})}
                  placeholder="••••••••"
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className="block text-sm font-medium text-textSecondary mb-2">New Password</label>
                  <input 
                    type="password" 
                    required
                    className="w-full bg-bgSurface border border-borderColor rounded-lg px-4 py-3 text-textPrimary focus:outline-none focus:border-accentPurple transition-colors"
                    value={passwords.new}
                    onChange={e => setPasswords({...passwords, new: e.target.value})}
                    placeholder="Min 6 characters"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-textSecondary mb-2">Confirm New Password</label>
                  <input 
                    type="password" 
                    required
                    className="w-full bg-bgSurface border border-borderColor rounded-lg px-4 py-3 text-textPrimary focus:outline-none focus:border-accentPurple transition-colors"
                    value={passwords.confirm}
                    onChange={e => setPasswords({...passwords, confirm: e.target.value})}
                    placeholder="••••••••"
                  />
                </div>
              </div>
              <button 
                type="submit" 
                disabled={loading}
                className="btn w-full md:w-fit px-8 bg-accentPurple hover:bg-accentPurple/90 text-white font-semibold mt-2"
              >
                {loading ? "Updating..." : "Update Password"}
              </button>
            </form>
          </section>

        </div>
      </div>
    </div>
  );
}
