import { useEffect, useState } from "react";

const API = "http://localhost:5000/api/personnel";

// Envoie une requête avec le token de connexion
async function appel(chemin, options = {}) {
  const res = await fetch(API + chemin, {
    ...options,
    headers: {
      Authorization: `Bearer ${localStorage.getItem("token")}`,
      "Content-Type": "application/json"
    }
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || "Erreur du serveur.");
  return data;
}

const cellule = { border: "1px solid #ddd", padding: "8px", textAlign: "left" };
const champ = { padding: "8px", marginRight: "8px", marginBottom: "8px" };

function PersonnelSeuils() {
  const [groupes, setGroupes] = useState([]);
  const [modules, setModules] = useState([]);
  const [seuils, setSeuils] = useState([]);
  const [form, setForm] = useState({ groupeId: "", moduleId: "", nombreAbsencesMax: 3 });
  const [message, setMessage] = useState("");

  useEffect(() => {
    Promise.all([appel("/groupes"), appel("/modules"), appel("/seuils")])
      .then(([g, m, s]) => {
        setGroupes(g);
        setModules(m);
        setSeuils(s);
      })
      .catch((e) => setMessage(e.message));
  }, []);

  const changer = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const enregistrer = async (e) => {
    e.preventDefault();
    try {
      const data = await appel("/seuils", { method: "PUT", body: JSON.stringify(form) });
      setMessage(data.message);
      setSeuils(await appel("/seuils"));
    } catch (err) {
      setMessage(err.message);
    }
  };

  return (
    <div>
      <h2>Seuils d'absences</h2>

      <form onSubmit={enregistrer}>
        <select name="groupeId" value={form.groupeId} onChange={changer} style={champ} required>
          <option value="">Choisir un groupe</option>
          {groupes.map((g) => (
            <option key={g._id} value={g._id}>{g.code} - {g.nom}</option>
          ))}
        </select>

        <select name="moduleId" value={form.moduleId} onChange={changer} style={champ} required>
          <option value="">Choisir un module</option>
          {modules.map((m) => (
            <option key={m._id} value={m._id}>{m.code} - {m.nom}</option>
          ))}
        </select>

        <input
          type="number"
          name="nombreAbsencesMax"
          min="1"
          value={form.nombreAbsencesMax}
          onChange={changer}
          style={champ}
          required
        />

        <button type="submit" style={champ}>Enregistrer</button>
      </form>

      {message && <p>{message}</p>}

      <table style={{ width: "100%", borderCollapse: "collapse" }}>
        <thead>
          <tr>
            <th style={cellule}>Groupe</th>
            <th style={cellule}>Module</th>
            <th style={cellule}>Absences maximum</th>
          </tr>
        </thead>
        <tbody>
          {seuils.map((s) => (
            <tr key={s._id}>
              <td style={cellule}>{s.groupeId?.nom}</td>
              <td style={cellule}>{s.moduleId?.nom}</td>
              <td style={cellule}>{s.nombreAbsencesMax}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default PersonnelSeuils;