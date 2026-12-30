import React, { useEffect, useState } from "react";
import "./PersonnelReferentiels.css";

const API_BASE = "http://localhost:5000/api/personnel";
const JOURS = ["Dimanche", "Lundi", "Mardi", "Mercredi", "Jeudi", "Samedi"];

function PersonnelReferentiels() {
  const [onglet, setOnglet] = useState("emplois");
  const [erreur, setErreur] = useState("");
  const [message, setMessage] = useState("");
  const [chargement, setChargement] = useState(true);

  const [groupes, setGroupes] = useState([]);
  const [modules, setModules] = useState([]);
  const [etudiants, setEtudiants] = useState([]);
  const [enseignants, setEnseignants] = useState([]);
  const [emplois, setEmplois] = useState([]);

  // Emploi du temps form (ajout / rectification)
  const [emploiEditId, setEmploiEditId] = useState(null);
  const [empForm, setEmpForm] = useState({
    groupeId: "",
    moduleId: "",
    enseignantId: "",
    jour: "Lundi",
    heureDebut: "08:30",
    heureFin: "10:00",
    salle: ""
  });

  // Groupe form
  const [grpForm, setGrpForm] = useState({
    code: "",
    nom: "",
    niveau: "L2",
    specialite: "Informatique",
    anneeUniversitaire: "2026-2027",
    effectif: 30
  });

  // Module form
  const [modForm, setModForm] = useState({
    code: "",
    nom: "",
    coefficient: 2,
    volumeHoraire: 45,
    niveau: "L2",
    semestre: "S1"
  });

  // Étudiant form
  const [etuForm, setEtuForm] = useState({
    nom: "",
    prenom: "",
    email: "",
    matricule: "",
    dateNaissance: "2004-01-15",
    adresse: "Béjaïa",
    niveau: "L2",
    groupeId: ""
  });

  // Enseignant form
  const [ensForm, setEnsForm] = useState({
    nom: "",
    prenom: "",
    email: "",
    matriculeEnseignant: "",
    specialite: "Informatique",
    grade: "MAA",
    departement: "Informatique",
    bureau: ""
  });

  const token = typeof localStorage !== "undefined" ? localStorage.getItem("token") : null;
  const authHeaders = {
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json"
  };

  const chargerTout = async () => {
    const headers = { Authorization: `Bearer ${token}` };
    const [rGrp, rMod, rEtu, rEns, rEmp] = await Promise.all([
      fetch(`${API_BASE}/groupes`, { headers }),
      fetch(`${API_BASE}/modules`, { headers }),
      fetch(`${API_BASE}/etudiants`, { headers }),
      fetch(`${API_BASE}/enseignants`, { headers }),
      fetch(`${API_BASE}/emplois-du-temps`, { headers })
    ]);

    if (rGrp.ok) {
      const data = await rGrp.json();
      setGroupes(data);
      if (data.length > 0) {
        setEmpForm((p) => ({ ...p, groupeId: p.groupeId || data[0]._id }));
        setEtuForm((p) => ({ ...p, groupeId: p.groupeId || data[0]._id }));
      }
    }
    if (rMod.ok) {
      const data = await rMod.json();
      setModules(data);
      if (data.length > 0) setEmpForm((p) => ({ ...p, moduleId: p.moduleId || data[0]._id }));
    }
    if (rEtu.ok) setEtudiants(await rEtu.json());
    if (rEns.ok) {
      const data = await rEns.json();
      setEnseignants(data);
      if (data.length > 0) setEmpForm((p) => ({ ...p, enseignantId: p.enseignantId || data[0]._id }));
    }
    if (rEmp.ok) setEmplois(await rEmp.json());
  };

  useEffect(() => {
    let actif = true;
    (async () => {
      try {
        await chargerTout();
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

  const feedback = (okMsg) => {
    setErreur("");
    setMessage(okMsg);
  };

  // ---------- Emplois du temps ----------
  const handleSaveEmploi = async (e) => {
    e.preventDefault();
    setErreur("");
    setMessage("");
    const url = emploiEditId
      ? `${API_BASE}/emplois-du-temps/${emploiEditId}`
      : `${API_BASE}/emplois-du-temps`;
    const method = emploiEditId ? "PUT" : "POST";

    const res = await fetch(url, {
      method,
      headers: authHeaders,
      body: JSON.stringify(empForm)
    });
    const data = await res.json();
    if (!res.ok) return setErreur(data.message || "Erreur lors de l'enregistrement du créneau.");

    feedback(emploiEditId ? "Créneau rectifié avec succès." : "Créneau ajouté à l'emploi du temps.");
    setEmploiEditId(null);
    setEmpForm((p) => ({ ...p, salle: "" }));
    await chargerTout();
  };

  const handleEditEmploi = (item) => {
    setEmploiEditId(item._id);
    setEmpForm({
      groupeId: item.groupeId?._id || "",
      moduleId: item.moduleId?._id || "",
      enseignantId: item.enseignantId?._id || "",
      jour: item.jour || "Lundi",
      heureDebut: item.heureDebut || "08:30",
      heureFin: item.heureFin || "10:00",
      salle: item.salle || ""
    });
    setMessage("Modification du créneau sélectionnée.");
  };

  const handleDeleteEmploi = async (id) => {
    const res = await fetch(`${API_BASE}/emplois-du-temps/${id}`, { method: "DELETE", headers: authHeaders });
    if (res.ok) {
      feedback("Créneau supprimé.");
      await chargerTout();
    }
  };

  // ---------- Groupes ----------
  const handleCreateGroupe = async (e) => {
    e.preventDefault();
    const res = await fetch(`${API_BASE}/groupes`, {
      method: "POST",
      headers: authHeaders,
      body: JSON.stringify(grpForm)
    });
    const data = await res.json();
    if (!res.ok) return setErreur(data.message || "Erreur création groupe.");
    feedback("Groupe ajouté.");
    setGrpForm((p) => ({ ...p, code: "", nom: "" }));
    await chargerTout();
  };

  const handleDeleteGroupe = async (id) => {
    const res = await fetch(`${API_BASE}/groupes/${id}`, { method: "DELETE", headers: authHeaders });
    if (res.ok) {
      feedback("Groupe supprimé.");
      await chargerTout();
    }
  };

  // ---------- Modules ----------
  const handleCreateModule = async (e) => {
    e.preventDefault();
    const res = await fetch(`${API_BASE}/modules`, {
      method: "POST",
      headers: authHeaders,
      body: JSON.stringify(modForm)
    });
    const data = await res.json();
    if (!res.ok) return setErreur(data.message || "Erreur création module.");
    feedback("Module ajouté.");
    setModForm((p) => ({ ...p, code: "", nom: "" }));
    await chargerTout();
  };

  const handleDeleteModule = async (id) => {
    const res = await fetch(`${API_BASE}/modules/${id}`, { method: "DELETE", headers: authHeaders });
    if (res.ok) {
      feedback("Module supprimé.");
      await chargerTout();
    }
  };

  // ---------- Étudiants ----------
  const handleCreateEtudiant = async (e) => {
    e.preventDefault();
    const res = await fetch(`${API_BASE}/etudiants`, {
      method: "POST",
      headers: authHeaders,
      body: JSON.stringify(etuForm)
    });
    const data = await res.json();
    if (!res.ok) return setErreur(data.message || "Erreur ajout étudiant.");
    feedback("Étudiant ajouté (mot de passe par défaut : Etudiant@2026).");
    setEtuForm((p) => ({ ...p, nom: "", prenom: "", email: "", matricule: "" }));
    await chargerTout();
  };

  const handleChangeGroupeEtudiant = async (etudiantId, groupeId) => {
    const res = await fetch(`${API_BASE}/etudiants/${etudiantId}`, {
      method: "PUT",
      headers: authHeaders,
      body: JSON.stringify({ groupeId })
    });
    if (res.ok) {
      feedback("Groupe de l'étudiant mis à jour.");
      await chargerTout();
    }
  };

  const handleDeleteEtudiant = async (id) => {
    const res = await fetch(`${API_BASE}/etudiants/${id}`, { method: "DELETE", headers: authHeaders });
    if (res.ok) {
      feedback("Étudiant supprimé.");
      await chargerTout();
    }
  };

  // ---------- Enseignants ----------
  const handleCreateEnseignant = async (e) => {
    e.preventDefault();
    const res = await fetch(`${API_BASE}/enseignants`, {
      method: "POST",
      headers: authHeaders,
      body: JSON.stringify(ensForm)
    });
    const data = await res.json();
    if (!res.ok) return setErreur(data.message || "Erreur ajout enseignant.");
    feedback("Enseignant ajouté (mot de passe par défaut : Enseignant@2026).");
    setEnsForm((p) => ({ ...p, nom: "", prenom: "", email: "", matriculeEnseignant: "", bureau: "" }));
    await chargerTout();
  };

  return (
    <div className="ref-page">
      <div className="ref-tabs">
        <button type="button" className={`ref-tab ${onglet === "emplois" ? "active" : ""}`} onClick={() => setOnglet("emplois")}>
          Emplois du temps ({emplois.length})
        </button>
        <button type="button" className={`ref-tab ${onglet === "groupes" ? "active" : ""}`} onClick={() => setOnglet("groupes")}>
          Groupes ({groupes.length})
        </button>
        <button type="button" className={`ref-tab ${onglet === "modules" ? "active" : ""}`} onClick={() => setOnglet("modules")}>
          Modules ({modules.length})
        </button>
        <button type="button" className={`ref-tab ${onglet === "etudiants" ? "active" : ""}`} onClick={() => setOnglet("etudiants")}>
          Étudiants ({etudiants.length})
        </button>
        <button type="button" className={`ref-tab ${onglet === "enseignants" ? "active" : ""}`} onClick={() => setOnglet("enseignants")}>
          Enseignants ({enseignants.length})
        </button>
      </div>

      {erreur && <div className="ref-alert ref-alert-error">{erreur}</div>}
      {message && <div className="ref-alert ref-alert-ok">{message}</div>}

      {chargement ? (
        <div className="ref-card">Chargement des référentiels...</div>
      ) : (
        <>
          {onglet === "emplois" && (
            <div className="ref-card">
              <h2>{emploiEditId ? "Rectifier un créneau d'emploi du temps" : "Ajouter un créneau d'emploi du temps"}</h2>
              <p className="ref-subtitle">
                Un enseignant peut assurer plusieurs groupes avec différents modules. Les créneaux servent de modèle hebdomadaire : chaque semaine l'enseignant ouvre une nouvelle séance datée sans perdre l'historique.
              </p>

              <form onSubmit={handleSaveEmploi}>
                <div className="ref-grid">
                  <div className="ref-field">
                    <label>Groupe</label>
                    <select value={empForm.groupeId} onChange={(e) => setEmpForm({ ...empForm, groupeId: e.target.value })} required>
                      {groupes.map((g) => (
                        <option key={g._id} value={g._id}>{g.code} - {g.nom}</option>
                      ))}
                    </select>
                  </div>
                  <div className="ref-field">
                    <label>Module</label>
                    <select value={empForm.moduleId} onChange={(e) => setEmpForm({ ...empForm, moduleId: e.target.value })} required>
                      {modules.map((m) => (
                        <option key={m._id} value={m._id}>{m.code} - {m.nom}</option>
                      ))}
                    </select>
                  </div>
                  <div className="ref-field">
                    <label>Enseignant</label>
                    <select value={empForm.enseignantId} onChange={(e) => setEmpForm({ ...empForm, enseignantId: e.target.value })} required>
                      {enseignants.map((ens) => (
                        <option key={ens._id} value={ens._id}>
                          {ens.userId?.prenom} {ens.userId?.nom} ({ens.matriculeEnseignant})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="ref-field">
                    <label>Jour</label>
                    <select value={empForm.jour} onChange={(e) => setEmpForm({ ...empForm, jour: e.target.value })}>
                      {JOURS.map((j) => <option key={j} value={j}>{j}</option>)}
                    </select>
                  </div>
                  <div className="ref-field">
                    <label>Heure début</label>
                    <input type="time" value={empForm.heureDebut} onChange={(e) => setEmpForm({ ...empForm, heureDebut: e.target.value })} required />
                  </div>
                  <div className="ref-field">
                    <label>Heure fin</label>
                    <input type="time" value={empForm.heureFin} onChange={(e) => setEmpForm({ ...empForm, heureFin: e.target.value })} required />
                  </div>
                  <div className="ref-field">
                    <label>Salle</label>
                    <input type="text" placeholder="Ex: Salle 104 / Amphi B" value={empForm.salle} onChange={(e) => setEmpForm({ ...empForm, salle: e.target.value })} required />
                  </div>
                </div>
                <div className="ref-actions">
                  <button type="submit" className="ref-btn">
                    {emploiEditId ? "Enregistrer la rectification" : "Ajouter le créneau"}
                  </button>
                  {emploiEditId && (
                    <button type="button" className="ref-btn-secondary" onClick={() => setEmploiEditId(null)}>
                      Annuler
                    </button>
                  )}
                </div>
              </form>

              <div className="ref-table-wrap" style={{ marginTop: "18px" }}>
                <table className="ref-table">
                  <thead>
                    <tr>
                      <th>Jour</th>
                      <th>Horaire</th>
                      <th>Groupe</th>
                      <th>Module</th>
                      <th>Enseignant</th>
                      <th>Salle</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {emplois.map((emp) => (
                      <tr key={emp._id}>
                        <td><strong>{emp.jour}</strong></td>
                        <td>{emp.heureDebut} - {emp.heureFin}</td>
                        <td>{emp.groupeId?.code}</td>
                        <td>{emp.moduleId?.code} - {emp.moduleId?.nom}</td>
                        <td>{emp.enseignantId?.userId?.prenom} {emp.enseignantId?.userId?.nom}</td>
                        <td>{emp.salle}</td>
                        <td className="ref-actions">
                          <button type="button" className="ref-btn-secondary" onClick={() => handleEditEmploi(emp)}>
                            Rectifier
                          </button>
                          <button type="button" className="ref-btn-danger" onClick={() => handleDeleteEmploi(emp._id)}>
                            Supprimer
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {onglet === "groupes" && (
            <div className="ref-card">
              <h2>Gestion des groupes</h2>
              <form onSubmit={handleCreateGroupe}>
                <div className="ref-grid">
                  <div className="ref-field"><label>Code</label><input value={grpForm.code} onChange={(e) => setGrpForm({ ...grpForm, code: e.target.value })} placeholder="G1-L2" required /></div>
                  <div className="ref-field"><label>Nom</label><input value={grpForm.nom} onChange={(e) => setGrpForm({ ...grpForm, nom: e.target.value })} placeholder="Groupe 1" required /></div>
                  <div className="ref-field"><label>Niveau</label><input value={grpForm.niveau} onChange={(e) => setGrpForm({ ...grpForm, niveau: e.target.value })} required /></div>
                  <div className="ref-field"><label>Année univ.</label><input value={grpForm.anneeUniversitaire} onChange={(e) => setGrpForm({ ...grpForm, anneeUniversitaire: e.target.value })} required /></div>
                  <div className="ref-field"><label>Effectif</label><input type="number" value={grpForm.effectif} onChange={(e) => setGrpForm({ ...grpForm, effectif: e.target.value })} /></div>
                </div>
                <button type="submit" className="ref-btn">Ajouter le groupe</button>
              </form>
              <div className="ref-table-wrap" style={{ marginTop: "14px" }}>
                <table className="ref-table">
                  <thead><tr><th>Code</th><th>Nom</th><th>Niveau</th><th>Année</th><th>Effectif</th><th>Action</th></tr></thead>
                  <tbody>
                    {groupes.map((g) => (
                      <tr key={g._id}>
                        <td><strong>{g.code}</strong></td><td>{g.nom}</td><td>{g.niveau}</td><td>{g.anneeUniversitaire}</td><td>{g.effectif}</td>
                        <td><button type="button" className="ref-btn-danger" onClick={() => handleDeleteGroupe(g._id)}>Supprimer</button></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {onglet === "modules" && (
            <div className="ref-card">
              <h2>Gestion des modules</h2>
              <form onSubmit={handleCreateModule}>
                <div className="ref-grid">
                  <div className="ref-field"><label>Code</label><input value={modForm.code} onChange={(e) => setModForm({ ...modForm, code: e.target.value })} placeholder="INF201" required /></div>
                  <div className="ref-field"><label>Nom</label><input value={modForm.nom} onChange={(e) => setModForm({ ...modForm, nom: e.target.value })} placeholder="Algorithmique" required /></div>
                  <div className="ref-field"><label>Coefficient</label><input type="number" value={modForm.coefficient} onChange={(e) => setModForm({ ...modForm, coefficient: e.target.value })} required /></div>
                  <div className="ref-field"><label>Volume horaire</label><input type="number" value={modForm.volumeHoraire} onChange={(e) => setModForm({ ...modForm, volumeHoraire: e.target.value })} required /></div>
                  <div className="ref-field"><label>Niveau</label><input value={modForm.niveau} onChange={(e) => setModForm({ ...modForm, niveau: e.target.value })} required /></div>
                  <div className="ref-field"><label>Semestre</label><input value={modForm.semestre} onChange={(e) => setModForm({ ...modForm, semestre: e.target.value })} required /></div>
                </div>
                <button type="submit" className="ref-btn">Ajouter le module</button>
              </form>
              <div className="ref-table-wrap" style={{ marginTop: "14px" }}>
                <table className="ref-table">
                  <thead><tr><th>Code</th><th>Nom</th><th>Coeff.</th><th>VH</th><th>Niveau</th><th>Semestre</th><th>Action</th></tr></thead>
                  <tbody>
                    {modules.map((m) => (
                      <tr key={m._id}>
                        <td><strong>{m.code}</strong></td><td>{m.nom}</td><td>{m.coefficient}</td><td>{m.volumeHoraire}h</td><td>{m.niveau}</td><td>{m.semestre}</td>
                        <td><button type="button" className="ref-btn-danger" onClick={() => handleDeleteModule(m._id)}>Supprimer</button></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {onglet === "etudiants" && (
            <div className="ref-card">
              <h2>Listes des étudiants & affectation aux groupes</h2>
              <form onSubmit={handleCreateEtudiant}>
                <div className="ref-grid">
                  <div className="ref-field"><label>Nom</label><input value={etuForm.nom} onChange={(e) => setEtuForm({ ...etuForm, nom: e.target.value })} required /></div>
                  <div className="ref-field"><label>Prénom</label><input value={etuForm.prenom} onChange={(e) => setEtuForm({ ...etuForm, prenom: e.target.value })} required /></div>
                  <div className="ref-field"><label>Email</label><input type="email" value={etuForm.email} onChange={(e) => setEtuForm({ ...etuForm, email: e.target.value })} required /></div>
                  <div className="ref-field"><label>Matricule</label><input value={etuForm.matricule} onChange={(e) => setEtuForm({ ...etuForm, matricule: e.target.value })} required /></div>
                  <div className="ref-field"><label>Date naissance</label><input type="date" value={etuForm.dateNaissance} onChange={(e) => setEtuForm({ ...etuForm, dateNaissance: e.target.value })} required /></div>
                  <div className="ref-field"><label>Niveau</label><input value={etuForm.niveau} onChange={(e) => setEtuForm({ ...etuForm, niveau: e.target.value })} required /></div>
                  <div className="ref-field">
                    <label>Groupe</label>
                    <select value={etuForm.groupeId} onChange={(e) => setEtuForm({ ...etuForm, groupeId: e.target.value })} required>
                      {groupes.map((g) => <option key={g._id} value={g._id}>{g.code} - {g.nom}</option>)}
                    </select>
                  </div>
                </div>
                <button type="submit" className="ref-btn">Ajouter l'étudiant</button>
              </form>
              <div className="ref-table-wrap" style={{ marginTop: "14px" }}>
                <table className="ref-table">
                  <thead><tr><th>Matricule</th><th>Étudiant</th><th>Email</th><th>Niveau</th><th>Groupe (affectation)</th><th>Action</th></tr></thead>
                  <tbody>
                    {etudiants.map((etu) => (
                      <tr key={etu._id}>
                        <td><strong>{etu.matricule}</strong></td>
                        <td>{etu.userId?.prenom} {etu.userId?.nom}</td>
                        <td>{etu.userId?.email}</td>
                        <td>{etu.niveau}</td>
                        <td>
                          <select
                            value={etu.groupeId?._id || ""}
                            onChange={(e) => handleChangeGroupeEtudiant(etu._id, e.target.value)}
                            style={{ padding: "5px 8px", borderRadius: "6px", border: "1px solid #cbd7e6" }}
                          >
                            {groupes.map((g) => <option key={g._id} value={g._id}>{g.code}</option>)}
                          </select>
                        </td>
                        <td><button type="button" className="ref-btn-danger" onClick={() => handleDeleteEtudiant(etu._id)}>Supprimer</button></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {onglet === "enseignants" && (
            <div className="ref-card">
              <h2>Gestion des enseignants</h2>
              <form onSubmit={handleCreateEnseignant}>
                <div className="ref-grid">
                  <div className="ref-field"><label>Nom</label><input value={ensForm.nom} onChange={(e) => setEnsForm({ ...ensForm, nom: e.target.value })} required /></div>
                  <div className="ref-field"><label>Prénom</label><input value={ensForm.prenom} onChange={(e) => setEnsForm({ ...ensForm, prenom: e.target.value })} required /></div>
                  <div className="ref-field"><label>Email</label><input type="email" value={ensForm.email} onChange={(e) => setEnsForm({ ...ensForm, email: e.target.value })} required /></div>
                  <div className="ref-field"><label>Matricule</label><input value={ensForm.matriculeEnseignant} onChange={(e) => setEnsForm({ ...ensForm, matriculeEnseignant: e.target.value })} required /></div>
                  <div className="ref-field"><label>Spécialité</label><input value={ensForm.specialite} onChange={(e) => setEnsForm({ ...ensForm, specialite: e.target.value })} required /></div>
                  <div className="ref-field"><label>Grade</label><input value={ensForm.grade} onChange={(e) => setEnsForm({ ...ensForm, grade: e.target.value })} required /></div>
                  <div className="ref-field"><label>Département</label><input value={ensForm.departement} onChange={(e) => setEnsForm({ ...ensForm, departement: e.target.value })} required /></div>
                </div>
                <button type="submit" className="ref-btn">Ajouter l'enseignant</button>
              </form>
              <div className="ref-table-wrap" style={{ marginTop: "14px" }}>
                <table className="ref-table">
                  <thead><tr><th>Matricule</th><th>Enseignant</th><th>Email</th><th>Grade</th><th>Spécialité</th><th>Département</th></tr></thead>
                  <tbody>
                    {enseignants.map((ens) => (
                      <tr key={ens._id}>
                        <td><strong>{ens.matriculeEnseignant}</strong></td>
                        <td>{ens.userId?.prenom} {ens.userId?.nom}</td>
                        <td>{ens.userId?.email}</td>
                        <td>{ens.grade}</td>
                        <td>{ens.specialite}</td>
                        <td>{ens.departement}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default PersonnelReferentiels;
