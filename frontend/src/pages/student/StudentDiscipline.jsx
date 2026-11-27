import { useEffect, useState } from 'react';
import { getMyDiscipline, submitAppeal } from '../../services/studentApi';

export default function StudentDiscipline() {
  const [data, setData] = useState(null);
  const [text, setText] = useState('');
  const [error, setError] = useState('');

  const load = () => getMyDiscipline().then(setData);
  useEffect(() => { load(); }, []);

  async function handleAppeal(e) {
    e.preventDefault();
    if (text.trim().length < 20) {
      setError('Le recours doit contenir au moins 20 caractères.');
      return;
    }
    setError('');
    try {
      await submitAppeal(text.trim());
      setText('');
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  if (!data) return <p>Chargement...</p>;

  return (
    <div>
      <h1>Conseil de discipline</h1>

      {data.dossier ? (
        <p>Statut du dossier : <span className="badge retard">{data.dossier.status}</span></p>
      ) : (
        <p className="muted">Aucun dossier disciplinaire vous concernant.</p>
      )}

      {data.convocation && (
        <div className="card" style={{ marginBottom: 16 }}>
          <h3>Convocation</h3>
          <p>Date : <strong>{data.convocation.date}</strong> à {data.convocation.time}</p>
          <p>Lieu : {data.convocation.room}</p>
          <p>Motif : {data.convocation.reason}</p>
        </div>
      )}

      <div className="card" style={{ marginBottom: 16 }}>
        <h3>Décision</h3>
        {data.decision ? <p>{data.decision.text}</p> : <p className="muted">Aucune décision pour le moment.</p>}
      </div>

      <div className="card">
        <h3>Recours</h3>
        {data.appeal ? (
          <div className="alert success">Recours déposé le {data.appeal.date} ({data.appeal.state}).</div>
        ) : data.decision ? (
          <form className="form" style={{ boxShadow: 'none', padding: 0 }} onSubmit={handleAppeal}>
            <label htmlFor="appeal">Motif du recours</label>
            <textarea id="appeal" rows="4" value={text} onChange={(e) => setText(e.target.value)} />
            {error && <div className="error">{error}</div>}
            <div style={{ marginTop: 14 }}><button className="btn" type="submit">Former un recours</button></div>
          </form>
        ) : (
          <p className="muted">Un recours sera possible une fois la décision rendue.</p>
        )}
      </div>
    </div>
  );
}