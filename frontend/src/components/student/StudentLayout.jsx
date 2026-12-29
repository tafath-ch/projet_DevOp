import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import './student.css';

export default function StudentLayout() {
  const navigate = useNavigate();
  const utilisateur = JSON.parse(localStorage.getItem('utilisateur') || 'null');

  function handleLogout() {
    localStorage.removeItem('token');
    localStorage.removeItem('utilisateur');
    navigate('/', { replace: true });
  }

  return (
    <div className="student-layout">
      <aside className="student-sidebar">
        <h2>Espace Étudiant</h2>
        <NavLink to="/student" end>Tableau de bord</NavLink>
        <NavLink to="/student/absences">Mes absences</NavLink>
        <NavLink to="/student/notifications">Notifications</NavLink>
        <NavLink to="/student/discipline">Conseil de discipline</NavLink>
        <NavLink to="/student/profile">Mon profil</NavLink>

        <div style={{ marginTop: 32, paddingTop: 16, borderTop: '1px solid rgba(255,255,255,0.2)' }}>
          {utilisateur && (
            <p style={{ margin: '0 0 12px', fontSize: 14 }}>
              {utilisateur.prenom} {utilisateur.nom}
            </p>
          )}
          <button
            type="button"
            className="btn secondary"
            style={{ width: '100%' }}
            onClick={handleLogout}
          >
            Se déconnecter
          </button>
        </div>
      </aside>
      <main className="student-main">
        <Outlet />
      </main>
    </div>
  );
}