import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getMyAbsences, SEUIL_ABSENCES } from '../../services/studentApi';

export default function StudentDashboard() {
  const [absences, setAbsences] = useState([]);

  useEffect(() => {
    getMyAbsences().then(setAbsences);
  }, []);

  const unjustified = absences.filter((a) => a.status === 'absent' && a.justification?.state !== 'acceptée').length;
  const pending = absences.filter((a) => a.justification?.state === 'en attente').length;
  const remaining = Math.max(SEUIL_ABSENCES - unjustified, 0);

  return (
    <div>
      <h1>Tableau de bord</h1>

      {unjustified >= SEUIL_ABSENCES ? (
        <div className="alert danger">Seuil dépassé : un signalement peut être déclenché.</div>
      ) : unjustified >= SEUIL_ABSENCES - 1 ? (
        <div className="alert warning">Attention : plus qu'une absence avant le seuil ({SEUIL_ABSENCES}).</div>
      ) : (
        <div className="alert info">Votre assiduité est correcte.</div>
      )}

      <div className="cards">
        <div className="card"><div className="muted">Absences totales</div><div className="value">{absences.length}</div></div>
        <div className="card"><div className="muted">Non justifiées</div><div className="value">{unjustified}</div></div>
        <div className="card"><div className="muted">Justificatifs en attente</div><div className="value">{pending}</div></div>
        <div className="card"><div className="muted">Avant le seuil</div><div className="value">{remaining}</div></div>
      </div>

      <Link to="/student/absences" className="btn">Voir mes absences</Link>
    </div>
  );
}
