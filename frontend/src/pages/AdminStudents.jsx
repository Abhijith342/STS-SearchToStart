import { useEffect, useState, useContext } from 'react';
import { ToastContext } from '../context/ToastContext';
import { Users, GraduationCap, Award, Calendar } from 'lucide-react';
import api from '../api';

export default function AdminStudents() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const { error: showError } = useContext(ToastContext);

  useEffect(() => {
    fetchStudents();
  }, []);

  const fetchStudents = async () => {
    try {
      const res = await api.get('/admin/students');
      setStudents(res.data);
    } catch (err) {
      showError(err.response?.data?.msg || "Failed to fetch students");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto flex flex-col gap-8 pb-20">
      <div>
        <h1 className="text-3xl font-heading mb-2 text-accentPurple flex items-center gap-3">
          <Users size={32} />
          Student Management
        </h1>
        <p className="text-textSecondary">View and manage all registered students on the platform.</p>
      </div>

      <div className="card overflow-hidden">
        <div className="flex items-center gap-2 mb-6 border-b border-borderColor pb-3">
          <h2 className="text-xl font-heading">All Students</h2>
          <span className="ml-auto text-xs bg-accentPurple/20 text-accentPurple px-2.5 py-1 rounded-full font-medium">
            {students.length} Total
          </span>
        </div>

        {loading ? (
          <div className="py-20 text-center text-textMuted animate-pulse">Loading student database...</div>
        ) : students.length === 0 ? (
          <div className="py-20 text-center text-textMuted italic">No students registered yet.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-borderColor text-textMuted text-sm">
                  <th className="py-4 px-4 font-semibold">Student Name</th>
                  <th className="py-4 px-4 font-semibold">Top Domain & Score</th>
                  <th className="py-4 px-4 font-semibold">Reputation</th>
                  <th className="py-4 px-4 font-semibold">Grad Year</th>
                  <th className="py-4 px-4 font-semibold">Joined</th>
                </tr>
              </thead>
              <tbody>
                {students.map((student) => (
                  <tr key={student.userId} className="border-b border-borderColor/50 hover:bg-bgCard/30 transition-colors group">
                    <td className="py-5 px-4">
                      <div className="flex flex-col">
                        <span className="font-semibold text-textPrimary group-hover:text-accentPurple transition-colors">{student.name}</span>
                        <span className="text-xs text-textMuted">{student.email}</span>
                      </div>
                    </td>
                    <td className="py-5 px-4">
                      <div className="flex items-center gap-2">
                        <Award size={14} className="text-accentAmber" />
                        <span className="text-textPrimary font-medium">{student.topDomain}</span>
                        <span className="text-xs bg-accentTeal/10 text-accentTeal px-2 py-0.5 rounded-full">{student.topScore}</span>
                      </div>
                    </td>
                    <td className="py-5 px-4 w-32">
                      <div className="flex items-center gap-1.5 font-medium text-accentAmber">
                        <span>★</span>
                        <span>{student.reputation.toFixed(1)}</span>
                      </div>
                    </td>
                    <td className="py-5 px-4">
                      <div className="flex items-center gap-1.5 text-textSecondary text-sm">
                        <GraduationCap size={14} />
                        {student.gradYear || 'N/A'}
                      </div>
                    </td>
                    <td className="py-5 px-4">
                      <div className="flex items-center gap-1.5 text-textMuted text-xs">
                        <Calendar size={13} />
                        {student.registrationDate}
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
