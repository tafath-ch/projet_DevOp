import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getMySummary } from '../../services/studentApi';

const LIBELLE = {
  NORMAL: 'Normal',
  ATTENTION: 'Attention',
  DEPASSE: 'Seuil dépassé',
  NON_DEFINI: 'Seuil non défini',
};

// On réutilise les styles de badge déjà existants
const CLASSE_BADGE = {
  NORMAL: 'justifié',
  ATTENTION: 'retard',
  DEPASSE: 'absent',
  NON_DEFINI: 'présent',
};

export default function StudentDashboard() {
  const [summary, setSummary] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    getMySummary()
      .then(setSummary)
      .catch((err) => setError(err.message));
  }, []);

  if (error) return <div className="alert danger">{error}</div>;
  if (!summary) return <p>Chargement...</p>;

  return (
    <div>
      <h1>Tableau de bord</h1>

      {summary.statutGlobal === 'DEPASSE' ? (
        <div className="alert danger">
          Seuil dépassé dans {summary.modulesDepasses} module(s) : un signalement peut être déclenché.
        </div>
      ) : summary.statutGlobal === 'ATTENTION' ? (
        <div className="alert warning">
          Attention : vous approchez du seuil d'absences dans {summary.modulesEnAttention} module(s).
        </div>
      ) : (
        <div className="alert info">Votre assiduité est correcte.</div>
      )}

      <div className="cards">
        <div className="card"><div className="muted">Absences totales</div><div className="value">{summary.totaux.absences}</div></div>
        <div className="card"><div className="muted">Non justifiées</div><div className="value">{summary.totaux.nonJustifiees}</div></div>
        <div className="card"><div className="muted">Justificatifs en attente</div><div className="value">{summary.justificatifsEnAttente}</div></div>
        <div className="card"><div className="muted">Notifications non lues</div><div className="value">{summary.notificationsNonLues}</div></div>
      </div>

      <h2>Absences par module</h2>
      <table className="table">
        <thead>
          <tr><th>Module</th><th>Non justifiées</th><th>Seuil</th><th>Statut</th></tr>
        </thead>
        <tbody>
          {summary.modules.map((m) => (
            <tr key={m.moduleId}>
              <td>{m.nom}</td>
              <td>{m.absencesNonJustifiees}</td>
              <td>{m.seuil ?? '—'}</td>
              <td><span className={`badge ${CLASSE_BADGE[m.statut]}`}>{LIBELLE[m.statut]}</span></td>
            </tr>
          ))}
        </tbody>
      </table>

      <div style={{ marginTop: 20, display: 'flex', gap: 10 }}>
        <Link to="/student/absences" className="btn">Voir mes absences</Link>
        <Link to="/student/notifications" className="btn secondary">Notifications</Link>
      </div>
    </div>
  );
}