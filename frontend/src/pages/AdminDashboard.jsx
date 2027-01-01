 
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import RoleSwitcher from "../components/RoleSwitcher";
import "./AdminDashboard.css";

const ROLES = [
  "ADMIN",
  "ENSEIGNANT",
  "ETUDIANT",
  "MEMBRE_CONSEIL",
  "PERSONNEL_ADMINISTRATIF",
  "RESPONSABLE_DEPARTEMENT"
];

function AdminDashboard() {
  const navigate = useNavigate();

  const [utilisateurs, setUtilisateurs] = useState([]);
  const [rolesModifies, setRolesModifies] = useState({});
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState("");
  const [message, setMessage] = useState("");
  const [recherche, setRecherche] = useState("");

  const utilisateurConnecte = JSON.parse(
    localStorage.getItem("utilisateur") || "null"
  );

  const token = localStorage.getItem("token");

  const nomComplet = `${utilisateurConnecte?.prenom || ""} ${
    utilisateurConnecte?.nom || ""
  }`.trim() || "Administrateur";

  const initiales = nomComplet
    .split(" ")
    .filter(Boolean)
    .map((mot) => mot[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  // Charger les utilisateurs
  const chargerUtilisateurs = async () => {
    try {
      const response = await fetch(
        "http://localhost:5000/api/admin/users",
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Erreur de chargement.");
      }

      setUtilisateurs(data);
      setErreur("");
    } catch (error) {
      setErreur(error.message);
    } finally {
      setChargement(false);
    }
  };

  useEffect(() => {
    chargerUtilisateurs();
  }, []);

  // Modifier les rôles
  const modifierRoles = async (userId) => {
    try {
      const roles = rolesModifies[userId];

      if (!roles || roles.length === 0) {
        setErreur("Un utilisateur doit avoir au moins un rôle.");
        setMessage("");
        return;
      }

      const response = await fetch(
        `http://localhost:5000/api/admin/users/${userId}/roles`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({ roles })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Erreur de modification.");
      }

      setMessage("Les rôles ont été modifiés avec succès.");
      setErreur("");
      setRolesModifies({});

      await chargerUtilisateurs();
    } catch (error) {
      setErreur(error.message);
      setMessage("");
    }
  };

  // Activer ou désactiver un compte
  const changerStatut = async (user) => {
    try {
      const response = await fetch(
        `http://localhost:5000/api/admin/users/${user._id}/status`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            actif: !user.actif
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Erreur de modification.");
      }

      setMessage("Le statut du compte a été modifié.");
      setErreur("");

      await chargerUtilisateurs();
    } catch (error) {
      setErreur(error.message);
      setMessage("");
    }
  };

  // Déconnexion
  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("utilisateur");
    navigate("/");
  };

  // Statistiques
  const totalUtilisateurs = utilisateurs.length;
  const comptesActifs = utilisateurs.filter(
    (user) => user.actif
  ).length;
  const comptesDesactives = utilisateurs.filter(
    (user) => !user.actif
  ).length;

  // Recherche des utilisateurs
  const utilisateursFiltres = utilisateurs.filter((user) => {
    const terme = recherche.toLowerCase().trim();

    return (
      `${user.nom || ""} ${user.prenom || ""}`
        .toLowerCase()
        .includes(terme) ||
      (user.email || "").toLowerCase().includes(terme) ||
      (user.roles || []).some((role) =>
        role.toLowerCase().includes(terme)
      )
    );
  });

  return (
    <div className="admin-shell">

      {/* BARRE LATERALE */}
      <aside className="admin-sidebar">

        <div>
          <div className="admin-brand">
            <div className="admin-brand-logo">UB</div>

            <div>
              <div className="admin-brand-title">
                Univ. Béjaïa
              </div>

              <div className="admin-brand-sub">
                Espace Administrateur
              </div>
            </div>
          </div>

          <div className="admin-nav-label">
            Administration
          </div>

          <nav className="admin-nav">
            <a
              href="#overview"
              className="admin-nav-item active"
            >
              Tableau de bord
            </a>

            <a
              href="#users"
              className="admin-nav-item"
            >
              Gestion des utilisateurs
            </a>
          </nav>
        </div>

        {/* PROFIL, CHANGEMENT D'ESPACE ET DECONNEXION */}
        <div className="admin-sidebar-footer">

          <div className="admin-user-card">
            <div className="admin-user-card-row">
              <div className="admin-avatar">
                {initiales}
              </div>

              <div>
                <div className="admin-user-name">
                  {nomComplet}
                </div>

                <div className="admin-user-role">
                  Administrateur
                </div>
              </div>
            </div>

            <RoleSwitcher />

            <button
              type="button"
              className="admin-logout-btn"
              onClick={handleLogout}
            >
              Déconnexion
            </button>
          </div>

          <div className="admin-user-role">
            Portail LMD • Université de Béjaïa
          </div>

        </div>
      </aside>

      {/* CONTENU PRINCIPAL */}
      <div className="admin-main">

        {/* BARRE SUPERIEURE */}
        <header className="admin-topbar">
          <div>
            <div className="admin-breadcrumb">
              Administration / Tableau de bord
            </div>

            <div className="admin-topbar-title">
              Espace Administrateur
            </div>
          </div>
        </header>

        <main className="admin-content">

          {/* BIENVENUE */}
          <section
            className="admin-welcome"
            id="overview"
          >
            <h2>
              Bienvenue {nomComplet} !
            </h2>

            <p>
              Gérez les utilisateurs, leurs rôles et les accès
              à la plateforme universitaire.
            </p>
          </section>

          {/* STATISTIQUES */}
          <section className="admin-kpis">

            <div className="admin-kpi-card">
              <div className="admin-kpi-title">
                Nombre total d'utilisateurs
              </div>

              <div className="admin-kpi-value">
                {chargement ? "..." : totalUtilisateurs}
              </div>
            </div>

            <div className="admin-kpi-card">
              <div className="admin-kpi-title">
                Comptes actifs
              </div>

              <div className="admin-kpi-value">
                {chargement ? "..." : comptesActifs}
              </div>
            </div>

            <div className="admin-kpi-card">
              <div className="admin-kpi-title">
                Comptes désactivés
              </div>

              <div className="admin-kpi-value">
                {chargement ? "..." : comptesDesactives}
              </div>
            </div>

          </section>

          {/* GESTION DES UTILISATEURS */}
          <section
            className="admin-panel"
            id="users"
          >

            <div className="admin-panel-header">
              <h3>
                Gestion des utilisateurs
              </h3>
            </div>

            {/* RECHERCHE */}
            <div style={{ marginBottom: "18px" }}>
              <input
                type="search"
                placeholder="Rechercher par nom, prénom, email ou rôle..."
                value={recherche}
                onChange={(e) => setRecherche(e.target.value)}
                style={{
                  width: "100%",
                  maxWidth: "420px",
                  padding: "11px 13px",
                  border: "1px solid #d5e0ef",
                  borderRadius: "8px",
                  outline: "none",
                  boxSizing: "border-box"
                }}
              />
            </div>

            {message && (
              <p
                className="admin-message success"
                role="status"
              >
                {message}
              </p>
            )}

            {erreur && (
              <p
                className="admin-message error"
                role="alert"
              >
                {erreur}
              </p>
            )}

            {chargement ? (
              <p>Chargement des utilisateurs...</p>
            ) : (

              <div className="admin-table-wrapper">

                <table className="admin-table">

                  <thead>
                    <tr>
                      <th>Nom</th>
                      <th>Prénom</th>
                      <th>Email</th>
                      <th>Rôles</th>
                      <th>Statut</th>
                      <th>Actions</th>
                    </tr>
                  </thead>

                  <tbody>

                    {utilisateursFiltres.map((user) => (

                      <tr key={user._id}>

                        <td>{user.nom}</td>

                        <td>{user.prenom}</td>

                        <td>{user.email}</td>

                        <td>
                          <select
                            multiple
                            value={
                              rolesModifies[user._id] || user.roles
                            }
                            onChange={(e) =>
                              setRolesModifies({
                                ...rolesModifies,
                                [user._id]: Array.from(
                                  e.target.selectedOptions,
                                  (option) => option.value
                                )
                              })
                            }
                          >
                            {ROLES.map((role) => (
                              <option key={role} value={role}>
                                {role}
                              </option>
                            ))}
                          </select>

                          <button
                            type="button"
                            onClick={() => modifierRoles(user._id)}
                          >
                            Enregistrer les rôles
                          </button>
                        </td>

                        <td>
                          <span
                            className={`admin-status ${
                              user.actif ? "active" : "disabled"
                            }`}
                          >
                            {user.actif ? "Actif" : "Désactivé"}
                          </span>
                        </td>

                        <td>
                          <button
                            type="button"
                            onClick={() => changerStatut(user)}
                            disabled={
                              user._id === utilisateurConnecte?.id &&
                              user.actif
                            }
                          >
                            {user.actif ? "Désactiver" : "Activer"}
                          </button>
                        </td>

                      </tr>

                    ))}

                    {utilisateursFiltres.length === 0 && (
                      <tr>
                        <td colSpan="6">
                          Aucun utilisateur trouvé.
                        </td>
                      </tr>
                    )}

                  </tbody>

                </table>

              </div>
            )}

          </section>

        </main>
      </div>
    </div>
  );
}

export default AdminDashboard;
