
import "./PersonnelDashboard.css";

function PersonnelDashboard() {
  const statistiques = [
    {
      titre: "Total des absences",
      valeur: "248",
      icone: "📋",
      couleur: "blue",
      description: "Cette année universitaire",
    },
    {
      titre: "Justificatifs en attente",
      valeur: "18",
      icone: "📁",
      couleur: "orange",
      description: "À examiner",
    },
    {
      titre: "Absences non justifiées",
      valeur: "32",
      icone: "⚠️",
      couleur: "red",
      description: "Nécessitent un suivi",
    },
    {
      titre: "Dossiers disciplinaires",
      valeur: "7",
      icone: "📂",
      couleur: "purple",
      description: "Dossiers ouverts",
    },
  ];

  const absences = [
    {
      etudiant: "Amine Benali",
      matricule: "20240015",
      date: "02/12/2026",
      module: "Base de données",
      statut: "Non justifiée",
    },
    {
      etudiant: "Sara Haddad",
      matricule: "20240028",
      date: "03/12/2026",
      module: "Génie logiciel",
      statut: "En attente",
    },
    {
      etudiant: "Yacine Merabet",
      matricule: "20240041",
      date: "04/12/2026",
      module: "Réseaux",
      statut: "Justifiée",
    },
    {
      etudiant: "Lina Kaci",
      matricule: "20240052",
      date: "04/12/2026",
      module: "Programmation",
      statut: "En attente",
    },
  ];

  return (
    <div className="personnel-dashboard">
      <div className="dashboard-welcome">
        <div>
          <h2>Bienvenue dans votre espace 👋</h2>
          <p>Voici un aperçu de la gestion des absences et des dossiers.</p>
        </div>
        <span className="dashboard-date">Année universitaire 2026/2027</span>
      </div>

      <div className="personnel-stats">
        {statistiques.map((stat, index) => (
          <div className="personnel-stat-card" key={index}>
            <div className={`stat-icon ${stat.couleur}`}>
              {stat.icone}
            </div>
            <div>
              <p>{stat.titre}</p>
              <h3>{stat.valeur}</h3>
              <small>{stat.description}</small>
            </div>
          </div>
        ))}
      </div>

      <div className="dashboard-section">
        <div className="section-heading">
          <div>
            <h2>Dernières absences</h2>
            <p>Suivi des absences des étudiants</p>
          </div>
          <button className="dashboard-button">
            Voir toutes les absences
          </button>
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
              {absences.map((absence, index) => (
                <tr key={index}>
                  <td>{absence.etudiant}</td>
                  <td>{absence.matricule}</td>
                  <td>{absence.date}</td>
                  <td>{absence.module}</td>
                  <td>
                    <span
                      className={`status-badge ${
                        absence.statut === "Justifiée"
                          ? "status-success"
                          : absence.statut === "En attente"
                          ? "status-pending"
                          : "status-danger"
                      }`}
                    >
                      {absence.statut}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="dashboard-alert">
        <span>🔔</span>
        <div>
          <strong>Attention : justificatifs en attente</strong>
          <p>18 justificatifs nécessitent une vérification.</p>
        </div>
      </div>
    </div>
  );
}

export default PersonnelDashboard;
