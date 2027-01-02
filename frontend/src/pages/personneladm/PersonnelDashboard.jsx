import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import "./PersonnelDashboard.css";

const API = "http://localhost:5000/api/personnel";

async function lire(chemin) {
  const res = await fetch(API + chemin, {
    headers: { Authorization: `Bearer ${localStorage.getItem("token")}` }
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || "Erreur du serveur.");
  return data;
}

function PersonnelDashboard() {
  const [stats, setStats] = useState({});
  const [absences, setAbsences] = useState([]);
  const [erreur, setErreur] = useState("");

  useEffect(() => {
    Promise.all([lire("/dashboard"), lire("/absences")])
      .then(([s, a]) => {
        setStats(s);
        setAbsences(a.slice(0, 5));
      })
      .catch((e) => setErreur(e.message));
  }, []);

  const cartes = [
    { titre: "Étudiants", valeur: stats.etudiants, icone: "🎓", couleur: "blue" },
    { titre: "Absences non justifiées", valeur: stats.absences, icone: "📋", couleur: "red" },
    { titre: "Justificatifs en attente", valeur: stats.enAttente, icone: "📁", couleur: "orange" },
    { titre: "Étudiants en alerte", valeur: stats.alertes, icone: "⚠️", couleur: "purple" }
  ];

  return (
    <div className="personnel-dashboard">
      <div className="dashboard-welcome">
        <div>
          <h2>Bienvenue dans votre espace 👋</h2>
          <p>Voici un aperçu de la gestion des absences.</p>
        </div>
        <span className="dashboard-date">Année universitaire 2026/2027</span>
      </div>

      {erreur && <p style={{ color: "#b91c1c" }}>{erreur}</p>}

      <div className="personnel-stats">
        {cartes.map((c) => (
          <div className="personnel-stat-card" key={c.titre}>
            <div className={`stat-icon ${c.couleur}`}>{c.icone}</div>
            <div>
              <p>{c.titre}</p>
              <h3>{c.valeur ?? "..."}</h3>
            </div>
          </div>
        ))}
      </div>

      <div className="dashboard-section">
        <div className="section-heading">
          <div>
            <h2>Dernières absences</h2>
            <p>Les 5 plus récentes</p>
          </div>
          <Link className="dashboard-button" to="/personneladm/absences">
            Voir toutes les absences
          </Link>
        </div>

        <div className="dashboard-table-container">
          <table className="dashboard-table">
            <thead>
              <tr>
                <th>Étudiant</th>
                <th>Matricule</th>
                <th>Date</th>
                <th>Module</th>
                <th>Statut</th>
              </tr>
            </thead>
            <tbody>
              {absences.map((a) => (
                <tr key={a._id}>
                  <td>{a.etudiantId?.userId?.nom} {a.etudiantId?.userId?.prenom}</td>
                  <td>{a.etudiantId?.matricule}</td>
                  <td>{new Date(a.date).toLocaleDateString("fr-FR")}</td>
                  <td>{a.seanceId?.moduleId?.nom}</td>
                  <td>
                    <span
                      className={`status-badge ${
                        a.statut === "JUSTIFIE"
                          ? "status-success"
                          : a.statut === "RETARD"
                          ? "status-pending"
                          : "status-danger"
                      }`}
                    >
                      {a.statut}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default PersonnelDashboard;