import { NavLink, Outlet } from 'react-router-dom';
import './student.css';

export default function StudentLayout() {
  return (
    <div className="student-layout">
      <aside className="student-sidebar">
        <h2>Espace Étudiant</h2>
        <NavLink to="/student" end>Tableau de bord</NavLink>
        <NavLink to="/student/absences">Mes absences</NavLink>
        <NavLink to="/student/notifications">Notifications</NavLink>
        <NavLink to="/student/discipline">Conseil de discipline</NavLink>
        <NavLink to="/student/profile">Mon profil</NavLink>
      </aside>
      <main className="student-main">
        <Outlet />
      </main>
    </div>
  );
}
