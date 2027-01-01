import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { parseStoredUser } from "../utils/authUtils";
import RoleSwitcher from "../components/RoleSwitcher";
import "./EnseignantDashboard.css";

const API_ORIGIN = import.meta.env.VITE_API_URL || "http://localhost:5000";
const API_BASE = `${API_ORIGIN}/api/responsable`;

const VUE_LABELS = {
  vue: "Vue globale",
  stats: "Statistiques globales & Exports",
  referentiels: "Groupes, Modules & Étudiants",
  emplois: "Emplois du temps du département",
  discipline: "Suivi Conseil de discipline",
  notifications: "Notifications",
  profil: "Mon profil"
};

function getInitiales(prenom, nom) {
  const p = (prenom || "").trim().charAt(0).toUpperCase();
  const n = (nom || "").trim().charAt(0).toUpperCase();
  return `${p}${n}` || "RD";
}

function ResponsableDashboard() {
  const navigate = useNavigate();
  const [onglet, setOnglet] = useState("vue");
  const [sidebarOuverte, setSidebarOuverte] = useState(false);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState("");
  const [message, setMessage] = useState("");

  // Données API
  const [vueGlobale, setVueGlobale] = useState(null);
  const [statistiques, setStatistiques] = useState(null);
  const [referentiels, setReferentiels] = useState({ groupes: [], modules: [], enseignants: [], etudiants: [] });
  const [emplois, setEmplois] = useState([]);
  const [discipline, setDiscipline] = useState({ signalements: [], dossiers: [], repartitionStatuts: {}, repartitionGravite: {} });
  const [notifications, setNotifications] = useState([]);

  // Recherche & filtres
  const [recherche, setRecherche] = useState("");
  const [dateDebut, setDateDebut] = useState("");
  const [dateFin, setDateFin] = useState("");
  const [filtreGroupe, setFiltreGroupe] = useState("");
  const [filtreModule, setFiltreModule] = useState("");

  // Filtres emplois du temps
  const [filtreEmpGroupe, setFiltreEmpGroupe] = useState("");
  const [filtreEmpEnseignant, setFiltreEmpEnseignant] = useState("");
  const [filtreEmpJour, setFiltreEmpJour] = useState("");

  // Filtres groupes & étudiants
  const [filtreEtuGroupe, setFiltreEtuGroupe] = useState("");
  const [filtreEtuNiveau, setFiltreEtuNiveau] = useState("");

  const utilisateur = parseStoredUser(
    typeof localStorage !== "undefined" ? localStorage.getItem("utilisateur") : null
  );
  const token = typeof localStorage !== "undefined" ? localStorage.getItem("token") : null;

  const chargerStatistiques = async (paramsObj = {}) => {
    if (!token) return;
    const params = new URLSearchParams();
    if (paramsObj.dateDebut) params.set("dateDebut", paramsObj.dateDebut);
    if (paramsObj.dateFin) params.set("dateFin", paramsObj.dateFin);
    if (paramsObj.groupeId) params.set("groupeId", paramsObj.groupeId);
    if (paramsObj.moduleId) params.set("moduleId", paramsObj.moduleId);
    const query = params.toString() ? `?${params.toString()}` : "";

    const res = await fetch(`${API_BASE}/statistiques${query}`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    if (res.ok) setStatistiques(await res.json());
  };

  const chargerDonneesInitiales = async () => {
    if (!token) return;
    const headers = { Authorization: `Bearer ${token}` };

    const [rVue, rRef, rEmp, rDis, rNotif] = await Promise.all([
      fetch(`${API_BASE}/vue-globale`, { headers }),
      fetch(`${API_BASE}/referentiels`, { headers }),
      fetch(`${API_BASE}/emplois-du-temps`, { headers }),
      fetch(`${API_BASE}/discipline`, { headers }),
      fetch(`${API_BASE}/notifications`, { headers })
    ]);

    if (rVue.ok) setVueGlobale(await rVue.json());
    if (rRef.ok) setReferentiels(await rRef.json());
    if (rEmp.ok) setEmplois(await rEmp.json());
    if (rDis.ok) setDiscipline(await rDis.json());
    if (rNotif.ok) setNotifications(await rNotif.json());

    await chargerStatistiques({ dateDebut, dateFin, groupeId: filtreGroupe, moduleId: filtreModule });
  };

  useEffect(() => {
    let actif = true;
    (async () => {
      try {
        await chargerDonneesInitiales();
      } catch (err) {
        if (actif) setErreur(err.message || "Erreur de chargement.");
      } finally {
        if (actif) setChargement(false);
      }
    })();
    return () => {
      actif = false;
    };
  }, []);

  const changerOnglet = (cible) => {
    setOnglet(cible);
    setSidebarOuverte(false);
  };

  const handleDeconnexion = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("utilisateur");
    navigate("/");
  };

  const handleFiltrerStats = async (e) => {
    e.preventDefault();
    setErreur("");
    await chargerStatistiques({ dateDebut, dateFin, groupeId: filtreGroupe, moduleId: filtreModule });
    setMessage("Statistiques globales filtrées.");
  };

  const handleResetFiltres = async () => {
    setDateDebut("");
    setDateFin("");
    setFiltreGroupe("");
    setFiltreModule("");
    setMessage("");
    await chargerStatistiques({});
  };

  const telechargerExport = async (endpoint, filename) => {
    setErreur("");
    try {
      const params = new URLSearchParams();
      if (dateDebut) params.set("dateDebut", dateDebut);
      if (dateFin) params.set("dateFin", dateFin);
      if (filtreGroupe) params.set("groupeId", filtreGroupe);
      if (filtreModule) params.set("moduleId", filtreModule);
      const query = params.toString() ? `?${params.toString()}` : "";

      const res = await fetch(`${API_BASE}${endpoint}${query}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!res.ok) throw new Error("Erreur lors de l'export.");

      const blob = await res.blob();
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

  const handleMarquerNotificationLue = async (id) => {
    const res = await fetch(`${API_BASE}/notifications/${id}/lire`, {
      method: "PATCH",
      headers: { Authorization: `Bearer ${token}` }
    });
    if (res.ok) {
      setNotifications((prev) => prev.map((n) => (n._id === id ? { ...n, lu: true } : n)));
    }
  };

  const nomComplet = utilisateur
    ? `${utilisateur.prenom || ""} ${utilisateur.nom || ""}`.trim()
    : "Responsable Département";
  const initiales = getInitiales(utilisateur?.prenom, utilisateur?.nom);
  const nbNotifsNonLues = notifications.filter((n) => !n.lu).length;
  const terme = recherche.trim().toLowerCase();

  const niveauxDisponibles = useMemo(() => {
    const set = new Set();
    (referentiels.etudiants || []).forEach((e) => {
      if (e.niveau) set.add(e.niveau);
    });
    return Array.from(set).sort();
  }, [referentiels.etudiants]);

  const etudiantsFiltres = useMemo(() => {
    const list = referentiels.etudiants || [];
    return list.filter((e) => {
      if (filtreEtuGroupe && e.groupeId?._id !== filtreEtuGroupe) return false;
      if (filtreEtuNiveau && e.niveau !== filtreEtuNiveau) return false;
      if (!terme) return true;
      return `${e.matricule || ""} ${e.userId?.prenom || ""} ${e.userId?.nom || ""} ${e.userId?.email || ""} ${e.groupeId?.code || ""}`
        .toLowerCase()
        .includes(terme);
    });
  }, [referentiels.etudiants, terme, filtreEtuGroupe, filtreEtuNiveau]);

  const JOURS_ORDRE = ["Dimanche", "Lundi", "Mardi", "Mercredi", "Jeudi", "Samedi"];

  const emploisFiltres = useMemo(() => {
    return emplois
      .filter((emp) => {
        if (filtreEmpGroupe && emp.groupeId?._id !== filtreEmpGroupe) return false;
        if (filtreEmpEnseignant && emp.enseignantId?._id !== filtreEmpEnseignant) return false;
        if (filtreEmpJour && emp.jour !== filtreEmpJour) return false;
        if (!terme) return true;
        return `${emp.jour || ""} ${emp.groupeId?.code || ""} ${emp.moduleId?.code || ""} ${emp.moduleId?.nom || ""} ${emp.enseignantId?.userId?.prenom || ""} ${emp.enseignantId?.userId?.nom || ""} ${emp.salle || ""}`
          .toLowerCase()
          .includes(terme);
      })
      .sort((a, b) => {
        const idxA = JOURS_ORDRE.indexOf(a.jour);
        const idxB = JOURS_ORDRE.indexOf(b.jour);
        const diffJour = (idxA === -1 ? 99 : idxA) - (idxB === -1 ? 99 : idxB);
        if (diffJour !== 0) return diffJour;
        return String(a.heureDebut || "").localeCompare(String(b.heureDebut || ""));
      });
  }, [emplois, terme, filtreEmpGroupe, filtreEmpEnseignant, filtreEmpJour]);

  const statsEtudiantsFiltres = useMemo(() => {
    const list = statistiques?.etudiants || [];
    if (!terme) return list;
    return list.filter((e) =>
      `${e.matricule || ""} ${e.prenom || ""} ${e.nom || ""} ${e.groupeCode || ""} ${e.moduleCode || ""}`
        .toLowerCase()
        .includes(terme)
    );
  }, [statistiques, terme]);

  return (
    <div className="ens-shell">
      <aside className={`ens-sidebar ${sidebarOuverte ? "open" : ""}`}>
        <div>
          <div className="ens-brand">
            <div className="ens-brand-logo">UB</div>
            <div>
              <div className="ens-brand-title">Univ. Béjaïa</div>
              <div className="ens-brand-sub">Responsable Dépt.</div>
            </div>
          </div>

          <div className="ens-nav-label">Supervision globale</div>
          <nav className="ens-nav">
            <button type="button" className={`ens-nav-item ${onglet === "vue" ? "active" : ""}`} onClick={() => changerOnglet("vue")}>
              <span className="ens-nav-item-left"><span className="ens-nav-icon">⊞</span><span>Vue globale</span></span>
            </button>
            <button type="button" className={`ens-nav-item ${onglet === "stats" ? "active" : ""}`} onClick={() => changerOnglet("stats")}>
              <span className="ens-nav-item-left"><span className="ens-nav-icon">📊</span><span>Statistiques globales</span></span>
            </button>
            <button type="button" className={`ens-nav-item ${onglet === "referentiels" ? "active" : ""}`} onClick={() => changerOnglet("referentiels")}>
              <span className="ens-nav-item-left"><span className="ens-nav-icon">👥</span><span>Groupes & Étudiants</span></span>
              <span className="ens-nav-badge">{referentiels.etudiants.length}</span>
            </button>
            <button type="button" className={`ens-nav-item ${onglet === "emplois" ? "active" : ""}`} onClick={() => changerOnglet("emplois")}>
              <span className="ens-nav-item-left"><span className="ens-nav-icon">▦</span><span>Emplois du temps</span></span>
            </button>
            <button type="button" className={`ens-nav-item ${onglet === "discipline" ? "active" : ""}`} onClick={() => changerOnglet("discipline")}>
              <span className="ens-nav-item-left"><span className="ens-nav-icon">⚖</span><span>Suivi Discipline</span></span>
              {discipline.signalements.length > 0 && (
                <span className="ens-nav-badge warn">{discipline.signalements.length}</span>
              )}
            </button>
            <button type="button" className={`ens-nav-item ${onglet === "notifications" ? "active" : ""}`} onClick={() => changerOnglet("notifications")}>
              <span className="ens-nav-item-left"><span className="ens-nav-icon">🔔</span><span>Notifications</span></span>
              {nbNotifsNonLues > 0 && <span className="ens-nav-badge warn">{nbNotifsNonLues}</span>}
            </button>
            <button type="button" className={`ens-nav-item ${onglet === "profil" ? "active" : ""}`} onClick={() => changerOnglet("profil")}>
              <span className="ens-nav-item-left"><span className="ens-nav-icon">👤</span><span>Mon profil</span></span>
            </button>
          </nav>
        </div>

        <div className="ens-sidebar-footer">
          <div className="ens-user-card">
            <div className="ens-user-card-row">
              <div className="ens-avatar">{initiales}</div>
              <div style={{ minWidth: 0 }}>
                <div className="ens-user-name">{nomComplet}</div>
                <div className="ens-user-dept">Responsable Département</div>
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

      <div className="ens-main">
        <header className="ens-topbar">
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <button type="button" className="ens-mobile-menu-btn" onClick={() => setSidebarOuverte((v) => !v)}>☰</button>
            <div className="ens-breadcrumb">
              <span>Université de Béjaïa</span>
              <span>›</span>
              <span>Responsable Département</span>
              <span>›</span>
              <strong>{VUE_LABELS[onglet]}</strong>
            </div>
          </div>

          <div className="ens-topbar-right">
            <div className="ens-search-wrapper">
              <span className="ens-search-icon">🔍</span>
              <input
                type="text"
                className="ens-search-input"
                placeholder="Rechercher étudiant, groupe, module, enseignant..."
                value={recherche}
                onChange={(e) => setRecherche(e.target.value)}
              />
              {recherche && (
                <button type="button" className="ens-search-clear" onClick={() => setRecherche("")}>×</button>
              )}
            </div>
            <button type="button" className="ens-bell-btn" onClick={() => changerOnglet("notifications")}>
              🔔{nbNotifsNonLues > 0 && <span className="ens-bell-dot">{nbNotifsNonLues}</span>}
            </button>
            <button type="button" className="ens-profile-chip" onClick={() => changerOnglet("profil")}>
              <div className="ens-avatar" style={{ width: 28, height: 28, fontSize: 11 }}>{initiales}</div>
              <span>{nomComplet}</span>
            </button>
          </div>
        </header>

        <main className="ens-content">
          {erreur && <div className="alert-banner alert-error">{erreur}</div>}
          {message && <div className="alert-banner alert-success">{message}</div>}

          {chargement ? (
            <div className="panel-card">Chargement de la vue globale du département...</div>
          ) : (
            <>
              {onglet === "vue" && (
                <>
                  <section className="ens-welcome">
                    <div>
                      <span className="ens-welcome-pill">Direction du Département • Vue Globale (Lecture)</span>
                      <h1>Bonjour, {nomComplet}</h1>
                      <p>Supervision générale des absences, des effectifs et des dossiers disciplinaires du département.</p>
                    </div>
                    <div className="btn-group-inline">
                      <button type="button" className="btn-primary" onClick={() => changerOnglet("stats")}>
                        Statistiques détaillées
                      </button>
                      <button type="button" className="btn-pdf" onClick={() => telechargerExport("/statistiques/export-pdf", "statistiques-departement.pdf")}>
                        Export PDF Global
                      </button>
                    </div>
                  </section>

                  <section className="ens-kpis">
                    <div className="ens-kpi-card">
                      <div className="ens-kpi-tag">Effectifs</div>
                      <div className="ens-kpi-title">Étudiants & Groupes</div>
                      <div className="ens-kpi-value-row">
                        <span className="ens-kpi-value">{vueGlobale?.departement?.totalEtudiants ?? 0}</span>
                        <span className="ens-kpi-sub">{vueGlobale?.departement?.totalGroupes ?? 0} groupes • {vueGlobale?.departement?.totalEnseignants ?? 0} profs</span>
                      </div>
                    </div>

                    <div className="ens-kpi-card success">
                      <div className="ens-kpi-tag">Assiduité</div>
                      <div className="ens-kpi-title">Taux d'absentéisme global</div>
                      <div className="ens-kpi-value-row">
                        <span className="ens-kpi-value">{vueGlobale?.assiduite?.tauxAbsenteismeGlobal ?? 0}%</span>
                        <span className="ens-kpi-sub">{vueGlobale?.assiduite?.totalAbsences ?? 0} abs. / {vueGlobale?.assiduite?.totalSeances ?? 0} séances</span>
                      </div>
                    </div>

                    <div className="ens-kpi-card warn">
                      <div className="ens-kpi-tag">Alertes Seuils</div>
                      <div className="ens-kpi-title">Étudiants en dépassement</div>
                      <div className="ens-kpi-value-row">
                        <span className="ens-kpi-value">{vueGlobale?.assiduite?.etudiantsEnAlerte ?? 0}</span>
                        <span className="ens-kpi-sub">{vueGlobale?.departement?.justificatifsEnAttente ?? 0} justificatif(s) en attente</span>
                      </div>
                    </div>

                    <div className="ens-kpi-card danger">
                      <div className="ens-kpi-tag">Conseil de discipline</div>
                      <div className="ens-kpi-title">Signalements & Dossiers</div>
                      <div className="ens-kpi-value-row">
                        <span className="ens-kpi-value">{vueGlobale?.departement?.totalSignalements ?? 0}</span>
                        <span className="ens-kpi-sub">{vueGlobale?.departement?.dossiersOuverts ?? 0} dossier(s) ouvert(s)</span>
                      </div>
                    </div>
                  </section>

                  <section className="panel-card">
                    <div className="panel-header">
                      <div>
                        <h2>Étudiants en situation critique (seuil dépassé)</h2>
                        <p className="panel-subtitle">Cas nécessitant un suivi administratif ou disciplinaire.</p>
                      </div>
                    </div>
                    {(vueGlobale?.etudiantsCritiques || []).length === 0 ? (
                      <p className="panel-subtitle">Aucun étudiant en dépassement de seuil actuellement.</p>
                    ) : (
                      <div className="table-responsive">
                        <table className="data-table">
                          <thead>
                            <tr><th>Matricule</th><th>Étudiant</th><th>Groupe</th><th>Module</th><th>Absences</th><th>Seuil</th></tr>
                          </thead>
                          <tbody>
                            {vueGlobale.etudiantsCritiques.map((e) => (
                              <tr key={`${e.etudiantId}_${e.moduleCode}`}>
                                <td><strong>{e.matricule}</strong></td>
                                <td>{e.prenom} {e.nom}</td>
                                <td><span className="statut-badge statut-info">{e.groupeCode}</span></td>
                                <td>{e.moduleCode} - {e.moduleNom}</td>
                                <td><span className="statut-badge statut-danger">{e.absents}</span></td>
                                <td>{e.seuilMax}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </section>
                </>
              )}

              {onglet === "stats" && (
                <section className="panel-card">
                  <div className="panel-header">
                    <div>
                      <h2>Statistiques globales du département</h2>
                      <p className="panel-subtitle">Filtrez par période, groupe ou module et exportez en CSV/Excel ou PDF.</p>
                    </div>
                    <div className="btn-group-inline">
                      <button type="button" className="btn-primary" onClick={() => telechargerExport("/statistiques/export-csv", "statistiques-departement.csv")}>
                        Exporter CSV (Excel)
                      </button>
                      <button type="button" className="btn-pdf" onClick={() => telechargerExport("/statistiques/export-pdf", "statistiques-departement.pdf")}>
                        Exporter PDF
                      </button>
                    </div>
                  </div>

                  <form className="filter-bar" onSubmit={handleFiltrerStats}>
                    <div className="form-field">
                      <label>Date début</label>
                      <input type="date" value={dateDebut} onChange={(e) => setDateDebut(e.target.value)} />
                    </div>
                    <div className="form-field">
                      <label>Date fin</label>
                      <input type="date" value={dateFin} onChange={(e) => setDateFin(e.target.value)} />
                    </div>
                    <div className="form-field">
                      <label>Groupe</label>
                      <select value={filtreGroupe} onChange={(e) => setFiltreGroupe(e.target.value)}>
                        <option value="">Tous les groupes</option>
                        {referentiels.groupes.map((g) => <option key={g._id} value={g._id}>{g.code}</option>)}
                      </select>
                    </div>
                    <div className="form-field">
                      <label>Module</label>
                      <select value={filtreModule} onChange={(e) => setFiltreModule(e.target.value)}>
                        <option value="">Tous les modules</option>
                        {referentiels.modules.map((m) => <option key={m._id} value={m._id}>{m.code} - {m.nom}</option>)}
                      </select>
                    </div>
                    <button type="submit" className="btn-primary">Appliquer</button>
                    {(dateDebut || dateFin || filtreGroupe || filtreModule) && (
                      <button type="button" className="btn-secondary" onClick={handleResetFiltres}>Réinitialiser</button>
                    )}
                  </form>

                  <h3 style={{ marginTop: 10, marginBottom: 8, fontSize: 15 }}>Synthèse par module et groupe</h3>
                  <div className="table-responsive">
                    <table className="data-table">
                      <thead>
                        <tr><th>Module</th><th>Groupe</th><th>Séances</th><th>Présents</th><th>Absents</th><th>Retards</th><th>Taux</th></tr>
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

                  <h3 style={{ marginTop: 22, marginBottom: 8, fontSize: 15 }}>Activité par enseignant</h3>
                  <div className="table-responsive">
                    <table className="data-table">
                      <thead>
                        <tr><th>Enseignant</th><th>Séances</th><th>Clôturées</th><th>Absences constatées</th><th>Retards</th></tr>
                      </thead>
                      <tbody>
                        {(statistiques?.enseignants || []).map((ens) => (
                          <tr key={ens.enseignantId}>
                            <td><strong>{ens.enseignantNom}</strong></td>
                            <td>{ens.nbSeances}</td>
                            <td>{ens.seancesTerminees}</td>
                            <td>{ens.absents}</td>
                            <td>{ens.retards}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  <h3 style={{ marginTop: 22, marginBottom: 8, fontSize: 15 }}>Suivi individuel ({statsEtudiantsFiltres.length})</h3>
                  <div className="table-responsive">
                    <table className="data-table">
                      <thead>
                        <tr><th>Matricule</th><th>Étudiant</th><th>Groupe</th><th>Module</th><th>Abs.</th><th>Ret.</th><th>État</th></tr>
                      </thead>
                      <tbody>
                        {statsEtudiantsFiltres.map((e) => (
                          <tr key={`${e.etudiantId}_${e.moduleCode}`}>
                            <td>{e.matricule}</td>
                            <td>{e.prenom} {e.nom}</td>
                            <td>{e.groupeCode}</td>
                            <td>{e.moduleCode}</td>
                            <td>{e.absents}</td>
                            <td>{e.retards}</td>
                            <td>
                              <span className={`statut-badge ${e.seuilDepasse ? "statut-danger" : "statut-ok"}`}>
                                {e.seuilDepasse ? "Seuil dépassé" : "Normal"}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </section>
              )}

              {onglet === "referentiels" && (
                <section className="panel-card">
                  <div className="panel-header">
                    <div>
                      <h2>Structure pédagogique & Étudiants ({etudiantsFiltres.length})</h2>
                      <p className="panel-subtitle">
                        {referentiels.groupes.length} groupes • {referentiels.modules.length} modules • {referentiels.enseignants.length} enseignants
                      </p>
                    </div>
                  </div>

                  <div className="filter-bar">
                    <div className="form-field">
                      <label htmlFor="filtreEtuGroupe">Groupe</label>
                      <select
                        id="filtreEtuGroupe"
                        value={filtreEtuGroupe}
                        onChange={(e) => setFiltreEtuGroupe(e.target.value)}
                      >
                        <option value="">Tous les groupes</option>
                        {referentiels.groupes.map((g) => (
                          <option key={g._id} value={g._id}>{g.code} - {g.nom}</option>
                        ))}
                      </select>
                    </div>

                    <div className="form-field">
                      <label htmlFor="filtreEtuNiveau">Niveau</label>
                      <select
                        id="filtreEtuNiveau"
                        value={filtreEtuNiveau}
                        onChange={(e) => setFiltreEtuNiveau(e.target.value)}
                      >
                        <option value="">Tous les niveaux</option>
                        {niveauxDisponibles.map((n) => (
                          <option key={n} value={n}>{n}</option>
                        ))}
                      </select>
                    </div>

                    {(filtreEtuGroupe || filtreEtuNiveau) && (
                      <button
                        type="button"
                        className="btn-secondary"
                        onClick={() => {
                          setFiltreEtuGroupe("");
                          setFiltreEtuNiveau("");
                        }}
                      >
                        Réinitialiser
                      </button>
                    )}
                  </div>

                  {etudiantsFiltres.length === 0 ? (
                    <p className="panel-subtitle">Aucun étudiant ne correspond à ces filtres.</p>
                  ) : (
                  <div className="table-responsive">
                    <table className="data-table">
                      <thead><tr><th>Matricule</th><th>Étudiant</th><th>Email</th><th>Niveau</th><th>Groupe</th></tr></thead>
                      <tbody>
                        {etudiantsFiltres.map((e) => (
                          <tr key={e._id}>
                            <td><strong>{e.matricule}</strong></td>
                            <td>{e.userId?.prenom} {e.userId?.nom}</td>
                            <td>{e.userId?.email}</td>
                            <td>{e.niveau}</td>
                            <td><span className="statut-badge statut-info">{e.groupeId?.code || "N/A"}</span></td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  )}
                </section>
              )}

              {onglet === "emplois" && (
                <section className="panel-card">
                  <div className="panel-header">
                    <div>
                      <h2>Emplois du temps du département ({emploisFiltres.length})</h2>
                      <p className="panel-subtitle">Vue globale en lecture seule des créneaux hebdomadaires, triée par jour et horaire.</p>
                    </div>
                  </div>

                  <div className="filter-bar">
                    <div className="form-field">
                      <label htmlFor="filtreEmpGroupe">Groupe</label>
                      <select
                        id="filtreEmpGroupe"
                        value={filtreEmpGroupe}
                        onChange={(e) => setFiltreEmpGroupe(e.target.value)}
                      >
                        <option value="">Tous les groupes</option>
                        {referentiels.groupes.map((g) => (
                          <option key={g._id} value={g._id}>{g.code} - {g.nom}</option>
                        ))}
                      </select>
                    </div>

                    <div className="form-field">
                      <label htmlFor="filtreEmpEnseignant">Enseignant</label>
                      <select
                        id="filtreEmpEnseignant"
                        value={filtreEmpEnseignant}
                        onChange={(e) => setFiltreEmpEnseignant(e.target.value)}
                      >
                        <option value="">Tous les enseignants</option>
                        {referentiels.enseignants.map((ens) => (
                          <option key={ens._id} value={ens._id}>
                            {ens.userId?.prenom} {ens.userId?.nom}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="form-field">
                      <label htmlFor="filtreEmpJour">Jour</label>
                      <select
                        id="filtreEmpJour"
                        value={filtreEmpJour}
                        onChange={(e) => setFiltreEmpJour(e.target.value)}
                      >
                        <option value="">Tous les jours</option>
                        {JOURS_ORDRE.map((j) => (
                          <option key={j} value={j}>{j}</option>
                        ))}
                      </select>
                    </div>

                    {(filtreEmpGroupe || filtreEmpEnseignant || filtreEmpJour) && (
                      <button
                        type="button"
                        className="btn-secondary"
                        onClick={() => {
                          setFiltreEmpGroupe("");
                          setFiltreEmpEnseignant("");
                          setFiltreEmpJour("");
                        }}
                      >
                        Réinitialiser
                      </button>
                    )}
                  </div>

                  {emploisFiltres.length === 0 ? (
                    <p className="panel-subtitle">Aucun créneau ne correspond à ces filtres.</p>
                  ) : (
                  <div className="table-responsive">
                    <table className="data-table">
                      <thead><tr><th>Jour</th><th>Horaire</th><th>Groupe</th><th>Module</th><th>Enseignant</th><th>Salle</th></tr></thead>
                      <tbody>
                        {emploisFiltres.map((emp) => (
                          <tr key={emp._id}>
                            <td><strong>{emp.jour}</strong></td>
                            <td>{emp.heureDebut} - {emp.heureFin}</td>
                            <td><span className="statut-badge statut-info">{emp.groupeId?.code}</span></td>
                            <td>{emp.moduleId?.code} - {emp.moduleId?.nom}</td>
                            <td>{emp.enseignantId?.userId?.prenom} {emp.enseignantId?.userId?.nom}</td>
                            <td>{emp.salle}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  )}
                </section>
              )}

              {onglet === "discipline" && (
                <section className="panel-card">
                  <div className="panel-header">
                    <div>
                      <h2>Supervision Conseil de discipline</h2>
                      <p className="panel-subtitle">
                        {discipline.signalements.length} signalement(s) • {discipline.dossiers.length} dossier(s) disciplinaire(s)
                      </p>
                    </div>
                  </div>
                  <div className="table-responsive">
                    <table className="data-table">
                      <thead><tr><th>Date</th><th>Étudiant</th><th>Motif</th><th>Gravité</th><th>Signalé par</th><th>Dossier</th></tr></thead>
                      <tbody>
                        {discipline.signalements.map((sig) => (
                          <tr key={sig._id}>
                            <td>{new Date(sig.dateSignalement).toLocaleDateString("fr-FR")}</td>
                            <td>{sig.etudiantId?.matricule} - {sig.etudiantId?.userId?.prenom} {sig.etudiantId?.userId?.nom}</td>
                            <td>{sig.motif}</td>
                            <td>
                              <span className={`statut-badge ${sig.niveauGravite === "CRITIQUE" || sig.niveauGravite === "ELEVE" ? "statut-danger" : "statut-warn"}`}>
                                {sig.niveauGravite}
                              </span>
                            </td>
                            <td>{sig.signalePar?.prenom} {sig.signalePar?.nom}</td>
                            <td><span className={`statut-badge ${sig.dossierId ? "statut-ok" : "statut-warn"}`}>{sig.dossierId ? "Instruit" : "En attente"}</span></td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </section>
              )}

              {onglet === "notifications" && (
                <section className="panel-card">
                  <div className="panel-header">
                    <h2>Notifications ({notifications.length})</h2>
                  </div>
                  {notifications.length === 0 ? (
                    <p className="panel-subtitle">Aucune notification.</p>
                  ) : (
                    <div className="ens-slot-list">
                      {notifications.map((n) => (
                        <div key={n._id} className={`ens-notif-item ${!n.lu ? "unread" : ""}`}>
                          <div>
                            <div className="ens-notif-title">{n.titre}</div>
                            <div className="ens-notif-msg">{n.message}</div>
                            <div className="ens-notif-date">{new Date(n.dateCreation).toLocaleString("fr-FR")}</div>
                          </div>
                          {!n.lu && (
                            <button type="button" className="btn-secondary" onClick={() => handleMarquerNotificationLue(n._id)}>
                              Marquer lue
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </section>
              )}

              {onglet === "profil" && (
                <section className="panel-card">
                  <div className="panel-header">
                    <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
                      <div className="ens-avatar" style={{ width: 52, height: 52, fontSize: 18 }}>{initiales}</div>
                      <div>
                        <h2>{nomComplet}</h2>
                        <p className="panel-subtitle">Responsable de département • Supervision globale</p>
                      </div>
                    </div>
                    <span className="statut-badge statut-info">RESPONSABLE_DEPARTEMENT</span>
                  </div>
                  <div className="ens-profile-grid">
                    <div className="ens-profile-field"><span>Email</span><strong>{utilisateur?.email || "N/A"}</strong></div>
                    <div className="ens-profile-field"><span>Rôles</span><strong>{(utilisateur?.roles || []).join(", ")}</strong></div>
                  </div>
                </section>
              )}
            </>
          )}
        </main>
      </div>
    </div>
  );
}

export default ResponsableDashboard;
