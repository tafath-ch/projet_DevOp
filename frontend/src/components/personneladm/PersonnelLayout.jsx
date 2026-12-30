
import { NavLink, Outlet } from "react-router-dom";
import "./personnel.css";

function PersonnelLayout() {
  return (
    <div className="personnel-layout">
      <aside className="personnel-sidebar">
        <div className="personnel-logo">
          <h2>Gestion Absences</h2>
          <p>Espace administratif</p>
        </div>

        <nav className="personnel-nav">
          <NavLink to="/personnel" end>
            <span>📊</span> Tableau de bord
          </NavLink>

          <NavLink to="/personnel/absences">
            <span>📋</span> Gestion des absences
          </NavLink>

          <NavLink to="/personnel/justificatifs">
            <span>📁</span> Justificatifs
          </NavLink>

          <NavLink to="/personnel/seuils">
            <span>⚙️</span> Seuils d'absences
          </NavLink>

          <NavLink to="/personnel/dossiers">
            <span>📂</span> Dossiers disciplinaires
          </NavLink>

          <NavLink to="/personnel/convocations">
            <span>✉️</span> Convocations
          </NavLink>
        </nav>

        <div className="personnel-sidebar-footer">
          <span>👤</span>
          <div>
            <strong>Personnel administratif</strong>
            <small>Gestionnaire</small>
          </div>
        </div>
      </aside>

      <main className="personnel-main">
        <header className="personnel-header">
          <div>
            <h1>Espace administratif</h1>
            <p>Gestion des absences et du conseil de discipline</p>
          </div>
          <div className="personnel-header-icon">🔔</div>
        </header>

        <section className="personnel-content">
          <Outlet />
        </section>
      </main>
    </div>
  );
}

export default PersonnelLayout;
