import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getMyAbsences } from '../../services/studentApi';

export default function StudentAbsences() {
  const [absences, setAbsences] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getMyAbsences().then((data) => {
      setAbsences(data);
      setLoading(false);
    });
  }, []);

  if (loading) return <p>Chargement...</p>;

  return (
    <div>
      <h1>Mes absences</h1>
      <table className="table">
        <thead>
          <tr><th>Date</th><th>Module</th><th>Enseignant</th><th>Statut</th><th>Justificatif</th><th></th></tr>
        </thead>
        <tbody>
          {absences.map((a) => (
            <tr key={a.id}>
              <td>{a.date}</td>
              <td>{a.module}</td>
              <td>{a.teacher}</td>
              <td><span className={`badge ${a.status}`}>{a.status}</span></td>
              <td>{a.justification ? a.justification.state : '—'}{a.justification?.refusalReason ? ' (' + a.justification.refusalReason + ')' : ''}</td>
              <td>
                {a.status !== 'justifié' && (!a.justification || a.justification.state === 'refusée') && (
                  <Link to={`/student/justify/${a.id}`} className="btn">Justifier</Link>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
