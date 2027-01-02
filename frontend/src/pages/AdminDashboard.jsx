 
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

const API = "http://localhost:5000/api";

const champStyle = {
  width: "100%",
  padding: "11px 13px",
  border: "1px solid #d5e0ef",
  borderRadius: "8px",
  outline: "none",
  boxSizing: "border-box",
  marginTop: "6px"
};

const labelStyle = {
  display: "block",
  fontWeight: "600",
  color: "#25435e",
  marginBottom: "15px"
};

function PasswordEye({ visible }) {
  return visible ? (
    // Œil ouvert
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  ) : (
    // Œil fermé
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M3 3l18 18" />
      <path d="M10.6 10.6a2 2 0 0 0 2.8 2.8" />
      <path d="M9.9 5.2A10.8 10.8 0 0 1 12 5c6.5 0 10 7 10 7a15 15 0 0 1-3 3.8" />
      <path d="M6.2 6.2C3.5 8.1 2 12 2 12s3.5 7 10 7a10.8 10.8 0 0 0 4-.8" />
    </svg>
  );
}

function AdminDashboard() {
  const navigate = useNavigate();

  const [utilisateurs, setUtilisateurs] = useState([]);
  const [rolesModifies, setRolesModifies] = useState({});
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState("");
  const [message, setMessage] = useState("");
  const [recherche, setRecherche] = useState("");
  const [sectionActive, setSectionActive] = useState("overview");

  // Etats du formulaire de création
  const [afficherFormulaire, setAfficherFormulaire] = useState(false);
  const [groupes, setGroupes] = useState([]);
  const [creationEnCours, setCreationEnCours] = useState(false);
  const [voirMotDePasse, setVoirMotDePasse] = useState(false);
  const [voirConfirmation, setVoirConfirmation] = useState(false);

  const [formulaire, setFormulaire] = useState({
    nom: "",
    prenom: "",
    email: "",
    telephone: "",
    password: "",
    confirmation: "",
    roles: [],

    matricule: "",
    dateNaissance: "",
    adresse: "",
    niveau: "",
    groupeId: "",

    matriculeEnseignant: "",
    specialite: "",
    grade: "",
    departement: "",
    bureau: ""
  });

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
      const response = await fetch(`${API}/admin/users`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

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

  // Charger les groupes depuis MongoDB
  const chargerGroupes = async () => {
    try {
      const response = await fetch(`${API}/personnel/groupes`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Erreur de chargement des groupes.");
      }

      setGroupes(Array.isArray(data) ? data : data.groupes || []);
    } catch (error) {
      setErreur(error.message);
    }
  };

  useEffect(() => {
    chargerUtilisateurs();
    chargerGroupes();
  }, []);

  // Modifier un champ du formulaire
  const modifierChamp = (e) => {
    const { name, value } = e.target;

    setFormulaire((ancien) => ({
      ...ancien,
      [name]: value
    }));
  };

  // Sélectionner plusieurs rôles
  const changerRoleCreation = (role) => {
    setFormulaire((ancien) => ({
      ...ancien,
      roles: ancien.roles.includes(role)
        ? ancien.roles.filter((r) => r !== role)
        : [...ancien.roles, role]
    }));
  };

  // Choisir le groupe de l'étudiant
  const changerGroupe = (e) => {
    const groupeId = e.target.value;
    const groupe = groupes.find((g) => g._id === groupeId);

    setFormulaire((ancien) => ({
      ...ancien,
      groupeId,
      niveau: groupe?.niveau || ""
    }));
  };

  // Réinitialiser le formulaire
  const reinitialiserFormulaire = () => {
    setFormulaire({
      nom: "",
      prenom: "",
      email: "",
      telephone: "",
      password: "",
      confirmation: "",
      roles: [],
      matricule: "",
      dateNaissance: "",
      adresse: "",
      niveau: "",
      groupeId: "",
      matriculeEnseignant: "",
      specialite: "",
      grade: "",
      departement: "",
      bureau: ""
    });

    setVoirMotDePasse(false);
    setVoirConfirmation(false);
  };

  // Créer un utilisateur
  const creerUtilisateur = async (e) => {
    e.preventDefault();

    setErreur("");
    setMessage("");

    if (formulaire.roles.length === 0) {
      setErreur("Veuillez sélectionner au moins un rôle.");
      return;
    }

    if (formulaire.password.length < 8) {
      setErreur("Le mot de passe doit contenir au moins 8 caractères.");
      return;
    }

    if (formulaire.password !== formulaire.confirmation) {
      setErreur("Les deux mots de passe ne correspondent pas.");
      return;
    }

    if (formulaire.roles.includes("ETUDIANT")) {
      if (
        !formulaire.matricule ||
        !formulaire.dateNaissance ||
        !formulaire.adresse ||
        !formulaire.niveau ||
        !formulaire.groupeId
      ) {
        setErreur("Veuillez remplir tous les champs de l'étudiant.");
        return;
      }
    }

    if (formulaire.roles.includes("ENSEIGNANT")) {
      if (
        !formulaire.matriculeEnseignant ||
        !formulaire.specialite ||
        !formulaire.grade ||
        !formulaire.departement
      ) {
        setErreur("Veuillez remplir tous les champs de l'enseignant.");
        return;
      }
    }

    const donnees = {
      nom: formulaire.nom,
      prenom: formulaire.prenom,
      email: formulaire.email,
      telephone: formulaire.telephone || null,
      password: formulaire.password,
      roles: formulaire.roles,

      matricule: formulaire.matricule,
      dateNaissance: formulaire.dateNaissance,
      adresse: formulaire.adresse,
      niveau: formulaire.niveau,
      groupeId: formulaire.groupeId,

      matriculeEnseignant: formulaire.matriculeEnseignant,
      specialite: formulaire.specialite,
      grade: formulaire.grade,
      departement: formulaire.departement,
      bureau: formulaire.bureau || null
    };

    try {
      setCreationEnCours(true);

      const response = await fetch(`${API}/admin/users`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(donnees)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Erreur lors de la création.");
      }

      setMessage("Utilisateur créé avec succès.");
      setErreur("");

      reinitialiserFormulaire();
      setAfficherFormulaire(false);

      await chargerUtilisateurs();
    } catch (error) {
      setErreur(error.message);
    } finally {
      setCreationEnCours(false);
    }
  };

  // Cocher / décocher un rôle pour un utilisateur dans le tableau
  const toggleRoleUtilisateur = (user, role) => {
    const rolesActuels = rolesModifies[user._id] ?? user.roles ?? [];
    const nouveauxRoles = rolesActuels.includes(role)
      ? rolesActuels.filter((r) => r !== role)
      : [...rolesActuels, role];

    setRolesModifies((prev) => ({
      ...prev,
      [user._id]: nouveauxRoles
    }));
  };

  // Modifier les rôles d'un utilisateur
  const modifierRoles = async (userId) => {
    try {
      const roles = rolesModifies[userId];

      if (!roles || roles.length === 0) {
        setErreur("Un utilisateur doit avoir au moins un rôle.");
        setMessage("");
        return;
      }

      const response = await fetch(
        `${API}/admin/users/${userId}/roles`,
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
        `${API}/admin/users/${user._id}/status`,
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

        <div className="admin-sidebar-content">

          {/* LOGO */}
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

          {/* PROFIL */}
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

              {/* CHANGER D'ESPACE */}
              <RoleSwitcher />

              {/* DECONNEXION */}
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

          {/* MENU */}
          <div>
            <nav className="admin-nav">
              <a
                href="#overview"
                className={`admin-nav-item ${sectionActive === "overview" ? "active" : ""}`}
                onClick={() => setSectionActive("overview")}
              >
                Tableau de bord
              </a>

              <a
                href="#users"
                className={`admin-nav-item ${sectionActive === "users" ? "active" : ""}`}
                onClick={() => setSectionActive("users")}
              >
                Gestion des utilisateurs
              </a>
            </nav>
          </div>

        </div>

      </aside>

      {/* CONTENU PRINCIPAL */}
      <div className="admin-main">

        {/* BARRE SUPERIEURE */}
        <header className="admin-topbar">
          <div>
            <div className="admin-breadcrumb">
              {sectionActive === "users"
                ? "Gestion des utilisateurs"
                : "Tableau de bord"}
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

            <div
              className="admin-panel-header"
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                flexWrap: "wrap",
                gap: "12px"
              }}
            >
              <h3>
                Gestion des utilisateurs
              </h3>

              <button
                type="button"
                onClick={() => {
                  setAfficherFormulaire(!afficherFormulaire);
                  setErreur("");
                  setMessage("");
                }}
                style={{
                  background: "#075985",
                  color: "white",
                  border: "none",
                  borderRadius: "8px",
                  padding: "11px 17px",
                  fontWeight: "600",
                  cursor: "pointer"
                }}
              >
                {afficherFormulaire
                  ? "Fermer le formulaire"
                  : "+ Ajouter un utilisateur"}
              </button>
            </div>

            {/* MESSAGES */}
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

            {/* FORMULAIRE DE CREATION */}
            {afficherFormulaire && (
              <div
                style={{
                  background: "#f7faff",
                  border: "1px solid #d5e0ef",
                  borderRadius: "12px",
                  padding: "22px",
                  margin: "20px 0"
                }}
              >

                <h3 style={{ color: "#123b5d", marginTop: 0 }}>
                  Créer un nouvel utilisateur
                </h3>

                <form onSubmit={creerUtilisateur}>

                  {/* INFORMATIONS GENERALES */}
                  <h4>Informations générales</h4>

                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
                      gap: "0 18px"
                    }}
                  >
                    <label style={labelStyle}>
                      Nom *
                      <input
                        style={champStyle}
                        name="nom"
                        value={formulaire.nom}
                        onChange={modifierChamp}
                        required
                      />
                    </label>

                    <label style={labelStyle}>
                      Prénom *
                      <input
                        style={champStyle}
                        name="prenom"
                        value={formulaire.prenom}
                        onChange={modifierChamp}
                        required
                      />
                    </label>

                    <label style={labelStyle}>
                      Adresse e-mail *
                      <input
                        style={champStyle}
                        type="email"
                        name="email"
                        value={formulaire.email}
                        onChange={modifierChamp}
                        required
                      />
                    </label>

                    <label style={labelStyle}>
                      Téléphone
                      <input
                        style={champStyle}
                        name="telephone"
                        value={formulaire.telephone}
                        onChange={modifierChamp}
                      />
                    </label>
                  </div>

                  {/* MOT DE PASSE */}
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
                      gap: "18px"
                    }}
                  >
                    <label style={labelStyle}>
                      Mot de passe *
                      <div style={{ display: "flex", gap: "7px" }}>
                        <input
                          style={champStyle}
                          type={voirMotDePasse ? "text" : "password"}
                          name="password"
                          value={formulaire.password}
                          onChange={modifierChamp}
                          minLength={8}
                          required
                        />
                       <button
  type="button"
  onClick={() => setVoirMotDePasse(!voirMotDePasse)}
  aria-label={voirMotDePasse ? "Masquer le mot de passe" : "Afficher le mot de passe"}
  title={voirMotDePasse ? "Masquer le mot de passe" : "Afficher le mot de passe"}
  style={{
    marginTop: "6px",
    width: "44px",
    minWidth: "44px",
    height: "44px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    border: "1px solid #d5e0ef",
    borderRadius: "8px",
    background: "white",
    color: "#25435e",
    cursor: "pointer"
  }}
>
  <PasswordEye visible={voirMotDePasse} />
</button>
                      </div>
                    </label>

                    <label style={labelStyle}>
                      Confirmer le mot de passe *
                      <div style={{ display: "flex", gap: "7px" }}>
                        <input
                          style={champStyle}
                          type={voirConfirmation ? "text" : "password"}
                          name="confirmation"
                          value={formulaire.confirmation}
                          onChange={modifierChamp}
                          required
                        />

                         <button
  type="button"
  onClick={() => setVoirConfirmation(!voirConfirmation)}
  aria-label={voirConfirmation ? "Masquer le mot de passe" : "Afficher le mot de passe"}
  title={voirConfirmation ? "Masquer le mot de passe" : "Afficher le mot de passe"}
  style={{
    marginTop: "6px",
    width: "44px",
    minWidth: "44px",
    height: "44px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    border: "1px solid #d5e0ef",
    borderRadius: "8px",
    background: "white",
    color: "#25435e",
    cursor: "pointer"
  }}
>
  <PasswordEye visible={voirConfirmation} />
</button>
                      </div>
                    </label>
                  </div>

                  <hr style={{ border: 0, borderTop: "1px solid #d5e0ef", margin: "20px 0" }} />

                  {/* ROLES */}
                  <h4>Choisir le ou les rôles *</h4>

                  <p style={{ color: "#64748b", fontSize: "14px" }}>
                    Vous pouvez sélectionner plusieurs rôles pour un même compte.
                  </p>

                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))",
                      gap: "10px",
                      marginBottom: "20px"
                    }}
                  >
                    {ROLES.map((role) => (
                      <label
                        key={role}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "9px",
                          padding: "12px",
                          border: formulaire.roles.includes(role)
                            ? "1px solid #1769aa"
                            : "1px solid #d5e0ef",
                          borderRadius: "8px",
                          background: formulaire.roles.includes(role)
                            ? "#e8f3ff"
                            : "white",
                          cursor: "pointer",
                          fontWeight: "600",
                          fontSize: "13px"
                        }}
                      >
                        <input
                          type="checkbox"
                          checked={formulaire.roles.includes(role)}
                          onChange={() => changerRoleCreation(role)}
                        />
                        {role}
                      </label>
                    ))}
                  </div>

                  {/* INFORMATIONS ETUDIANT */}
                  {formulaire.roles.includes("ETUDIANT") && (
                    <div
                      style={{
                        background: "white",
                        border: "1px solid #cbdced",
                        borderRadius: "10px",
                        padding: "18px",
                        marginBottom: "18px"
                      }}
                    >
                      <h4 style={{ color: "#075985", marginTop: 0 }}>
                        Informations de l'étudiant
                      </h4>

                      <div
                        style={{
                          display: "grid",
                          gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
                          gap: "0 18px"
                        }}
                      >
                        <label style={labelStyle}>
                          Matricule étudiant *
                          <input
                            style={champStyle}
                            name="matricule"
                            value={formulaire.matricule}
                            onChange={modifierChamp}
                            required
                          />
                        </label>

                        <label style={labelStyle}>
                          Date de naissance *
                          <input
                            style={champStyle}
                            type="date"
                            name="dateNaissance"
                            value={formulaire.dateNaissance}
                            onChange={modifierChamp}
                            max={new Date().toISOString().split("T")[0]}
                            required
                          />
                        </label>

                        <label style={labelStyle}>
                          Adresse *
                          <input
                            style={champStyle}
                            name="adresse"
                            value={formulaire.adresse}
                            onChange={modifierChamp}
                            required
                          />
                        </label>

                        <label style={labelStyle}>
                          Groupe *
                          <select
                            style={champStyle}
                            value={formulaire.groupeId}
                            onChange={changerGroupe}
                            required
                          >
                            <option value="">
                              -- Sélectionner un groupe --
                            </option>

                            {groupes.map((groupe) => (
                              <option
                                key={groupe._id}
                                value={groupe._id}
                              >
                                {groupe.code} - {groupe.nom} ({groupe.niveau})
                              </option>
                            ))}
                          </select>
                        </label>

                        <label style={labelStyle}>
                          Niveau *
                          <input
                            style={champStyle}
                            name="niveau"
                            value={formulaire.niveau}
                            onChange={modifierChamp}
                            required
                          />
                        </label>
                      </div>

                      {groupes.length === 0 && (
                        <p style={{ color: "#b45309", fontSize: "13px" }}>
                          Aucun groupe disponible. Vérifie que des groupes existent dans la base de données.
                        </p>
                      )}
                    </div>
                  )}

                  {/* INFORMATIONS ENSEIGNANT */}
                  {formulaire.roles.includes("ENSEIGNANT") && (
                    <div
                      style={{
                        background: "white",
                        border: "1px solid #cbdced",
                        borderRadius: "10px",
                        padding: "18px",
                        marginBottom: "18px"
                      }}
                    >
                      <h4 style={{ color: "#075985", marginTop: 0 }}>
                        Informations de l'enseignant
                      </h4>

                      <div
                        style={{
                          display: "grid",
                          gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
                          gap: "0 18px"
                        }}
                      >
                        <label style={labelStyle}>
                          Matricule enseignant *
                          <input
                            style={champStyle}
                            name="matriculeEnseignant"
                            value={formulaire.matriculeEnseignant}
                            onChange={modifierChamp}
                            required
                          />
                        </label>

                        <label style={labelStyle}>
                          Spécialité *
                          <input
                            style={champStyle}
                            name="specialite"
                            value={formulaire.specialite}
                            onChange={modifierChamp}
                            required
                          />
                        </label>

                        <label style={labelStyle}>
                          Grade *
                          <input
                            style={champStyle}
                            name="grade"
                            value={formulaire.grade}
                            onChange={modifierChamp}
                            required
                          />
                        </label>

                        <label style={labelStyle}>
                          Département *
                          <input
                            style={champStyle}
                            name="departement"
                            value={formulaire.departement}
                            onChange={modifierChamp}
                            required
                          />
                        </label>

                        <label style={labelStyle}>
                          Bureau
                          <input
                            style={champStyle}
                            name="bureau"
                            value={formulaire.bureau}
                            onChange={modifierChamp}
                          />
                        </label>
                      </div>
                    </div>
                  )}

                  {/* BOUTONS */}
                  <div
                    style={{
                      display: "flex",
                      gap: "10px",
                      flexWrap: "wrap",
                      marginTop: "20px"
                    }}
                  >
                    <button
                      type="submit"
                      disabled={creationEnCours}
                      style={{
                        background: "#087443",
                        color: "white",
                        border: "none",
                        borderRadius: "8px",
                        padding: "12px 20px",
                        fontWeight: "600",
                        cursor: creationEnCours ? "not-allowed" : "pointer"
                      }}
                    >
                      {creationEnCours
                        ? "Création en cours..."
                        : "Créer l'utilisateur"}
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        reinitialiserFormulaire();
                        setAfficherFormulaire(false);
                        setErreur("");
                      }}
                      style={{
                        background: "#64748b",
                        color: "white",
                        border: "none",
                        borderRadius: "8px",
                        padding: "12px 20px",
                        fontWeight: "600",
                        cursor: "pointer"
                      }}
                    >
                      Annuler
                    </button>
                  </div>

                </form>
              </div>
            )}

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

            {/* TABLEAU */}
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
                          <div className="admin-roles-checkboxes">
                            {ROLES.map((role) => {
                              const rolesSelectionnes =
                                rolesModifies[user._id] ?? user.roles ?? [];
                              const estCoche = rolesSelectionnes.includes(role);

                              return (
                                <label
                                  key={role}
                                  className={`admin-role-checkbox ${estCoche ? "checked" : ""}`}
                                >
                                  <input
                                    type="checkbox"
                                    checked={estCoche}
                                    onChange={() => toggleRoleUtilisateur(user, role)}
                                  />
                                  <span>{role}</span>
                                </label>
                              );
                            })}
                          </div>

                          <button
                            type="button"
                            className="admin-save-roles-btn"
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
