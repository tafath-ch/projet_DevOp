import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { submitJustification } from '../../services/studentApi';

const ALLOWED_TYPES = ['application/pdf', 'image/jpeg', 'image/png'];
const MAX_SIZE = 2 * 1024 * 1024; // 2 Mo

export default function JustifyAbsence() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [reason, setReason] = useState('');
  const [file, setFile] = useState(null);
  const [errors, setErrors] = useState({});
  const [sending, setSending] = useState(false);

  function validate() {
    const e = {};
    if (reason.trim().length < 10) e.reason = 'Le motif doit contenir au moins 10 caractères.';
    if (!file) e.file = 'Le justificatif est obligatoire.';
    else if (!ALLOWED_TYPES.includes(file.type)) e.file = 'Format accepté : PDF, JPG ou PNG.';
    else if (file.size > MAX_SIZE) e.file = 'Fichier trop volumineux (2 Mo maximum).';
    return e;
  }

  async function handleSubmit(ev) {
    ev.preventDefault();
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length > 0) return;
    setSending(true);
    try {
      await submitJustification(id, { reason: reason.trim(), file });
      navigate('/student/absences');
    } catch (err) {
      setErrors({ file: err.message });
      setSending(false);
    }
  }

  return (
    <div>
      <h1>Justifier l'absence n°{id}</h1>
      <form className="form" onSubmit={handleSubmit} noValidate>
        <label htmlFor="reason">Motif</label>
        <textarea id="reason" rows="4" value={reason} onChange={(e) => setReason(e.target.value)} />
        {errors.reason && <div className="error">{errors.reason}</div>}

        <label htmlFor="file">Justificatif (PDF, JPG, PNG - 2 Mo max)</label>
        <input id="file" type="file" accept=".pdf,.jpg,.jpeg,.png" onChange={(e) => setFile(e.target.files[0])} />
        {errors.file && <div className="error">{errors.file}</div>}

        <div style={{ marginTop: 20, display: 'flex', gap: 10 }}>
          <button className="btn" type="submit" disabled={sending}>{sending ? 'Envoi...' : 'Envoyer'}</button>
          <button className="btn secondary" type="button" onClick={() => navigate(-1)}>Annuler</button>
        </div>
      </form>
    </div>
  );
}
