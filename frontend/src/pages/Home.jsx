import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Home() {
  const { user } = useAuth();

  return (
    <main className="page page-narrow home">
      <h1>CleanStreet</h1>
      <p>
        Report dumped waste in your neighbourhood, track cleanup progress, and help keep your city
        clean.
      </p>
      <div className="home-actions">
        {user ? (
          <>
            <Link to="/dashboard" className="btn-primary">
              Go to dashboard
            </Link>
            <Link to="/dashboard/new" className="btn-secondary">
              Report waste
            </Link>
          </>
        ) : (
          <>
            <Link to="/register" className="btn-primary">
              Get started
            </Link>
            <Link to="/login" className="btn-secondary">
              Log in
            </Link>
          </>
        )}
      </div>
    </main>
  );
}
