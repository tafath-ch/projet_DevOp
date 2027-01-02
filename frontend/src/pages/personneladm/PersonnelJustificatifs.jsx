import { useEffect, useState } from "react";

const API = "http://localhost:5000/api/personnel/justificatifs";

// Ajoute le token de connexion à chaque requête
async function appel(url, options = {}) {
  const res = await fetch(url, {
    ...options,
    headers: {
      Authorization: `Bearer ${localStorage.getItem("token")}`,
      ...options.headers
    }
  });
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data.message || "Erreur du serveur.");
  }
  return res;
}

const cellule = { border: "1px solid #ddd", padding: "8px", textAlign: "left" };

function PersonnelJustificatifs() {
  const [liste, setListe] = useState([]);
  const [erreur, setErreur] = useState("");

  const charger = () =>
    appel(API)
      .then((res) => res.json())
      .then(setListe)
      .catch((e) => setErreur(e.message));

  useEffect(() => {
    charger();
  }, []);

  const voir = async (id) => {
    setErreur("");
    try {
      const res = await appel(`${API}/${id}/fichier`);
      const lien = document.createElement("a");
      lien.href = URL.createObjectURL(await res.blob());
      lien.target = "_blank";
      lien.click();
    } catch (e) {
      setErreur(e.message);
    }
  };

  const traiter = async (id, decision) => {
    setErreur("");
    let motifRefus = "";
    if (decision === "REFUSE") {
      motifRefus = window.prompt("Motif du refus :");
      if (!motifRefus) return;
    }
    try {
      await appel(`${API}/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ decision, motifRefus })
      });
      charger();
    } catch (e) {
      setErreur(e.message);
    }
  };

  return (
    <div>
      <h2>Justificatifs</h2>
      {erreur && <p style={{ color: "#b91c1c" }}>{erreur}</p>}
      {liste.length === 0 ? (
        <p>Aucun justificatif pour le moment.</p>
      ) : (
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr>
                {["Étudiant", "Date d'absence", "Motif", "Fichier", "Statut", "Action"].map((t) => (
                  <th key={t} style={cellule}>{t}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {liste.map((j) => (
                <tr key={j._id}>
                  <td style={cellule}>
                    {j.etudiantId?.userId?.nom} {j.etudiantId?.userId?.prenom}
                  </td>
                  <td style={cellule}>
                    {j.absenceId?.date && new Date(j.absenceId.date).toLocaleDateString("fr-FR")}
                  </td>
                  <td style={cellule}>{j.motif}</td>
                  <td style={cellule}>
                    <button type="button" onClick={() => voir(j._id)}>Voir</button>
                  </td>
                  <td style={cellule}>
                    {j.statut}
                    {j.motifRefus && ` : ${j.motifRefus}`}
                  </td>
                  <td style={cellule}>
                    {j.statut === "EN_ATTENTE" && (
                      <>
                        <button type="button" onClick={() => traiter(j._id, "ACCEPTE")}>Accepter</button>{" "}
                        <button type="button" onClick={() => traiter(j._id, "REFUSE")}>Refuser</button>
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default PersonnelJustificatifs;