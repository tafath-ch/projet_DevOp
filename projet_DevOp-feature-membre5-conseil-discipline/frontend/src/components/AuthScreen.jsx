import React, { useState } from 'react';

const API_URL = `${import.meta.env.VITE_API_URL || 'http://localhost:5000/api'}/auth`;

async function sendRequest(path, body) {
  const response = await fetch(`${API_URL}/${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  });
  const contentType = response.headers.get('content-type') || '';
  if (!contentType.includes('application/json')) {
    throw new Error(`Le serveur API a renvoyé une réponse inattendue (HTTP ${response.status}). Vérifiez que le backend est démarré.`);
  }

  const data = await response.json();

  if (!response.ok) {
    const error = new Error(data.message || 'Une erreur est survenue.');
    error.code = data.code;
    throw error;
  }

  return data;
}

export default function AuthScreen({ onAuthenticated, accessMessage }) {
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({
    nom: '',
    prenom: '',
    email: '',
    telephone: '',
    motDePasse: '',
    confirmation: ''
  });
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const update = (event) => {
    setForm({ ...form, [event.target.name]: event.target.value });
  };

  const changeMode = (nextMode) => {
    setMode(nextMode);
    setMessage('');
    setError('');
  };

  const submit = async (event) => {
    event.preventDefault();
    setMessage('');
    setError('');

    if (mode === 'register' && form.motDePasse !== form.confirmation) {
      setError('Les mots de passe ne correspondent pas.');
      return;
    }

    setLoading(true);
    try {
      if (mode === 'register') {
        const result = await sendRequest('register', {
          nom: form.nom,
          prenom: form.prenom,
          email: form.email,
          telephone: form.telephone,
          typeCompte: 'CONSEIL_RESPONSABLE',
          motDePasse: form.motDePasse
        });
        setForm({ ...form, motDePasse: '', confirmation: '' });
        setMessage(result.message);
        setMode('login');
      } else {
        const data = await sendRequest('login', {
          email: form.email,
          motDePasse: form.motDePasse
        });
        onAuthenticated(data);
      }
    } catch (requestError) {
      if (requestError.code === 'ACCOUNT_PENDING') {
        setMessage(requestError.message);
        setForm((currentForm) => ({ ...currentForm, motDePasse: '' }));
      } else {
        setError(requestError.message);
      }
    } finally {
      setLoading(false);
    }
  };

  const registering = mode === 'register';

  return (
    <main className="auth-page">
      <section className="auth-card">
        <div className="auth-brand-mark">UB</div>
        <p className="auth-eyebrow">UNIVERSITÉ A. MIRA — BÉJAÏA</p>
        <h1>{registering ? 'Créer un compte' : mode === 'forgot' ? 'Mot de passe oublié ?' : 'Bienvenue'}</h1>
        <p className="auth-subtitle">
          {registering
            ? 'Inscrivez-vous pour créer votre compte.'
            : mode === 'forgot'
              ? 'Récupération de votre accès au portail.'
              : 'Connectez-vous à votre espace du conseil de discipline.'}
        </p>

        {(accessMessage || message) && <p className="auth-message" role="status">{accessMessage || message}</p>}
        {error && <p className="auth-error" role="alert">{error}</p>}

        {mode === 'forgot' ? (
          <div className="auth-recovery">
            <label htmlFor="recovery-email">Adresse e-mail</label>
            <input id="recovery-email" type="email" name="email" value={form.email} onChange={update} placeholder="nom@universite.dz" />
            <p>La réinitialisation automatique par e-mail n’est pas configurée. Contactez l’administrateur pour réinitialiser votre mot de passe.</p>
            <button type="button" className="auth-submit" onClick={() => changeMode('login')}>Retour à la connexion</button>
          </div>
        ) : (
          <form className="auth-form" onSubmit={submit}>
            {registering && <>
              <label>Type de compte
                <input value="Membre du conseil / Responsable" readOnly />
              </label>
              <label>Nom<input name="nom" value={form.nom} onChange={update} autoComplete="family-name" required /></label>
              <label>Prénom<input name="prenom" value={form.prenom} onChange={update} autoComplete="given-name" required /></label>
            </>}
            <label>Adresse e-mail
              <input type="email" name="email" value={form.email} onChange={update} autoComplete="email" placeholder="nom@universite.dz" required />
            </label>
            {registering && <label>Téléphone (facultatif)<input type="tel" name="telephone" value={form.telephone} onChange={update} autoComplete="tel" /></label>}
            <label>Mot de passe
              <input type="password" name="motDePasse" value={form.motDePasse} onChange={update} autoComplete={registering ? 'new-password' : 'current-password'} minLength="8" required />
            </label>
            {registering && <label>Confirmer le mot de passe
              <input type="password" name="confirmation" value={form.confirmation} onChange={update} autoComplete="new-password" minLength="8" required />
            </label>}
            {!registering && <button className="auth-link forgot-link" type="button" onClick={() => changeMode('forgot')}>Mot de passe oublié ?</button>}
            <button className="auth-submit" type="submit" disabled={loading}>
              {loading ? 'Veuillez patienter…' : registering ? 'Créer mon compte' : 'Se connecter'}
            </button>
          </form>
        )}

        {mode !== 'forgot' && (
          <p className="auth-switch">
            {registering ? 'Déjà inscrit ?' : 'Vous n’avez pas de compte ?'}{' '}
            <button className="auth-link" type="button" onClick={() => changeMode(registering ? 'login' : 'register')}>
              {registering ? 'Se connecter' : 'Créer un compte'}
            </button>
          </p>
        )}
        {registering && <p className="auth-role-note">Votre demande sera enregistrée dans conseil_respo. Un administrateur vérifiera votre demande, attribuera votre rôle exact et activera le compte.</p>}
        <footer className="auth-footer">Accès réservé aux comptes autorisés</footer>
      </section>
    </main>
  );
}
