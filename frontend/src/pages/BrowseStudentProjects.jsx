import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import StudentProjectFeed from '../components/startup/StudentProjectFeed';
import { Navigate } from 'react-router-dom';

export default function BrowseStudentProjects() {
  const { user } = useContext(AuthContext);

  if (user.role !== 'STARTUP') {
    return <Navigate to="/" />;
  }

  return (
    <div className="max-w-4xl flex flex-col gap-8 pb-20">
      <div>
        <h1 className="text-3xl font-heading mb-2">Browse Student Projects</h1>
        <p className="text-textSecondary">Evaluate live student portfolios and GitHub repositories.</p>
      </div>

      <section>
         <StudentProjectFeed />
      </section>
    </div>
  );
}
