import { useEffect, useState } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import StudentTopbar from './StudentTopbar';
import './student.css';
import './StudentTopbar.css';
import './StudentResponsive.css';

export default function StudentLayout() {
  const [menuOuvert, setMenuOuvert] = useState(false);

  const fermer = () => setMenuOuvert(false);

  // Touche Échap : referme le menu de navigation
  useEffect(() => {
    if (!menuOuvert) return undefined;
    function surEchap(e) {
      if (e.key === 'Escape') setMenuOuvert(false);
    }
    document.addEventListener('keydown', surEchap);
    return () => document.removeEventListener('keydown', surEchap);
  }, [menuOuvert]);

  return (
    <div className="student-layout">
      <aside className={`student-sidebar${menuOuvert ? ' ouvert' : ''}`}>
        <h2>Espace Étudiant</h2>
        <NavLink to="/student" end onClick={fermer}>Tableau de bord</NavLink>
        <NavLink to="/student/absences" onClick={fermer}>Mes absences</NavLink>
        <NavLink to="/student/notifications" onClick={fermer}>Notifications</NavLink>
        <NavLink to="/student/discipline" onClick={fermer}>Conseil de discipline</NavLink>
        <NavLink to="/student/profile" onClick={fermer}>Mon profil</NavLink>
      </aside>

      {menuOuvert && <div className="student-backdrop" onClick={fermer} aria-hidden="true" />}

      <div className="student-content">
        <StudentTopbar onToggleMenu={() => setMenuOuvert((ouvert) => !ouvert)} />
        <main className="student-main">
          <Outlet />
        </main>
      </div>
    </div>
  );
}