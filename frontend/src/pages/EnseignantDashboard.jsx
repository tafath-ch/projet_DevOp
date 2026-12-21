import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { parseStoredUser } from "../utils/authUtils";
import "./EnseignantDashboard.css";

const API_BASE = "http://localhost:5000/api/enseignant";
const STATUTS_APPEL = ["PRESENT", "ABSENT", "RETARD", "JUSTIFIE"];

function EnseignantDashboard() {
  const navigate = useNavigate();
  const [onglet, setOnglet] = useState("seances");
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState("");
  const [message, setMessage] = useState("");

  const [profil, setProfil] = useState(null);
  const [emplois, setEmplois] = useState([]);
  const [seances, setSeances] = useState([]);
  const [statistiques, setStatistiques] = useState(null);
  const [etudiantsGroupe, setEtudiantsGroupe] = useState([]);
  const [signalements, setSignalements] = useState([]);

  // Création d'une séance
  const [emploiSelectionne, setEmploiSelectionne] = useState("");
  const [dateSeance, setDateSeance] = useState(() => new Date().toISOString().slice(0, 10));

  // Saisie d'appel pour une séance
  const [seanceActive, setSeanceActive] = useState(null);
  const [etudiantsAppel, setEtudiantsAppel] = useState([]);
  const [alertesSeuil, setAlertesSeuil] = useState([]);
  const [enregistrementEnCours, setEnregistrementEnCours] = useState(false);

  // Formulaire de signalement disciplinaire
  const [sigEtudiantId, setSigEtudiantId] = useState("");
  const [sigMotif, setSigMotif] = useState("");
  const [sigDescription, setSigDescription] = useState("");
  const [sigGravite, setSigGravite] = useState("MOYEN");

  const utilisateur = parseStoredUser(
    typeof localStorage !== "undefined" ? localStorage.getItem("utilisateur") : null
  );
  const token = typeof localStorage !== "undefined" ? localStorage.getItem("token") : null;

  const chargerDonneesInitiales = async () => {
    if (!token) return;
    const headers = { Authorization: `Bearer ${token}` };

    const [resProfil, resEmplois, resSeances, resStats, resEtudiants, resSig] = await Promise.all([
      fetch(`${API_BASE}/profil`, { headers }),
      fetch(`${API_BASE}/emplois-du-temps`, { headers }),
      fetch(`${API_BASE}/seances`, { headers }),
      fetch(`${API_BASE}/statistiques`, { headers }),
      fetch(`${API_BASE}/etudiants`, { headers }),
      fetch(`${API_BASE}/signalements`, { headers })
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
    if (resStats.ok) setStatistiques(await resStats.json());
    if (resEtudiants.ok) {
      const dataEtu = await resEtudiants.json();
      setEtudiantsGroupe(dataEtu);
      if (dataEtu.length > 0 && !sigEtudiantId) {
        setSigEtudiantId(dataEtu[0]._id);
      }
    }
    if (resSig.ok) setSignalements(await resSig.json());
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

      setMessage("Séance créée avec succès. Vous pouvez maintenant faire l'appel.");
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
      setOnglet("appel");
    } catch (err) {
      setErreur(err.message);
    }
  };

  const modifierStatutEtudiant = (etudiantId, statut) => {
    setEtudiantsAppel((prev) =>
      prev.map((item) =>
        item.etudiantId === etudiantId ? { ...item, statut } : item
      )
    );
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

  const handleExporterCsv = async () => {
    try {
      const response = await fetch(`${API_BASE}/statistiques/export`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!response.ok) throw new Error("Erreur lors de l'export CSV.");
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "statistiques-absences.csv";
      link.click();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      setErreur(err.message);
    }
  };

  const handleCreerSignalement = async (e) => {
    e.preventDefault();
    setErreur("");
    setMessage("");
    try {
      const response = await fetch(`${API_BASE}/signalements`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          etudiantId: sigEtudiantId,
          motif: sigMotif,
          description: sigDescription,
          niveauGravite: sigGravite
        })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Erreur lors du signalement.");

      setMessage(data.message);
      setSigMotif("");
      setSigDescription("");
      await chargerDonneesInitiales();
    } catch (err) {
      setErreur(err.message);
    }
  };

  return (
    <div className="enseignant-page">
      <header className="enseignant-header">
        <div className="enseignant-header-title">
          <h1>Espace Enseignant — Gestion des Absences & Discipline</h1>
          <p>
            Université A. Mira - Béjaïa |{" "}
            {utilisateur ? `${utilisateur.prenom} ${utilisateur.nom}` : "Enseignant"}
            {profil?.enseignant?.grade ? ` (${profil.enseignant.grade})` : ""}
          </p>
        </div>
        <div className="enseignant-header-actions">
          <span className="enseignant-badge">ENSEIGNANT</span>
          <button type="button" className="btn-logout" onClick={handleDeconnexion}>
            Déconnexion
          </button>
        </div>
      </header>

      <main className="enseignant-container">
        <section className="enseignant-kpis">
          <div className="kpi-card">
            <div className="kpi-label">Créneaux / Emploi du temps</div>
            <div className="kpi-value">{emplois.length}</div>
          </div>
          <div className="kpi-card">
            <div className="kpi-label">Séances assurées</div>
            <div className="kpi-value">{seances.length}</div>
          </div>
          <div className="kpi-card">
            <div className="kpi-label">Absences enregistrées</div>
            <div className="kpi-value">{statistiques?.resume?.totalAbsences ?? 0}</div>
          </div>
          <div className="kpi-card kpi-alert">
            <div className="kpi-label">Étudiants en alerte de seuil</div>
            <div className="kpi-value">{statistiques?.resume?.etudiantsEnAlerte ?? 0}</div>
          </div>
        </section>

        <nav className="enseignant-tabs">
          <button
            type="button"
            className={`tab-btn ${onglet === "seances" ? "active" : ""}`}
            onClick={() => setOnglet("seances")}
          >
            Séances & Emploi du temps
          </button>
          <button
            type="button"
            className={`tab-btn ${onglet === "appel" ? "active" : ""}`}
            onClick={() => setOnglet("appel")}
          >
            Saisie des absences
          </button>
          <button
            type="button"
            className={`tab-btn ${onglet === "stats" ? "active" : ""}`}
            onClick={() => setOnglet("stats")}
          >
            Statistiques & Export
          </button>
          <button
            type="button"
            className={`tab-btn ${onglet === "signalements" ? "active" : ""}`}
            onClick={() => setOnglet("signalements")}
          >
            Signalements Discipline ({signalements.length})
          </button>
        </nav>

        {erreur && <div className="alert-banner alert-error">{erreur}</div>}
        {message && <div className="alert-banner alert-success">{message}</div>}

        {alertesSeuil.length > 0 && (
          <div className="alert-banner alert-warning">
            <strong>Alertes automatiques de seuil déclenchées :</strong>
            <ul>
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
          <div className="panel-card">Chargement des données enseignant...</div>
        ) : (
          <>
            {onglet === "seances" && (
              <>
                <section className="panel-card">
                  <h2>Ouvrir une nouvelle séance rattachée à l’emploi du temps</h2>
                  {emplois.length === 0 ? (
                    <p>Aucun créneau d’emploi du temps ne vous est attribué.</p>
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
                  <h2>Mes séances</h2>
                  {seances.length === 0 ? (
                    <p>Aucune séance enregistrée.</p>
                  ) : (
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
                        {seances.map((s) => (
                          <tr key={s._id}>
                            <td>{new Date(s.date).toLocaleDateString("fr-FR")}</td>
                            <td>{s.heureDebut} - {s.heureFin}</td>
                            <td>{s.moduleId?.code} - {s.moduleId?.nom}</td>
                            <td>{s.groupeId?.code}</td>
                            <td>{s.salle}</td>
                            <td>
                              <span className={`statut-badge ${s.statut === "TERMINEE" ? "statut-ok" : "statut-warn"}`}>
                                {s.statut}
                              </span>
                            </td>
                            <td>
                              <button
                                type="button"
                                className="btn-secondary"
                                onClick={() => ouvrirAppelSeance(s)}
                              >
                                Faire l’appel
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </section>
              </>
            )}

            {onglet === "appel" && (
              <section className="panel-card">
                <h2>Saisie rapide des présences et absences</h2>
                {!seanceActive ? (
                  <p>
                    Sélectionnez une séance dans l’onglet{" "}
                    <strong>Séances & Emploi du temps</strong> pour faire l’appel.
                  </p>
                ) : (
                  <>
                    <p style={{ marginBottom: "14px" }}>
                      <strong>Module :</strong> {seanceActive.moduleId?.nom} |{" "}
                      <strong>Groupe :</strong> {seanceActive.groupeId?.code} |{" "}
                      <strong>Date :</strong> {new Date(seanceActive.date).toLocaleDateString("fr-FR")}
                    </p>
                    <table className="data-table">
                      <thead>
                        <tr>
                          <th>Matricule</th>
                          <th>Étudiant</th>
                          <th>Cumul absences</th>
                          <th>Statut</th>
                          <th>Remarque</th>
                        </tr>
                      </thead>
                      <tbody>
                        {etudiantsAppel.map((etu) => (
                          <tr key={etu.etudiantId}>
                            <td>{etu.matricule}</td>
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
                                placeholder="Remarque optionnelle"
                                value={etu.remarque}
                                onChange={(e) => modifierRemarqueEtudiant(etu.etudiantId, e.target.value)}
                              />
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    <div style={{ marginTop: "18px", textAlign: "right" }}>
                      <button
                        type="button"
                        className="btn-primary"
                        disabled={enregistrementEnCours}
                        onClick={handleEnregistrerAbsences}
                      >
                        {enregistrementEnCours ? "Enregistrement..." : "Enregistrer l'appel"}
                      </button>
                    </div>
                  </>
                )}
              </section>
            )}

            {onglet === "stats" && (
              <section className="panel-card">
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "10px" }}>
                  <h2>Statistiques d’absentéisme</h2>
                  <button type="button" className="btn-primary" onClick={handleExporterCsv}>
                    Exporter CSV (Excel)
                  </button>
                </div>

                <h3 style={{ marginTop: "16px", marginBottom: "8px", fontSize: "15px" }}>Par module et groupe</h3>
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
                        <td>{mg.groupeCode}</td>
                        <td>{mg.nbSeances}</td>
                        <td>{mg.presents}</td>
                        <td>{mg.absents}</td>
                        <td>{mg.retards}</td>
                        <td>{mg.tauxAbsenteisme}%</td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                <h3 style={{ marginTop: "24px", marginBottom: "8px", fontSize: "15px" }}>Suivi par étudiant</h3>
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
                    {(statistiques?.etudiants || []).map((etu) => (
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
              </section>
            )}

            {onglet === "signalements" && (
              <>
                <section className="panel-card">
                  <h2>Signaler un étudiant au conseil de discipline</h2>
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
                    <button type="submit" className="btn-primary">
                      Envoyer le signalement
                    </button>
                  </form>
                </section>

                <section className="panel-card">
                  <h2>Historique de mes signalements</h2>
                  {signalements.length === 0 ? (
                    <p>Aucun signalement émis.</p>
                  ) : (
                    <table className="data-table">
                      <thead>
                        <tr>
                          <th>Date</th>
                          <th>Étudiant</th>
                          <th>Motif</th>
                          <th>Gravité</th>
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
                            <td>{sig.dossierId ? "Instruit" : "En attente"}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </section>
              </>
            )}
          </>
        )}
      </main>
    </div>
  );
}

export default EnseignantDashboard;
