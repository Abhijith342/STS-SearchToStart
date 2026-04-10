import { useContext } from 'react';
import { AuthContext } from '../../context/AuthContext';
import { users } from '../../mockData';

export default function MockAuthSwitcher() {
  const { user, setUser } = useContext(AuthContext);
  
  if (!import.meta.env.DEV) return null;

  return (
    <div className="fixed bottom-24 md:bottom-4 left-4 z-[999] bg-bgCard border border-borderColor p-3 rounded-xl shadow-2xl flex flex-col gap-2 backdrop-blur-md">
      <span className="font-bold text-accentPurple text-xs uppercase tracking-wider">Dev: Switch Role</span>
      <select 
        value={user.role} 
        onChange={(e) => {
          if (e.target.value === 'STUDENT') setUser(users.student);
          else if (e.target.value === 'STARTUP') setUser(users.startup);
          else setUser(users.admin);
        }}
        className="bg-bgPrimary text-textPrimary px-2 py-1 rounded outline-none border border-borderColor text-sm"
      >
        <option value="STUDENT">Student</option>
        <option value="STARTUP">Startup</option>
        <option value="ADMIN">Admin</option>
      </select>
    </div>
  );
}
