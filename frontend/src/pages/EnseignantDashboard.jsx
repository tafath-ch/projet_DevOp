import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import RoleSwitcher from "../components/RoleSwitcher";
import { parseStoredUser } from "../utils/authUtils";
import "./EnseignantDashboard.css";

const API_ORIGIN = import.meta.env.VITE_API_URL || "http://localhost:5000";
const API_BASE = `${API_ORIGIN}/api/enseignant`;
const STATUTS_APPEL = ["PRESENT", "ABSENT", "RETARD", "JUSTIFIE"];

const VUE_LABELS = {
  dashboard: "Tableau de bord",
  emploi: "Mon emploi du temps",
  etudiants: "Mes groupes & étudiants",
  appel: "Saisie des absences",
  stats: "Statistiques & Export",
  signalements: "Signalements Discipline",
  notifications: "Notifications",
  profil: "Mon profil"
};

function getInitiales(prenom, nom) {
  const p = (prenom || "").trim().charAt(0).toUpperCase();
  const n = (nom || "").trim().charAt(0).toUpperCase();
  return `${p}${n}` || "EN";
}

function EnseignantDashboard() {
  const navigate = useNavigate();
  const [onglet, setOnglet] = useState("dashboard");
  const [sidebarOuverte, setSidebarOuverte] = useState(false);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState("");
  const [message, setMessage] = useState("");

  // Données API
  const [profil, setProfil] = useState(null);
  const [emplois, setEmplois] = useState([]);
  const [seances, setSeances] = useState([]);
  const [statistiques, setStatistiques] = useState(null);
  const [etudiantsGroupe, setEtudiantsGroupe] = useState([]);
  const [signalements, setSignalements] = useState([]);
  const [notifications, setNotifications] = useState([]);

  // Barre de recherche globale
  const [recherche, setRecherche] = useState("");
  const [searchFocus, setSearchFocus] = useState(false);

  // Filtre groupe sur "Mes groupes & étudiants"
  const [filtreGroupe, setFiltreGroupe] = useState("TOUS");

  // Filtre période sur "Statistiques & Export"
  const [dateDebutStats, setDateDebutStats] = useState("");
  const [dateFinStats, setDateFinStats] = useState("");

  // Création d'une séance
  const [emploiSelectionne, setEmploiSelectionne] = useState("");
  const [dateSeance, setDateSeance] = useState(() => new Date().toISOString().slice(0, 10));

  // Saisie d'appel pour une séance
  const [seanceActive, setSeanceActive] = useState(null);
  const [etudiantsAppel, setEtudiantsAppel] = useState([]);
  const [alertesSeuil, setAlertesSeuil] = useState([]);
  const [enregistrementEnCours, setEnregistrementEnCours] = useState(false);

  // Formulaire de signalement disciplinaire + pièces jointes
  const [sigEtudiantId, setSigEtudiantId] = useState("");
  const [sigMotif, setSigMotif] = useState("");
  const [sigDescription, setSigDescription] = useState("");
  const [sigGravite, setSigGravite] = useState("MOYEN");
  const [sigPiecesJointes, setSigPiecesJointes] = useState([]);
  const [sigFichiers, setSigFichiers] = useState([]);
  const [nouvellePieceRef, setNouvellePieceRef] = useState("");

  // Changement de mot de passe (profil)
  const [motDePasseActuel, setMotDePasseActuel] = useState("");
  const [nouveauMotDePasse, setNouveauMotDePasse] = useState("");
  const [confirmationMotDePasse, setConfirmationMotDePasse] = useState("");
  const [majMdpEnCours, setMajMdpEnCours] = useState(false);

  const utilisateur = parseStoredUser(
    typeof localStorage !== "undefined" ? localStorage.getItem("utilisateur") : null
  );
  const token = typeof localStorage !== "undefined" ? localStorage.getItem("token") : null;

  const chargerStatistiques = async (debut = dateDebutStats, fin = dateFinStats) => {
    if (!token) return;
    const params = new URLSearchParams();
    if (debut) params.set("dateDebut", debut);
    if (fin) params.set("dateFin", fin);
    const query = params.toString() ? `?${params.toString()}` : "";
    const resStats = await fetch(`${API_BASE}/statistiques${query}`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    if (resStats.ok) {
      setStatistiques(await resStats.json());
    }
  };

  const chargerDonneesInitiales = async () => {
    if (!token) return;
    const headers = { Authorization: `Bearer ${token}` };

    const [resProfil, resEmplois, resSeances, resEtudiants, resSig, resNotifs] = await Promise.all([
      fetch(`${API_BASE}/profil`, { headers }),
      fetch(`${API_BASE}/emplois-du-temps`, { headers }),
      fetch(`${API_BASE}/seances`, { headers }),
      fetch(`${API_BASE}/etudiants`, { headers }),
      fetch(`${API_BASE}/signalements`, { headers }),
      fetch(`${API_BASE}/notifications`, { headers })
    ]);

    if (resProfil.ok) setProfil(await resProfil.json());
    if (resEmplois.ok) {
      const dataEmplois = await resEmplois.json();
      setEmplois(dataEmplois);
      if (dataEmplois.length > 0 && !emploiSelectionne) {
        setEmploiSelectionne(dataEmplois[0]._id);
      }
    }
    if (resSeances.ok) setSeances(await resSeances.json());
    if (resEtudiants.ok) {
      const dataEtu = await resEtudiants.json();
      setEtudiantsGroupe(dataEtu);
      if (dataEtu.length > 0 && !sigEtudiantId) {
        setSigEtudiantId(dataEtu[0]._id);
      }
    }
    if (resSig.ok) setSignalements(await resSig.json());
    if (resNotifs.ok) setNotifications(await resNotifs.json());

    await chargerStatistiques();
  };

  useEffect(() => {
    let actif = true;
    const init = async () => {
      try {
        await chargerDonneesInitiales();
      } catch (err) {
        if (actif) setErreur(err.message || "Erreur de chargement.");
      } finally {
        if (actif) setChargement(false);
      }
    };
    init();
    return () => {
      actif = false;
    };
  }, []);

  const changerOnglet = (cible) => {
    setOnglet(cible);
    setSidebarOuverte(false);
    setSearchFocus(false);
  };

  const handleDeconnexion = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("utilisateur");
    navigate("/");
  };

  const handleCreerSeance = async (e) => {
    e.preventDefault();
    setErreur("");
    setMessage("");
    try {
      const response = await fetch(`${API_BASE}/seances`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          emploiDuTempsId: emploiSelectionne,
          date: dateSeance
        })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Impossible de créer la séance.");

      if (data.dejaExistante) {
        setMessage("Cette séance existait déjà pour cette date — ouverture de la feuille d'appel.");
        await chargerDonneesInitiales();
        await ouvrirAppelSeance(data.seance);
      } else {
        setMessage("Séance créée avec succès. Vous pouvez maintenant faire l'appel.");
        await chargerDonneesInitiales();
      }
    } catch (err) {
      setErreur(err.message);
    }
  };

  const handleChangerStatutSeance = async (seanceId, nouveauStatut) => {
    setErreur("");
    setMessage("");
    try {
      const response = await fetch(`${API_BASE}/seances/${seanceId}/statut`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ statut: nouveauStatut })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Impossible de modifier le statut.");
      setMessage(data.message);
      await chargerDonneesInitiales();
    } catch (err) {
      setErreur(err.message);
    }
  };

  const ouvrirAppelSeance = async (seance) => {
    setErreur("");
    setMessage("");
    setAlertesSeuil([]);
    try {
      const response = await fetch(`${API_BASE}/seances/${seance._id}/etudiants`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Erreur chargement des étudiants.");

      setSeanceActive(data.seance);
      setEtudiantsAppel(data.etudiants);
      changerOnglet("appel");
    } catch (err) {
      setErreur(err.message);
    }
  };

  const ouvrirPointageRapide = () => {
    const seanceEnAttente = seances.find((s) => s.statut !== "TERMINEE") || seances[0];
    if (seanceEnAttente) {
      ouvrirAppelSeance(seanceEnAttente);
    } else {
      changerOnglet("emploi");
    }
  };

  const modifierStatutEtudiant = (etudiantId, statut) => {
    setEtudiantsAppel((prev) =>
      prev.map((item) =>
        item.etudiantId === etudiantId ? { ...item, statut } : item
      )
    );
  };

  const marquerTousPresents = () => {
    setEtudiantsAppel((prev) => prev.map((item) => ({ ...item, statut: "PRESENT" })));
  };

  const modifierRemarqueEtudiant = (etudiantId, remarque) => {
    setEtudiantsAppel((prev) =>
      prev.map((item) =>
        item.etudiantId === etudiantId ? { ...item, remarque } : item
      )
    );
  };

  const handleEnregistrerAbsences = async () => {
    if (!seanceActive) return;
    setErreur("");
    setMessage("");
    setAlertesSeuil([]);
    setEnregistrementEnCours(true);

    try {
      const response = await fetch(`${API_BASE}/seances/${seanceActive._id}/absences`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          absences: etudiantsAppel.map((e) => ({
            etudiantId: e.etudiantId,
            statut: e.statut,
            remarque: e.remarque
          }))
        })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Erreur d'enregistrement.");

      setMessage(data.message);
      setAlertesSeuil(data.alertesSeuil || []);
      await chargerDonneesInitiales();
    } catch (err) {
      setErreur(err.message);
    } finally {
      setEnregistrementEnCours(false);
    }
  };

  const telechargerFichier = async (endpoint, filename, fallbackErr) => {
    setErreur("");
    try {
      const params = new URLSearchParams();
      if (dateDebutStats) params.set("dateDebut", dateDebutStats);
      if (dateFinStats) params.set("dateFin", dateFinStats);
      const query = params.toString() ? `?${params.toString()}` : "";

      const response = await fetch(`${API_BASE}${endpoint}${query}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!response.ok) throw new Error(fallbackErr);

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = filename;
      link.click();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      setErreur(err.message);
    }
  };

  const handleExporterCsv = () => {
    telechargerFichier(
      "/statistiques/export",
      "statistiques-absences.csv",
      "Erreur lors de l'export CSV."
    );
  };

  const handleExporterPdf = () => {
    telechargerFichier(
      "/statistiques/export-pdf",
      "statistiques-absences.pdf",
      "Erreur lors de l'export PDF."
    );
  };

  const handleFiltrerStats = async (e) => {
    e.preventDefault();
    setErreur("");
    try {
      await chargerStatistiques(dateDebutStats, dateFinStats);
      setMessage("Statistiques filtrées sur la période sélectionnée.");
    } catch (err) {
      setErreur(err.message);
    }
  };

  const handleResetFiltreStats = async () => {
    setDateDebutStats("");
    setDateFinStats("");
    setMessage("");
    await chargerStatistiques("", "");
  };

  // Bouton rapide "Signaler" depuis une ligne étudiant
  const ouvrirSignalementRapide = (etudiantId, motifSuggere = "") => {
    setSigEtudiantId(etudiantId);
    if (motifSuggere) setSigMotif(motifSuggere);
    setErreur("");
    setMessage("");
    changerOnglet("signalements");
  };

  // Gestion des pièces jointes (vrais fichiers uploadés + références/liens)
  const handleAjoutFichiers = (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    setSigFichiers((prev) => [...prev, ...files].slice(0, 5));
    e.target.value = "";
  };

  const handleRetirerFichier = (index) => {
    setSigFichiers((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleAjouterPieceRef = () => {
    const val = nouvellePieceRef.trim();
    if (!val) return;
    setSigPiecesJointes((prev) => (prev.includes(val) ? prev : [...prev, val]));
    setNouvellePieceRef("");
  };

  const handleRetirerPiece = (piece) => {
    setSigPiecesJointes((prev) => prev.filter((item) => item !== piece));
  };

  const handleCreerSignalement = async (e) => {
    e.preventDefault();
    setErreur("");
    setMessage("");
    try {
      const formData = new FormData();
      formData.append("etudiantId", sigEtudiantId);
      formData.append("motif", sigMotif);
      formData.append("description", sigDescription);
      formData.append("niveauGravite", sigGravite);
      formData.append("piecesJointes", JSON.stringify(sigPiecesJointes));
      sigFichiers.forEach((file) => formData.append("fichiers", file));

      const response = await fetch(`${API_BASE}/signalements`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`
        },
        body: formData
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Erreur lors du signalement.");

      setMessage(data.message);
      setSigMotif("");
      setSigDescription("");
      setSigPiecesJointes([]);
      setSigFichiers([]);
      setNouvellePieceRef("");
      await chargerDonneesInitiales();
    } catch (err) {
      setErreur(err.message);
    }
  };

  // Notifications
  const handleMarquerNotificationLue = async (notifId) => {
    try {
      const response = await fetch(`${API_BASE}/notifications/${notifId}/lire`, {
        method: "PATCH",
        headers: { Authorization: `Bearer ${token}` }
      });
      if (response.ok) {
        setNotifications((prev) =>
          prev.map((n) => (n._id === notifId ? { ...n, lu: true } : n))
        );
      }
    } catch (err) {
      setErreur(err.message);
    }
  };

  const handleMarquerToutesLues = async () => {
    try {
      const response = await fetch(`${API_BASE}/notifications/lire-tout`, {
        method: "PATCH",
        headers: { Authorization: `Bearer ${token}` }
      });
      if (response.ok) {
        setNotifications((prev) => prev.map((n) => ({ ...n, lu: true })));
        setMessage("Toutes les notifications ont été marquées comme lues.");
      }
    } catch (err) {
      setErreur(err.message);
    }
  };

  const handleChangerMotDePasse = async (e) => {
    e.preventDefault();
    setErreur("");
    setMessage("");

    if (nouveauMotDePasse !== confirmationMotDePasse) {
      setErreur("Les nouveaux mots de passe ne correspondent pas.");
      return;
    }

    if (nouveauMotDePasse.length < 8) {
      setErreur("Le nouveau mot de passe doit contenir au moins 8 caractères.");
      return;
    }

    setMajMdpEnCours(true);
    try {
      const response = await fetch(`${API_BASE}/profil/mot-de-passe`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          motDePasseActuel,
          nouveauMotDePasse,
          confirmationMotDePasse
        })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Erreur lors du changement de mot de passe.");

      setMessage(data.message);
      setMotDePasseActuel("");
      setNouveauMotDePasse("");
      setConfirmationMotDePasse("");
    } catch (err) {
      setErreur(err.message);
    } finally {
      setMajMdpEnCours(false);
    }
  };

  // Valeurs calculées
  const nomComplet = profil?.enseignant?.userId
    ? `${profil.enseignant.userId.prenom || ""} ${profil.enseignant.userId.nom || ""}`.trim()
    : utilisateur
      ? `${utilisateur.prenom || ""} ${utilisateur.nom || ""}`.trim()
      : "Enseignant";

  const initiales = getInitiales(
    profil?.enseignant?.userId?.prenom || utilisateur?.prenom,
    profil?.enseignant?.userId?.nom || utilisateur?.nom
  );

  const departementLabel = profil?.enseignant?.departement || "Dépt. Informatique";
  const gradeLabel = profil?.enseignant?.grade || "Enseignant";
  const nbNotifsNonLues = notifications.filter((n) => !n.lu).length;
  const seancesEnAttente = seances.filter((s) => s.statut !== "TERMINEE");

  const termeRecherche = recherche.trim().toLowerCase();

  // Résultats de recherche globale
  const resultatsEtudiants = useMemo(() => {
    if (!termeRecherche) return etudiantsGroupe;
    return etudiantsGroupe.filter((etu) => {
      const haystack = `${etu.matricule || ""} ${etu.userId?.prenom || ""} ${etu.userId?.nom || ""} ${etu.userId?.email || ""} ${etu.groupeId?.code || ""}`.toLowerCase();
      return haystack.includes(termeRecherche);
    });
  }, [etudiantsGroupe, termeRecherche]);

  const resultatsSeances = useMemo(() => {
    if (!termeRecherche) return seances;
    return seances.filter((s) => {
      const haystack = `${s.moduleId?.code || ""} ${s.moduleId?.nom || ""} ${s.groupeId?.code || ""} ${s.salle || ""} ${s.statut || ""}`.toLowerCase();
      return haystack.includes(termeRecherche);
    });
  }, [seances, termeRecherche]);

  const resultatsEmplois = useMemo(() => {
    if (!termeRecherche) return emplois;
    return emplois.filter((e) => {
      const haystack = `${e.jour || ""} ${e.moduleId?.code || ""} ${e.moduleId?.nom || ""} ${e.groupeId?.code || ""} ${e.salle || ""}`.toLowerCase();
      return haystack.includes(termeRecherche);
    });
  }, [emplois, termeRecherche]);

  const groupesDisponibles = useMemo(() => {
    const map = new Map();
    etudiantsGroupe.forEach((etu) => {
      if (etu.groupeId?._id) {
        map.set(etu.groupeId._id, etu.groupeId.code || etu.groupeId.nom || "Groupe");
      }
    });
    return Array.from(map.entries());
  }, [etudiantsGroupe]);

  const etudiantsFiltresVue = useMemo(() => {
    if (filtreGroupe === "TOUS") return resultatsEtudiants;
    return resultatsEtudiants.filter((etu) => etu.groupeId?._id === filtreGroupe);
  }, [resultatsEtudiants, filtreGroupe]);

  // Map des absences cumulées par étudiant depuis les statistiques
  const absencesParEtudiantId = useMemo(() => {
    const map = new Map();
    (statistiques?.etudiants || []).forEach((st) => {
      const prev = map.get(st.etudiantId) || { absents: 0, retards: 0, alerte: false };
      map.set(st.etudiantId, {
        absents: prev.absents + (st.absents || 0),
        retards: prev.retards + (st.retards || 0),
        alerte: prev.alerte || Boolean(st.seuilDepasse)
      });
    });
    return map;
  }, [statistiques]);

  const statsEtudiantsFiltres = useMemo(() => {
    const list = statistiques?.etudiants || [];
    if (!termeRecherche) return list;
    return list.filter((e) => {
      const haystack = `${e.matricule || ""} ${e.prenom || ""} ${e.nom || ""} ${e.moduleCode || ""} ${e.moduleNom || ""} ${e.groupeCode || ""}`.toLowerCase();
      return haystack.includes(termeRecherche);
    });
  }, [statistiques, termeRecherche]);

  const dateAujourdhui = new Date().toLocaleDateString("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric"
  });

  return (
    <div className="ens-shell">
      {/* Sidebar gauche */}
      <aside className={`ens-sidebar ${sidebarOuverte ? "open" : ""}`}>
        <div>
          <div className="ens-brand">
            <div className="ens-brand-logo">UB</div>
            <div>
              <div className="ens-brand-title">Univ. Béjaïa</div>
              <div className="ens-brand-sub">Espace Enseignant</div>
            </div>
          </div>

          <div className="ens-nav-label">Menu académique</div>
          <nav className="ens-nav">
            <button
              type="button"
              className={`ens-nav-item ${onglet === "dashboard" ? "active" : ""}`}
              onClick={() => changerOnglet("dashboard")}
            >
              <span className="ens-nav-item-left">
                <span className="ens-nav-icon">⊞</span>
                <span>Tableau de bord</span>
              </span>
            </button>

            <button
              type="button"
              className={`ens-nav-item ${onglet === "emploi" ? "active" : ""}`}
              onClick={() => changerOnglet("emploi")}
            >
              <span className="ens-nav-item-left">
                <span className="ens-nav-icon">▦</span>
                <span>Mon emploi du temps</span>
              </span>
            </button>

            <button
              type="button"
              className={`ens-nav-item ${onglet === "etudiants" ? "active" : ""}`}
              onClick={() => changerOnglet("etudiants")}
            >
              <span className="ens-nav-item-left">
                <span className="ens-nav-icon">👥</span>
                <span>Mes groupes & étudiants</span>
              </span>
              {etudiantsGroupe.length > 0 && (
                <span className="ens-nav-badge">{etudiantsGroupe.length}</span>
              )}
            </button>

            <button
              type="button"
              className={`ens-nav-item ${onglet === "appel" ? "active" : ""}`}
              onClick={() => changerOnglet("appel")}
            >
              <span className="ens-nav-item-left">
                <span className="ens-nav-icon">✓</span>
                <span>Saisie des absences</span>
              </span>
              {seancesEnAttente.length > 0 && (
                <span className="ens-nav-badge warn">{seancesEnAttente.length}</span>
              )}
            </button>

            <button
              type="button"
              className={`ens-nav-item ${onglet === "stats" ? "active" : ""}`}
              onClick={() => changerOnglet("stats")}
            >
              <span className="ens-nav-item-left">
                <span className="ens-nav-icon">📊</span>
                <span>Statistiques & Export</span>
              </span>
            </button>

            <button
              type="button"
              className={`ens-nav-item ${onglet === "signalements" ? "active" : ""}`}
              onClick={() => changerOnglet("signalements")}
            >
              <span className="ens-nav-item-left">
                <span className="ens-nav-icon">⚠</span>
                <span>Signalements Discipline</span>
              </span>
              {signalements.length > 0 && (
                <span className="ens-nav-badge">{signalements.length}</span>
              )}
            </button>

            <button
              type="button"
              className={`ens-nav-item ${onglet === "notifications" ? "active" : ""}`}
              onClick={() => changerOnglet("notifications")}
            >
              <span className="ens-nav-item-left">
                <span className="ens-nav-icon">🔔</span>
                <span>Notifications</span>
              </span>
              {nbNotifsNonLues > 0 && (
                <span className="ens-nav-badge warn">{nbNotifsNonLues}</span>
              )}
            </button>

            <button
              type="button"
              className={`ens-nav-item ${onglet === "profil" ? "active" : ""}`}
              onClick={() => changerOnglet("profil")}
            >
              <span className="ens-nav-item-left">
                <span className="ens-nav-icon">👤</span>
                <span>Mon profil</span>
              </span>
            </button>
          </nav>
        </div>

        <div className="ens-sidebar-footer">
          <div className="ens-user-card">
            <div className="ens-user-card-row">
              <div className="ens-avatar">{initiales}</div>
              <div style={{ minWidth: 0 }}>
                <div className="ens-user-name">{nomComplet}</div>
                <div className="ens-user-dept">{departementLabel}</div>
              </div>
            </div>
          <RoleSwitcher />
            <button type="button" className="ens-logout-btn" onClick={handleDeconnexion}>
              Déconnexion
            </button>
          </div>
          <div className="ens-version">Portail LMD • Thème 5</div>
        </div>
      </aside>

      {/* Contenu principal */}
      <div className="ens-main">
        {/* Barre supérieure */}
        <header className="ens-topbar">
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <button
              type="button"
              className="ens-mobile-menu-btn"
              onClick={() => setSidebarOuverte((v) => !v)}
              aria-label="Ouvrir le menu"
            >
              ☰
            </button>
            <div className="ens-breadcrumb">
              <span>Université de Béjaïa</span>
              <span>›</span>
              <span>Espace Enseignant</span>
              <span>›</span>
              <strong>{VUE_LABELS[onglet]}</strong>
            </div>
          </div>

          <div className="ens-topbar-right">
            {/* Barre de recherche globale */}
            <div className="ens-search-wrapper">
              <span className="ens-search-icon">🔍</span>
              <input
                type="text"
                className="ens-search-input"
                placeholder="Rechercher étudiant, matricule, module, séance..."
                value={recherche}
                onFocus={() => setSearchFocus(true)}
                onBlur={() => setTimeout(() => setSearchFocus(false), 180)}
                onChange={(e) => setRecherche(e.target.value)}
              />
              {recherche && (
                <button
                  type="button"
                  className="ens-search-clear"
                  onClick={() => setRecherche("")}
                  aria-label="Effacer la recherche"
                >
                  ×
                </button>
              )}

              {searchFocus && termeRecherche && (
                <div className="ens-search-dropdown">
                  <div className="ens-search-group-title">
                    Étudiants ({resultatsEtudiants.length})
                  </div>
                  {resultatsEtudiants.slice(0, 5).map((etu) => (
                    <button
                      key={etu._id}
                      type="button"
                      className="ens-search-item"
                      onMouseDown={() => changerOnglet("etudiants")}
                    >
                      <span>{etu.userId?.prenom} {etu.userId?.nom} ({etu.matricule})</span>
                      <span className="statut-badge statut-info">{etu.groupeId?.code || "Grp"}</span>
                    </button>
                  ))}

                  <div className="ens-search-group-title">
                    Séances ({resultatsSeances.length})
                  </div>
                  {resultatsSeances.slice(0, 4).map((s) => (
                    <button
                      key={s._id}
                      type="button"
                      className="ens-search-item"
                      onMouseDown={() => ouvrirAppelSeance(s)}
                    >
                      <span>{s.moduleId?.nom} — {s.groupeId?.code}</span>
                      <span className="statut-badge statut-ok">
                        {new Date(s.date).toLocaleDateString("fr-FR")}
                      </span>
                    </button>
                  ))}

                  {resultatsEtudiants.length === 0 && resultatsSeances.length === 0 && (
                    <div className="ens-search-empty">Aucun résultat pour « {recherche} ».</div>
                  )}
                </div>
              )}
            </div>

            <button
              type="button"
              className="ens-bell-btn"
              onClick={() => changerOnglet("notifications")}
              title="Notifications"
            >
              🔔
              {nbNotifsNonLues > 0 && <span className="ens-bell-dot">{nbNotifsNonLues}</span>}
            </button>

            <button
              type="button"
              className="ens-profile-chip"
              onClick={() => changerOnglet("profil")}
            >
              <div className="ens-avatar" style={{ width: 28, height: 28, fontSize: 11 }}>
                {initiales}
              </div>
              <span>{nomComplet}</span>
            </button>
          </div>
        </header>

        <main className="ens-content">
          {erreur && <div className="alert-banner alert-error">{erreur}</div>}
          {message && <div className="alert-banner alert-success">{message}</div>}

          {alertesSeuil.length > 0 && (
            <div className="alert-banner alert-warning">
              <strong>Alertes automatiques de seuil déclenchées :</strong>
              <ul style={{ margin: "6px 0 0", paddingLeft: "20px" }}>
                {alertesSeuil.map((al) => (
                  <li key={al.etudiantId}>
                    {al.nomComplet} ({al.matricule}) : {al.totalAbsences}/{al.seuilMax} absences
                    {al.signalementAuto ? " — Signalement automatique transmis au conseil." : ""}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {chargement ? (
            <div className="panel-card">Chargement des données de l'espace enseignant...</div>
          ) : (
            <>
              {/* ========== VUE 1 : TABLEAU DE BORD ========== */}
              {onglet === "dashboard" && (
                <>
                  <section className="ens-welcome">
                    <div>
                      <span className="ens-welcome-pill">Espace Enseignant • Gestion des Absences & Discipline</span>
                      <h1>Bonjour, {nomComplet}</h1>
                      <p>
                        Bienvenue dans votre espace académique ({gradeLabel} — {departementLabel}).
                      </p>
                    </div>
                    <div className="ens-welcome-actions">
                      <div className="ens-date-pill">{dateAujourdhui}</div>
                      <button type="button" className="btn-primary" onClick={ouvrirPointageRapide}>
                        Pointage rapide →
                      </button>
                    </div>
                  </section>

                  <section className="ens-kpis">
                    <div className="ens-kpi-card">
                      <div className="ens-kpi-tag">Programme</div>
                      <div className="ens-kpi-title">Créneaux / Emploi du temps</div>
                      <div className="ens-kpi-value-row">
                        <span className="ens-kpi-value">{emplois.length}</span>
                        <span className="ens-kpi-sub">créneau(x)</span>
                      </div>
                    </div>

                    <div className="ens-kpi-card success">
                      <div className="ens-kpi-tag">Assiduité</div>
                      <div className="ens-kpi-title">Séances assurées</div>
                      <div className="ens-kpi-value-row">
                        <span className="ens-kpi-value">{seances.length}</span>
                        <span className="ens-kpi-sub">{statistiques?.resume?.totalAbsences ?? 0} absence(s)</span>
                      </div>
                    </div>

                    <div className="ens-kpi-card warn">
                      <div className="ens-kpi-tag">Action prioritaire</div>
                      <div className="ens-kpi-title">Présences à compléter</div>
                      <div className="ens-kpi-value-row">
                        <span className="ens-kpi-value">{seancesEnAttente.length}</span>
                        <span className="ens-kpi-sub">en attente</span>
                      </div>
                    </div>

                    <div className="ens-kpi-card danger">
                      <div className="ens-kpi-tag">Conseil de discipline</div>
                      <div className="ens-kpi-title">Étudiants en alerte</div>
                      <div className="ens-kpi-value-row">
                        <span className="ens-kpi-value">{statistiques?.resume?.etudiantsEnAlerte ?? 0}</span>
                        <span className="ens-kpi-sub">{signalements.length} signalement(s)</span>
                      </div>
                    </div>
                  </section>

                  <section className="panel-card">
                    <div className="panel-header">
                      <div>
                        <h2>Séances récentes</h2>
                        <p className="panel-subtitle">
                          Suivi de la tenue des séances et émargement rapide des étudiants.
                        </p>
                      </div>
                      <div className="btn-group-inline">
                        <button type="button" className="btn-secondary" onClick={() => changerOnglet("emploi")}>
                          Ouvrir une séance
                        </button>
                        <button type="button" className="btn-pdf" onClick={handleExporterPdf}>
                          Export PDF
                        </button>
                      </div>
                    </div>

                    {resultatsSeances.length === 0 ? (
                      <p className="panel-subtitle">Aucune séance enregistrée pour le moment.</p>
                    ) : (
                      <div className="table-responsive">
                        <table className="data-table">
                          <thead>
                            <tr>
                              <th>Date</th>
                              <th>Horaire</th>
                              <th>Module</th>
                              <th>Groupe</th>
                              <th>Salle</th>
                              <th>Statut</th>
                              <th>Action</th>
                            </tr>
                          </thead>
                          <tbody>
                            {resultatsSeances.slice(0, 8).map((s) => (
                              <tr key={s._id} className={s.statut !== "TERMINEE" ? "row-pending" : ""}>
                                <td>{new Date(s.date).toLocaleDateString("fr-FR")}</td>
                                <td>{s.heureDebut} - {s.heureFin}</td>
                                <td>
                                  <strong>{s.moduleId?.nom}</strong>
                                  <div className="ens-slot-meta">{s.moduleId?.code}</div>
                                </td>
                                <td><span className="statut-badge statut-info">{s.groupeId?.code}</span></td>
                                <td>{s.salle}</td>
                                <td>
                                  <span className={`statut-badge ${s.statut === "TERMINEE" ? "statut-ok" : "statut-warn"}`}>
                                    {s.statut === "TERMINEE" ? "Enregistrée" : "Présences à saisir"}
                                  </span>
                                </td>
                                <td>
                                  <button
                                    type="button"
                                    className={s.statut === "TERMINEE" ? "btn-secondary" : "btn-amber"}
                                    onClick={() => ouvrirAppelSeance(s)}
                                  >
                                    {s.statut === "TERMINEE" ? "Voir la séance" : "Émarger →"}
                                  </button>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </section>

                  <div className="ens-two-col">
                    <section className="panel-card">
                      <div className="panel-header">
                        <h2>Créneaux de la semaine</h2>
                        <button type="button" className="btn-secondary" onClick={() => changerOnglet("emploi")}>
                          Planning complet
                        </button>
                      </div>
                      {emplois.length === 0 ? (
                        <p className="panel-subtitle">Aucun créneau attribué par l'administration.</p>
                      ) : (
                        <div className="ens-slot-list">
                          {emplois.slice(0, 5).map((emp) => (
                            <div key={emp._id} className="ens-slot-item">
                              <div>
                                <div className="ens-slot-day">{emp.jour} • {emp.heureDebut} - {emp.heureFin}</div>
                                <div className="ens-slot-title">{emp.moduleId?.nom}</div>
                                <div className="ens-slot-meta">
                                  Groupe {emp.groupeId?.code} • Salle {emp.salle}
                                </div>
                              </div>
                              <span className="statut-badge statut-info">{emp.moduleId?.code}</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </section>

                    <section className="panel-card">
                      <div className="panel-header">
                        <h2>Alertes & Notifications</h2>
                        <button type="button" className="btn-secondary" onClick={() => changerOnglet("notifications")}>
                          Tout voir ({notifications.length})
                        </button>
                      </div>
                      {notifications.length === 0 ? (
                        <p className="panel-subtitle">Aucune notification récente.</p>
                      ) : (
                        <div className="ens-slot-list">
                          {notifications.slice(0, 3).map((n) => (
                            <div key={n._id} className={`ens-notif-item ${!n.lu ? "unread" : ""}`}>
                              <div>
                                <div className="ens-notif-title">{n.titre}</div>
                                <div className="ens-notif-msg">{n.message}</div>
                                <div className="ens-notif-date">
                                  {new Date(n.dateCreation).toLocaleString("fr-FR")}
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                      <div className="ens-reglement-box">
                        <strong>Règlement LMD :</strong> Le dépassement du seuil d'absences injustifiées déclenche automatiquement une alerte et un signalement disciplinaire.
                      </div>
                    </section>
                  </div>
                </>
              )}

              {/* ========== VUE 2 : MON EMPLOI DU TEMPS & SÉANCES ========== */}
              {onglet === "emploi" && (
                <>
                  <section className="panel-card">
                    <div className="panel-header">
                      <div>
                        <h2>Mon emploi du temps hebdomadaire</h2>
                        <p className="panel-subtitle">
                          Géré par l'administration/scolarité. Sélectionnez un créneau ci-dessous pour ouvrir la séance de la semaine.
                        </p>
                      </div>
                    </div>

                    {resultatsEmplois.length === 0 ? (
                      <p className="panel-subtitle">Aucun créneau d'emploi du temps ne vous est attribué.</p>
                    ) : (
                      <div className="table-responsive">
                        <table className="data-table">
                          <thead>
                            <tr>
                              <th>Jour</th>
                              <th>Horaire</th>
                              <th>Module</th>
                              <th>Groupe</th>
                              <th>Salle</th>
                            </tr>
                          </thead>
                          <tbody>
                            {resultatsEmplois.map((emp) => (
                              <tr key={emp._id}>
                                <td><strong>{emp.jour}</strong></td>
                                <td>{emp.heureDebut} - {emp.heureFin}</td>
                                <td>{emp.moduleId?.code} - {emp.moduleId?.nom}</td>
                                <td><span className="statut-badge statut-info">{emp.groupeId?.code}</span></td>
                                <td>{emp.salle}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </section>

                  <section className="panel-card">
                    <h2>Ouvrir une nouvelle séance rattachée à l'emploi du temps</h2>
                    {emplois.length === 0 ? (
                      <p className="panel-subtitle">Aucun créneau disponible.</p>
                    ) : (
                      <form onSubmit={handleCreerSeance} className="form-grid">
                        <div className="form-field">
                          <label htmlFor="emploiSelect">Créneau (Module / Groupe)</label>
                          <select
                            id="emploiSelect"
                            value={emploiSelectionne}
                            onChange={(e) => setEmploiSelectionne(e.target.value)}
                            required
                          >
                            {emplois.map((emp) => (
                              <option key={emp._id} value={emp._id}>
                                {emp.jour} {emp.heureDebut}-{emp.heureFin} |{" "}
                                {emp.moduleId?.nom} ({emp.groupeId?.code}) - {emp.salle}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div className="form-field">
                          <label htmlFor="dateSeance">Date de la séance</label>
                          <input
                            id="dateSeance"
                            type="date"
                            value={dateSeance}
                            onChange={(e) => setDateSeance(e.target.value)}
                            required
                          />
                        </div>
                        <div className="form-field" style={{ justifyContent: "flex-end" }}>
                          <button type="submit" className="btn-primary">
                            Créer la séance
                          </button>
                        </div>
                      </form>
                    )}
                  </section>

                  <section className="panel-card">
                    <h2>Historique de mes séances ({resultatsSeances.length})</h2>
                    {resultatsSeances.length === 0 ? (
                      <p className="panel-subtitle">Aucune séance enregistrée.</p>
                    ) : (
                      <div className="table-responsive">
                        <table className="data-table">
                          <thead>
                            <tr>
                              <th>Date</th>
                              <th>Horaire</th>
                              <th>Module</th>
                              <th>Groupe</th>
                              <th>Salle</th>
                              <th>Statut</th>
                              <th>Action</th>
                            </tr>
                          </thead>
                          <tbody>
                            {resultatsSeances.map((s) => (
                              <tr key={s._id} className={s.statut !== "TERMINEE" ? "row-pending" : ""}>
                                <td>{new Date(s.date).toLocaleDateString("fr-FR")}</td>
                                <td>{s.heureDebut} - {s.heureFin}</td>
                                <td>{s.moduleId?.code} - {s.moduleId?.nom}</td>
                                <td>{s.groupeId?.code}</td>
                                <td>{s.salle}</td>
                                <td>
                                  <span className={`statut-badge ${s.statut === "TERMINEE" ? "statut-ok" : s.statut === "ANNULEE" ? "statut-danger" : "statut-warn"}`}>
                                    {s.statut}
                                  </span>
                                </td>
                                <td>
                                  <div className="btn-group-inline">
                                    {s.statut !== "ANNULEE" && (
                                      <button
                                        type="button"
                                        className={s.statut === "TERMINEE" ? "btn-secondary" : "btn-amber"}
                                        onClick={() => ouvrirAppelSeance(s)}
                                      >
                                        Faire l'appel
                                      </button>
                                    )}
                                    {s.statut !== "TERMINEE" && (
                                      <button
                                        type="button"
                                        className={s.statut === "ANNULEE" ? "btn-secondary" : "btn-danger-outline"}
                                        onClick={() =>
                                          handleChangerStatutSeance(
                                            s._id,
                                            s.statut === "ANNULEE" ? "PLANIFIEE" : "ANNULEE"
                                          )
                                        }
                                      >
                                        {s.statut === "ANNULEE" ? "Rétablir" : "Annuler"}
                                      </button>
                                    )}
                                  </div>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </section>
                </>
              )}

              {/* ========== VUE 3 : MES GROUPES & ÉTUDIANTS ========== */}
              {onglet === "etudiants" && (
                <section className="panel-card">
                  <div className="panel-header">
                    <div>
                      <h2>Mes groupes & étudiants ({etudiantsFiltresVue.length})</h2>
                      <p className="panel-subtitle">
                        Listes fournies par la scolarité. Utilisez la recherche en haut ou filtrez par groupe.
                      </p>
                    </div>
                    <div className="form-field" style={{ minWidth: 190 }}>
                      <select
                        value={filtreGroupe}
                        onChange={(e) => setFiltreGroupe(e.target.value)}
                      >
                        <option value="TOUS">Tous les groupes</option>
                        {groupesDisponibles.map(([id, code]) => (
                          <option key={id} value={id}>{code}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {etudiantsFiltresVue.length === 0 ? (
                    <p className="panel-subtitle">Aucun étudiant trouvé.</p>
                  ) : (
                    <div className="table-responsive">
                      <table className="data-table">
                        <thead>
                          <tr>
                            <th>Matricule</th>
                            <th>Étudiant</th>
                            <th>Email</th>
                            <th>Groupe</th>
                            <th>Absences / Retards</th>
                            <th>État</th>
                            <th>Action</th>
                          </tr>
                        </thead>
                        <tbody>
                          {etudiantsFiltresVue.map((etu) => {
                            const infoAbs = absencesParEtudiantId.get(etu._id) || {
                              absents: 0,
                              retards: 0,
                              alerte: false
                            };
                            return (
                              <tr key={etu._id}>
                                <td><strong>{etu.matricule}</strong></td>
                                <td>{etu.userId?.prenom} {etu.userId?.nom}</td>
                                <td>{etu.userId?.email}</td>
                                <td><span className="statut-badge statut-info">{etu.groupeId?.code || "N/A"}</span></td>
                                <td>{infoAbs.absents} abs. / {infoAbs.retards} ret.</td>
                                <td>
                                  <span className={`statut-badge ${infoAbs.alerte ? "statut-danger" : "statut-ok"}`}>
                                    {infoAbs.alerte ? "Seuil dépassé" : "Régulier"}
                                  </span>
                                </td>
                                <td>
                                  <button
                                    type="button"
                                    className="btn-danger-outline"
                                    onClick={() =>
                                      ouvrirSignalementRapide(
                                        etu._id,
                                        infoAbs.alerte ? "Absences répétées au-delà du seuil" : ""
                                      )
                                    }
                                  >
                                    ⚠ Signaler
                                  </button>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  )}
                </section>
              )}

              {/* ========== VUE 4 : SAISIE DES ABSENCES ========== */}
              {onglet === "appel" && (
                <section className="panel-card">
                  <div className="panel-header">
                    <div>
                      <h2>Saisie rapide des présences et absences</h2>
                      <p className="panel-subtitle">
                        Tout le monde est marqué présent par défaut : cochez uniquement les absents et retards.
                      </p>
                    </div>
                    {seanceActive && (
                      <button type="button" className="btn-secondary" onClick={marquerTousPresents}>
                        Tout marquer Présent
                      </button>
                    )}
                  </div>

                  {!seanceActive ? (
                    <>
                      <p className="panel-subtitle" style={{ marginBottom: 14 }}>
                        Sélectionnez une séance ci-dessous pour commencer l'émargement :
                      </p>
                      <div className="ens-slot-list">
                        {seances.map((s) => (
                          <div key={s._id} className="ens-slot-item">
                            <div>
                              <div className="ens-slot-day">
                                {new Date(s.date).toLocaleDateString("fr-FR")} • {s.heureDebut} - {s.heureFin}
                              </div>
                              <div className="ens-slot-title">{s.moduleId?.nom}</div>
                              <div className="ens-slot-meta">
                                Groupe {s.groupeId?.code} • Salle {s.salle}
                              </div>
                            </div>
                            <button
                              type="button"
                              className={s.statut === "TERMINEE" ? "btn-secondary" : "btn-amber"}
                              onClick={() => ouvrirAppelSeance(s)}
                            >
                              {s.statut === "TERMINEE" ? "Modifier l'appel" : "Émarger →"}
                            </button>
                          </div>
                        ))}
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="filter-bar" style={{ justifyContent: "space-between", alignItems: "center" }}>
                        <div>
                          <strong>Module :</strong> {seanceActive.moduleId?.nom} &nbsp;|&nbsp;
                          <strong>Groupe :</strong> {seanceActive.groupeId?.code} &nbsp;|&nbsp;
                          <strong>Date :</strong> {new Date(seanceActive.date).toLocaleDateString("fr-FR")} &nbsp;|&nbsp;
                          <strong>Salle :</strong> {seanceActive.salle}
                        </div>
                        <button type="button" className="btn-secondary" onClick={() => setSeanceActive(null)}>
                          Changer de séance
                        </button>
                      </div>

                      <div className="table-responsive">
                        <table className="data-table">
                          <thead>
                            <tr>
                              <th>Matricule</th>
                              <th>Étudiant</th>
                              <th>Cumul absences</th>
                              <th>Statut</th>
                              <th>Remarque</th>
                              <th>Discipline</th>
                            </tr>
                          </thead>
                          <tbody>
                            {etudiantsAppel.map((etu) => (
                              <tr key={etu.etudiantId}>
                                <td><strong>{etu.matricule}</strong></td>
                                <td>{etu.prenom} {etu.nom}</td>
                                <td>
                                  <span className={`statut-badge ${etu.seuilDepasse ? "statut-danger" : "statut-ok"}`}>
                                    {etu.totalAbsencesModule} / {etu.seuilMax}
                                  </span>
                                </td>
                                <td>
                                  <div className="statut-buttons">
                                    {STATUTS_APPEL.map((st) => (
                                      <button
                                        key={st}
                                        type="button"
                                        className={`statut-choice ${etu.statut === st ? `selected-${st}` : ""}`}
                                        onClick={() => modifierStatutEtudiant(etu.etudiantId, st)}
                                      >
                                        {st}
                                      </button>
                                    ))}
                                  </div>
                                </td>
                                <td>
                                  <input
                                    type="text"
                                    placeholder="Remarque..."
                                    value={etu.remarque}
                                    onChange={(e) => modifierRemarqueEtudiant(etu.etudiantId, e.target.value)}
                                    style={{
                                      padding: "6px 9px",
                                      border: "1px solid #cbd7e6",
                                      borderRadius: "6px",
                                      fontSize: "12.5px"
                                    }}
                                  />
                                </td>
                                <td>
                                  <button
                                    type="button"
                                    className="btn-danger-outline"
                                    onClick={() =>
                                      ouvrirSignalementRapide(
                                        etu.etudiantId,
                                        `Incident / absence — ${seanceActive.moduleId?.nom || "Séance"}`
                                      )
                                    }
                                  >
                                    ⚠ Signaler
                                  </button>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>

                      <div style={{ marginTop: "18px", textAlign: "right" }}>
                        <button
                          type="button"
                          className="btn-primary"
                          disabled={enregistrementEnCours}
                          onClick={handleEnregistrerAbsences}
                        >
                          {enregistrementEnCours ? "Enregistrement..." : "Enregistrer et clôturer l'appel"}
                        </button>
                      </div>
                    </>
                  )}
                </section>
              )}

              {/* ========== VUE 5 : STATISTIQUES & EXPORT ========== */}
              {onglet === "stats" && (
                <section className="panel-card">
                  <div className="panel-header">
                    <div>
                      <h2>Statistiques d'absentéisme</h2>
                      <p className="panel-subtitle">
                        Filtrez par période puis exportez le rapport au format Excel (CSV) ou PDF.
                      </p>
                    </div>
                    <div className="btn-group-inline">
                      <button type="button" className="btn-primary" onClick={handleExporterCsv}>
                        Exporter CSV (Excel)
                      </button>
                      <button type="button" className="btn-pdf" onClick={handleExporterPdf}>
                        Exporter PDF
                      </button>
                    </div>
                  </div>

                  {/* Filtre par période */}
                  <form className="filter-bar" onSubmit={handleFiltrerStats}>
                    <div className="form-field">
                      <label htmlFor="dateDebutStats">Date de début</label>
                      <input
                        id="dateDebutStats"
                        type="date"
                        value={dateDebutStats}
                        onChange={(e) => setDateDebutStats(e.target.value)}
                      />
                    </div>
                    <div className="form-field">
                      <label htmlFor="dateFinStats">Date de fin</label>
                      <input
                        id="dateFinStats"
                        type="date"
                        value={dateFinStats}
                        onChange={(e) => setDateFinStats(e.target.value)}
                      />
                    </div>
                    <button type="submit" className="btn-primary">
                      Appliquer
                    </button>
                    {(dateDebutStats || dateFinStats) && (
                      <button type="button" className="btn-secondary" onClick={handleResetFiltreStats}>
                        Réinitialiser
                      </button>
                    )}
                  </form>

                  <h3 style={{ marginTop: "8px", marginBottom: "8px", fontSize: "14.5px" }}>
                    Par module et groupe
                  </h3>
                  <div className="table-responsive">
                    <table className="data-table">
                      <thead>
                        <tr>
                          <th>Module</th>
                          <th>Groupe</th>
                          <th>Séances</th>
                          <th>Présents</th>
                          <th>Absents</th>
                          <th>Retards</th>
                          <th>Taux absentéisme</th>
                        </tr>
                      </thead>
                      <tbody>
                        {(statistiques?.modulesGroupes || []).map((mg) => (
                          <tr key={`${mg.groupeId}_${mg.moduleId}`}>
                            <td>{mg.moduleCode} - {mg.moduleNom}</td>
                            <td><span className="statut-badge statut-info">{mg.groupeCode}</span></td>
                            <td>{mg.nbSeances}</td>
                            <td>{mg.presents}</td>
                            <td>{mg.absents}</td>
                            <td>{mg.retards}</td>
                            <td><strong>{mg.tauxAbsenteisme}%</strong></td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  <h3 style={{ marginTop: "24px", marginBottom: "8px", fontSize: "14.5px" }}>
                    Suivi par étudiant ({statsEtudiantsFiltres.length})
                  </h3>
                  <div className="table-responsive">
                    <table className="data-table">
                      <thead>
                        <tr>
                          <th>Matricule</th>
                          <th>Étudiant</th>
                          <th>Module</th>
                          <th>Absences</th>
                          <th>Retards</th>
                          <th>Seuil</th>
                          <th>État</th>
                        </tr>
                      </thead>
                      <tbody>
                        {statsEtudiantsFiltres.map((etu) => (
                          <tr key={`${etu.etudiantId}_${etu.moduleCode}`}>
                            <td>{etu.matricule}</td>
                            <td>{etu.prenom} {etu.nom}</td>
                            <td>{etu.moduleCode} - {etu.moduleNom}</td>
                            <td>{etu.absents}</td>
                            <td>{etu.retards}</td>
                            <td>{etu.seuilMax}</td>
                            <td>
                              <span className={`statut-badge ${etu.seuilDepasse ? "statut-danger" : "statut-ok"}`}>
                                {etu.seuilDepasse ? "Seuil dépassé" : "Normal"}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </section>
              )}

              {/* ========== VUE 6 : SIGNALEMENTS DISCIPLINE ========== */}
              {onglet === "signalements" && (
                <>
                  <section className="panel-card">
                    <div className="panel-header">
                      <div>
                        <h2>Signaler un étudiant au conseil de discipline</h2>
                        <p className="panel-subtitle">
                          Transmettez un incident avec niveau de gravité et pièces jointes justificatives.
                        </p>
                      </div>
                    </div>

                    <form onSubmit={handleCreerSignalement}>
                      <div className="form-grid">
                        <div className="form-field">
                          <label htmlFor="sigEtudiant">Étudiant concerné</label>
                          <select
                            id="sigEtudiant"
                            value={sigEtudiantId}
                            onChange={(e) => setSigEtudiantId(e.target.value)}
                            required
                          >
                            {etudiantsGroupe.map((etu) => (
                              <option key={etu._id} value={etu._id}>
                                {etu.matricule} - {etu.userId?.prenom} {etu.userId?.nom} ({etu.groupeId?.code})
                              </option>
                            ))}
                          </select>
                        </div>
                        <div className="form-field">
                          <label htmlFor="sigGravite">Niveau de gravité</label>
                          <select
                            id="sigGravite"
                            value={sigGravite}
                            onChange={(e) => setSigGravite(e.target.value)}
                          >
                            <option value="FAIBLE">FAIBLE</option>
                            <option value="MOYEN">MOYEN</option>
                            <option value="ELEVE">ELEVE</option>
                            <option value="CRITIQUE">CRITIQUE</option>
                          </select>
                        </div>
                        <div className="form-field">
                          <label htmlFor="sigMotif">Motif</label>
                          <input
                            id="sigMotif"
                            type="text"
                            placeholder="Ex: Absences répétées, comportement..."
                            value={sigMotif}
                            onChange={(e) => setSigMotif(e.target.value)}
                            required
                          />
                        </div>
                      </div>

                      <div className="form-field" style={{ marginBottom: "14px" }}>
                        <label htmlFor="sigDescription">Description détaillée des faits</label>
                        <textarea
                          id="sigDescription"
                          rows="3"
                          placeholder="Décrivez les faits constatés..."
                          value={sigDescription}
                          onChange={(e) => setSigDescription(e.target.value)}
                          required
                        />
                      </div>

                      {/* Pièces jointes */}
                      <div className="attachments-box">
                        <label style={{ fontSize: "12.5px", fontWeight: 700, color: "#274466" }}>
                          Pièces jointes (optionnel)
                        </label>
                        <div className="attachment-input-row">
                          <input
                            type="file"
                            multiple
                            accept=".pdf,.png,.jpg,.jpeg,.doc,.docx"
                            onChange={handleAjoutFichiers}
                          />
                          <input
                            type="text"
                            placeholder="Ou ajouter une référence / lien de pièce..."
                            value={nouvellePieceRef}
                            onChange={(e) => setNouvellePieceRef(e.target.value)}
                            style={{
                              flex: 1,
                              minWidth: 200,
                              padding: "7px 10px",
                              border: "1px solid #cbd7e6",
                              borderRadius: "7px",
                              fontSize: "12.5px"
                            }}
                          />
                          <button type="button" className="btn-secondary" onClick={handleAjouterPieceRef}>
                            + Ajouter
                          </button>
                        </div>

                        {(sigFichiers.length > 0 || sigPiecesJointes.length > 0) && (
                          <div className="attachment-chips">
                            {sigFichiers.map((file, idx) => (
                              <span key={`${file.name}-${idx}`} className="attachment-chip">
                                📄 {file.name}
                                <button
                                  type="button"
                                  onClick={() => handleRetirerFichier(idx)}
                                  aria-label={`Retirer ${file.name}`}
                                >
                                  ×
                                </button>
                              </span>
                            ))}
                            {sigPiecesJointes.map((pj) => (
                              <span key={pj} className="attachment-chip">
                                📎 {pj}
                                <button
                                  type="button"
                                  onClick={() => handleRetirerPiece(pj)}
                                  aria-label={`Retirer ${pj}`}
                                >
                                  ×
                                </button>
                              </span>
                            ))}
                          </div>
                        )}
                      </div>

                      <button type="submit" className="btn-primary">
                        Envoyer le signalement
                      </button>
                    </form>
                  </section>

                  <section className="panel-card">
                    <h2>Historique de mes signalements ({signalements.length})</h2>
                    {signalements.length === 0 ? (
                      <p className="panel-subtitle">Aucun signalement émis.</p>
                    ) : (
                      <div className="table-responsive">
                        <table className="data-table">
                          <thead>
                            <tr>
                              <th>Date</th>
                              <th>Étudiant</th>
                              <th>Motif</th>
                              <th>Gravité</th>
                              <th>Pièces jointes</th>
                              <th>Dossier</th>
                            </tr>
                          </thead>
                          <tbody>
                            {signalements.map((sig) => (
                              <tr key={sig._id}>
                                <td>{new Date(sig.dateSignalement).toLocaleDateString("fr-FR")}</td>
                                <td>
                                  {sig.etudiantId?.matricule} - {sig.etudiantId?.userId?.prenom}{" "}
                                  {sig.etudiantId?.userId?.nom}
                                </td>
                                <td>{sig.motif}</td>
                                <td>
                                  <span
                                    className={`statut-badge ${
                                      sig.niveauGravite === "CRITIQUE" || sig.niveauGravite === "ELEVE"
                                        ? "statut-danger"
                                        : "statut-warn"
                                    }`}
                                  >
                                    {sig.niveauGravite}
                                  </span>
                                </td>
                                <td>
                                  {sig.piecesJointes?.length > 0 ? (
                                    <span className="statut-badge statut-info">
                                      📎 {sig.piecesJointes.length} pièce(s)
                                    </span>
                                  ) : (
                                    <span className="ens-slot-meta">Aucune</span>
                                  )}
                                </td>
                                <td>
                                  <span className={`statut-badge ${sig.dossierId ? "statut-ok" : "statut-warn"}`}>
                                    {sig.dossierId ? "Instruit" : "En attente"}
                                  </span>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </section>
                </>
              )}

              {/* ========== VUE 7 : NOTIFICATIONS ========== */}
              {onglet === "notifications" && (
                <section className="panel-card">
                  <div className="panel-header">
                    <div>
                      <h2>Mes notifications ({notifications.length})</h2>
                      <p className="panel-subtitle">
                        {nbNotifsNonLues} non lue(s) — alertes de seuil et suivis disciplinaires.
                      </p>
                    </div>
                    {nbNotifsNonLues > 0 && (
                      <button type="button" className="btn-secondary" onClick={handleMarquerToutesLues}>
                        Tout marquer comme lu
                      </button>
                    )}
                  </div>

                  {notifications.length === 0 ? (
                    <p className="panel-subtitle">Vous n'avez aucune notification pour le moment.</p>
                  ) : (
                    <div className="ens-slot-list">
                      {notifications.map((n) => (
                        <div key={n._id} className={`ens-notif-item ${!n.lu ? "unread" : ""}`}>
                          <div>
                            <div className="ens-notif-title">
                              {n.titre}{" "}
                              {!n.lu && <span className="statut-badge statut-warn">Nouveau</span>}
                            </div>
                            <div className="ens-notif-msg">{n.message}</div>
                            <div className="ens-notif-date">
                              {new Date(n.dateCreation).toLocaleString("fr-FR")} • {n.type}
                            </div>
                          </div>
                          {!n.lu && (
                            <button
                              type="button"
                              className="btn-secondary"
                              onClick={() => handleMarquerNotificationLue(n._id)}
                            >
                              Marquer lue
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </section>
              )}

              {/* ========== VUE 8 : MON PROFIL ========== */}
              {onglet === "profil" && (
                <>
                <section className="panel-card">
                  <div className="panel-header">
                    <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
                      <div className="ens-avatar" style={{ width: 52, height: 52, fontSize: 18 }}>
                        {initiales}
                      </div>
                      <div>
                        <h2>{nomComplet}</h2>
                        <p className="panel-subtitle">
                          {gradeLabel} • {departementLabel}
                        </p>
                      </div>
                    </div>
                    <span className="statut-badge statut-info">ENSEIGNANT</span>
                  </div>

                  <div className="ens-profile-grid">
                    <div className="ens-profile-field">
                      <span>Email institutionnel</span>
                      <strong>{profil?.enseignant?.userId?.email || utilisateur?.email || "N/A"}</strong>
                    </div>
                    <div className="ens-profile-field">
                      <span>Téléphone</span>
                      <strong>{profil?.enseignant?.userId?.telephone || "Non renseigné"}</strong>
                    </div>
                    <div className="ens-profile-field">
                      <span>Grade</span>
                      <strong>{profil?.enseignant?.grade || "Non renseigné"}</strong>
                    </div>
                    <div className="ens-profile-field">
                      <span>Département</span>
                      <strong>{profil?.enseignant?.departement || "Non renseigné"}</strong>
                    </div>
                    <div className="ens-profile-field">
                      <span>Créneaux attribués</span>
                      <strong>{profil?.compteurs?.emploisDuTemps ?? emplois.length}</strong>
                    </div>
                    <div className="ens-profile-field">
                      <span>Séances enregistrées</span>
                      <strong>{profil?.compteurs?.seances ?? seances.length}</strong>
                    </div>
                    <div className="ens-profile-field">
                      <span>Signalements transmis</span>
                      <strong>{profil?.compteurs?.signalements ?? signalements.length}</strong>
                    </div>
                  </div>
                </section>

                <section className="panel-card" style={{ marginTop: "20px" }}>
                  <div className="panel-header">
                    <div>
                      <h2>Changer mon mot de passe</h2>
                      <p className="panel-subtitle">
                        Sécurisez votre compte enseignant (8 caractères minimum).
                      </p>
                    </div>
                  </div>

                  <form onSubmit={handleChangerMotDePasse} className="form-grid">
                    <div className="form-field">
                      <label htmlFor="motDePasseActuel">Mot de passe actuel</label>
                      <input
                        id="motDePasseActuel"
                        type="password"
                        value={motDePasseActuel}
                        onChange={(e) => setMotDePasseActuel(e.target.value)}
                        required
                      />
                    </div>
                    <div className="form-field">
                      <label htmlFor="nouveauMotDePasse">Nouveau mot de passe</label>
                      <input
                        id="nouveauMotDePasse"
                        type="password"
                        minLength={8}
                        value={nouveauMotDePasse}
                        onChange={(e) => setNouveauMotDePasse(e.target.value)}
                        required
                      />
                    </div>
                    <div className="form-field">
                      <label htmlFor="confirmationMotDePasse">Confirmer le nouveau mot de passe</label>
                      <input
                        id="confirmationMotDePasse"
                        type="password"
                        minLength={8}
                        value={confirmationMotDePasse}
                        onChange={(e) => setConfirmationMotDePasse(e.target.value)}
                        required
                      />
                    </div>
                    <div className="form-field" style={{ justifyContent: "flex-end" }}>
                      <button type="submit" className="btn-primary" disabled={majMdpEnCours}>
                        {majMdpEnCours ? "Mise à jour..." : "Mettre à jour le mot de passe"}
                      </button>
                    </div>
                  </form>
                </section>
                </>
              )}
            </>
          )}
        </main>
      </div>
    </div>
  );
}

export default EnseignantDashboard;
