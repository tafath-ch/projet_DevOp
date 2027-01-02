import { NavLink, Outlet, useNavigate } from "react-router-dom";
import "./personnel.css";

function PersonnelLayout() {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("utilisateur");
    navigate("/");
  };

  return (
    <div className="personnel-layout">
      <aside className="personnel-sidebar">
        <div className="personnel-logo">
          <h2>Gestion Absences</h2>
          <p>Espace administratif</p>
        </div>

        <nav className="personnel-nav">
          <NavLink to="/personneladm" end>
            <span>📊</span> Tableau de bord
          </NavLink>

          <NavLink to="/personneladm/referentiels">
            <span>🗓️</span> Emploi du temps & Listes
          </NavLink>

          <NavLink to="/personneladm/absences">
            <span>📋</span> Gestion des absences
          </NavLink>

          <NavLink to="/personneladm/justificatifs">
            <span>📁</span> Justificatifs
          </NavLink>

          <NavLink to="/personneladm/seuils">
            <span>⚙️</span> Seuils d'absences
          </NavLink>

          <NavLink to="/personneladm/statistiques">
            <span>📈</span> Statistiques
          </NavLink>

          <NavLink to="/personneladm/dossiers">
            <span>📂</span> Dossiers disciplinaires
          </NavLink>

          <NavLink to="/personneladm/convocations">
            <span>✉️</span> Convocations
          </NavLink>
        </nav>

        <div className="personnel-sidebar-footer" style={{ flexDirection: "column", alignItems: "stretch", gap: "10px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <span>👤</span>
            <div>
              <strong>Personnel administratif</strong>
              <small style={{ display: "block" }}>Gestionnaire</small>
            </div>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            style={{
              width: "100%",
              padding: "8px 10px",
              borderRadius: "7px",
              border: "1px solid #f5c2c2",
              background: "#fef2f2",
              color: "#b91c1c",
              fontWeight: 700,
              cursor: "pointer"
            }}
          >
            Déconnexion
          </button>
        </div>
      </aside>

      <main className="personnel-main">
        <header className="personnel-header">
          <div>
            <h1>Espace administratif</h1>
            <p>Gestion des absences et du conseil de discipline</p>
          </div>
          <NavLink to="/personneladm/alertes" className="personnel-header-icon">🔔</NavLink>
        </header>

        <section className="personnel-content">
          <Outlet />
        </section>
      </main>
    </div>
  );
}

export default PersonnelLayout;
