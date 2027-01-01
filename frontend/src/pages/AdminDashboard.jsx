 
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import RoleSwitcher from "../components/RoleSwitcher";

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

  const utilisateurConnecte = JSON.parse(
    localStorage.getItem("utilisateur") || "null"
  );

  const token = localStorage.getItem("token");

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
    }
  };

  // Déconnexion
  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("utilisateur");
    navigate("/");
  };

  return (
    <div className="admin-dashboard">

      <header>
        <h1>Espace Administrateur</h1>
        <RoleSwitcher />
        <button onClick={handleLogout}>
          Déconnexion
        </button>
      </header>

      <main>
        <h2>
          Bienvenue {utilisateurConnecte?.prenom}{" "}
          {utilisateurConnecte?.nom}
        </h2>

        <h3>Gestion des utilisateurs</h3>

        {message && <p role="status">{message}</p>}
        {erreur && <p role="alert">{erreur}</p>}

        {chargement ? (
          <p>Chargement des utilisateurs...</p>
        ) : (
          <>
            <p>
              Nombre total d'utilisateurs : {utilisateurs.length}
            </p>

            <table>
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
                {utilisateurs.map((user) => (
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
                        onClick={() => modifierRoles(user._id)}
                      >
                        Enregistrer les rôles
                      </button>
                    </td>

                    <td>
                      {user.actif ? "Actif" : "Désactivé"}
                    </td>

                    <td>
                      <button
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
              </tbody>
            </table>
          </>
        )}
      </main>
    </div>
  );
}

export default AdminDashboard;
