import { useEffect, useState } from "react";

const API = "http://localhost:5000/api/personnel/absences";
const cellule = { border: "1px solid #ddd", padding: "8px", textAlign: "left" };
const champ = { padding: "8px", marginRight: "8px", marginBottom: "8px" };

const nomComplet = (a) =>
  `${a.etudiantId?.userId?.nom || ""} ${a.etudiantId?.userId?.prenom || ""}`;
const groupe = (a) => a.seanceId?.groupeId?.nom || "";
const moduleNom = (a) => a.seanceId?.moduleId?.nom || "";

// Liste sans doublons pour les menus déroulants
const uniques = (valeurs) => [...new Set(valeurs.filter(Boolean))];

function PersonnelAbsences() {
  const [absences, setAbsences] = useState([]);
  const [erreur, setErreur] = useState("");
  const [filtres, setFiltres] = useState({ nom: "", groupe: "", module: "", date: "" });

  useEffect(() => {
    fetch(API, {
      headers: { Authorization: `Bearer ${localStorage.getItem("token")}` }
    })
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(data.message);
        setAbsences(data);
      })
      .catch((e) => setErreur(e.message));
  }, []);

  const changer = (e) => setFiltres({ ...filtres, [e.target.name]: e.target.value });
    const corriger = async (id, statut) => {
    if (!window.confirm(`Changer le statut en ${statut} ?`)) return;
    setErreur("");
    try {
      const res = await fetch(`${API}/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`
        },
        body: JSON.stringify({ statut })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      setAbsences((liste) => liste.map((a) => (a._id === id ? { ...a, statut } : a)));
    } catch (e) {
      setErreur(e.message);
    }
  };
  const resultat = absences.filter(
    (a) =>
      nomComplet(a).toLowerCase().includes(filtres.nom.toLowerCase()) &&
      (!filtres.groupe || groupe(a) === filtres.groupe) &&
      (!filtres.module || moduleNom(a) === filtres.module) &&
      (!filtres.date || a.date.slice(0, 10) === filtres.date)
  );

  return (
    <div>
      <h2>Gestion des absences</h2>

      <input name="nom" placeholder="Rechercher un étudiant" value={filtres.nom} onChange={changer} style={champ} />

      <select name="groupe" value={filtres.groupe} onChange={changer} style={champ}>
        <option value="">Tous les groupes</option>
        {uniques(absences.map(groupe)).map((g) => <option key={g}>{g}</option>)}
      </select>

      <select name="module" value={filtres.module} onChange={changer} style={champ}>
        <option value="">Tous les modules</option>
        {uniques(absences.map(moduleNom)).map((m) => <option key={m}>{m}</option>)}
      </select>

      <input type="date" name="date" value={filtres.date} onChange={changer} style={champ} />

      {erreur && <p style={{ color: "#b91c1c" }}>{erreur}</p>}
      <p>{resultat.length} résultat(s)</p>

      <table style={{ width: "100%", borderCollapse: "collapse" }}>
        <thead>
          <tr>
            {["Étudiant", "Groupe", "Module", "Date", "Statut"].map((t) => (
              <th key={t} style={cellule}>{t}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {resultat.map((a) => (
            <tr key={a._id}>
              <td style={cellule}>{nomComplet(a)}</td>
              <td style={cellule}>{groupe(a)}</td>
              <td style={cellule}>{moduleNom(a)}</td>
              <td style={cellule}>{new Date(a.date).toLocaleDateString("fr-FR")}</td>
                            <td style={cellule}>
                <select value={a.statut} onChange={(e) => corriger(a._id, e.target.value)}>
                  {["PRESENT", "ABSENT", "RETARD", "JUSTIFIE"].map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default PersonnelAbsences;