import { useEffect, useMemo, useState } from 'react';
import './portal.css';

const API_URL = import.meta.env.VITE_API_URL || '';
const councilRoles = ['ADMIN', 'MEMBRE_CONSEIL', 'RESPONSABLE_DEPARTEMENT'];
const departmentRoles = ['ADMIN', 'RESPONSABLE_DEPARTEMENT', 'MEMBRE_CONSEIL'];

const councilPages = [
  { key: 'dashboard', title: 'Tableau de bord', icon: '▦', kind: 'dashboard' },
  { key: 'signalements', title: 'signalements', icon: '⚑', collection: 'signalements', fields: [
    { name: 'etudiantId', label: 'Étudiant', reference: 'etudiants', required: true },
    { name: 'signalePar', label: 'Signalé par', reference: 'utilisateurs', required: true },
    { name: 'motif', label: 'Motif', required: true },
    { name: 'description', label: 'Description', type: 'textarea', required: true },
    { name: 'dateSignalement', label: 'Date du signalement', type: 'date', required: true },
    { name: 'niveauGravite', label: 'Gravité', type: 'select', options: ['FAIBLE', 'MOYEN', 'ELEVE', 'CRITIQUE'], required: true },
    { name: 'dossierId', label: 'Dossier associé', reference: 'dossiers_disciplinaires' }
  ], columns: ['etudiantId', 'motif', 'dateSignalement', 'niveauGravite', 'dossierId'] },
  { key: 'dossiers_disciplinaires', title: 'dossiers_disciplinaires', icon: '▤', collection: 'dossiers_disciplinaires', fields: [
    { name: 'etudiantId', label: 'Étudiant', reference: 'etudiants', required: true },
    { name: 'referenceDossier', label: 'Référence du dossier', required: true },
    { name: 'signalementIds', label: 'Signalements liés', reference: 'signalements', multiple: true, required: true },
    { name: 'statut', label: 'Statut', type: 'select', options: ['SIGNALE', 'EN_COURS_INVESTIGATION', 'CONVOQUE', 'JUGE', 'CLOTURE'], required: true },
    { name: 'responsableId', label: 'Responsable', reference: 'utilisateurs', required: true },
    { name: 'observations', label: 'Observations', type: 'textarea' }
  ], columns: ['referenceDossier', 'etudiantId', 'statut', 'dateCreation', 'responsableId'] },
  { key: 'pieces_jointes', title: 'pieces_jointes', icon: '▧', collection: 'pieces_jointes', fields: [
    { name: 'dossierId', label: 'Dossier', reference: 'dossiers_disciplinaires', required: true },
    { name: 'nomFichier', label: 'Nom du fichier', required: true },
    { name: 'cheminFichier', label: 'Lien ou chemin du fichier', required: true },
    { name: 'typeFichier', label: 'Type de fichier', required: true },
    { name: 'tailleFichier', label: 'Taille (octets)', type: 'number' },
    { name: 'ajoutePar', label: 'Ajouté par', reference: 'utilisateurs', required: true }
  ], columns: ['nomFichier', 'dossierId', 'typeFichier', 'dateAjout', 'ajoutePar'] },
  { key: 'convocations', title: 'convocations', icon: '▣', collection: 'convocations', fields: [
    { name: 'dossierId', label: 'Dossier', reference: 'dossiers_disciplinaires', required: true },
    { name: 'destinataireId', label: 'Destinataire', reference: 'utilisateurs', required: true },
    { name: 'typeDestinataire', label: 'Type de destinataire', required: true },
    { name: 'dateConvocation', label: 'Date de convocation', type: 'date', required: true },
    { name: 'lieu', label: 'Lieu', required: true },
    { name: 'statut', label: 'Statut', required: true }
  ], columns: ['dossierId', 'destinataireId', 'dateConvocation', 'lieu', 'statut'] },
  { key: 'seances_conseil', title: 'seances_conseil', icon: '◷', collection: 'seances_conseil', fields: [
    { name: 'date', label: 'Date de la séance', type: 'date', required: true },
    { name: 'heureDebut', label: 'Heure de début', type: 'time', required: true },
    { name: 'heureFin', label: 'Heure de fin', type: 'time', required: true },
    { name: 'salle', label: 'Salle', required: true },
    { name: 'ordreDuJour', label: 'Ordre du jour', type: 'textarea', required: true },
    { name: 'dossierIds', label: 'Dossiers à examiner', reference: 'dossiers_disciplinaires', multiple: true, required: true },
    { name: 'presidentId', label: 'Président de séance', reference: 'utilisateurs', required: true },
    { name: 'statut', label: 'Statut', required: true }
  ], columns: ['date', 'heureDebut', 'salle', 'ordreDuJour', 'statut'] },
  { key: 'participations_conseil', title: 'participations_conseil', icon: '♙', collection: 'participations_conseil', fields: [
    { name: 'seanceConseilId', label: 'Séance', reference: 'seances_conseil', required: true },
    { name: 'membreId', label: 'Membre', reference: 'utilisateurs', required: true },
    { name: 'roleDansConseil', label: 'Rôle dans le conseil', required: true },
    { name: 'presence', label: 'Présence confirmée', type: 'checkbox', required: true },
    { name: 'dateConfirmation', label: 'Date de confirmation', type: 'date' }
  ], columns: ['seanceConseilId', 'membreId', 'roleDansConseil', 'presence', 'dateConfirmation'] },
  { key: 'votes', title: 'votes', icon: '☑', collection: 'votes', fields: [
    { name: 'dossierId', label: 'Dossier', reference: 'dossiers_disciplinaires', required: true },
    { name: 'seanceConseilId', label: 'Séance du conseil', reference: 'seances_conseil', required: true },
    { name: 'membreId', label: 'Membre votant', reference: 'utilisateurs', required: true },
    { name: 'choix', label: 'Vote', type: 'select', options: ['POUR', 'CONTRE', 'ABSTENTION'], required: true },
    { name: 'commentaire', label: 'Commentaire', type: 'textarea' },
    { name: 'dateVote', label: 'Date du vote', type: 'date', required: true }
  ], columns: ['dossierId', 'seanceConseilId', 'membreId', 'choix', 'dateVote'] },
  { key: 'decisions', title: 'decisions', icon: '⚖', collection: 'decisions', fields: [
    { name: 'dossierId', label: 'Dossier', reference: 'dossiers_disciplinaires', required: true },
    { name: 'seanceConseilId', label: 'Séance du conseil', reference: 'seances_conseil', required: true },
    { name: 'type', label: 'Type de décision', required: true },
    { name: 'description', label: 'Décision motivée', type: 'textarea', required: true },
    { name: 'dateDecision', label: 'Date de décision', type: 'date', required: true },
    { name: 'valideePar', label: 'Validée par', reference: 'utilisateurs', required: true },
    { name: 'statut', label: 'Statut', required: true }
  ], columns: ['dossierId', 'type', 'description', 'dateDecision', 'statut'] },
  { key: 'sanctions', title: 'sanctions', icon: '⚑', collection: 'sanctions', fields: [
    { name: 'decisionId', label: 'Décision liée', reference: 'decisions', required: true },
    { name: 'type', label: 'Type de sanction', required: true },
    { name: 'description', label: 'Description', type: 'textarea', required: true },
    { name: 'duree', label: 'Durée', required: true },
    { name: 'dateDebut', label: 'Date de début', type: 'date' },
    { name: 'dateFin', label: 'Date de fin', type: 'date' },
    { name: 'statut', label: 'Statut', required: true }
  ], columns: ['decisionId', 'type', 'description', 'duree', 'statut'] },
  { key: 'recours', title: 'recours', icon: '↶', collection: 'recours', fields: [
    { name: 'decisionId', label: 'Décision contestée', reference: 'decisions', required: true },
    { name: 'etudiantId', label: 'Étudiant', reference: 'etudiants', required: true },
    { name: 'motif', label: 'Motif du recours', type: 'textarea', required: true },
    { name: 'dateDepot', label: 'Date de dépôt', type: 'date', required: true },
    { name: 'statut', label: 'Statut', required: true },
    { name: 'reponse', label: 'Réponse', type: 'textarea' }
  ], columns: ['decisionId', 'etudiantId', 'motif', 'dateDepot', 'statut'] },
  { key: 'archives', title: 'archives', icon: '▧', collection: 'archives', fields: [
    { name: 'dossierId', label: 'Dossier', reference: 'dossiers_disciplinaires', required: true },
    { name: 'dateArchivage', label: 'Date d’archivage', type: 'date', required: true },
    { name: 'archivePar', label: 'Archivé par', reference: 'utilisateurs', required: true },
    { name: 'emplacement', label: 'Emplacement d’archive', required: true },
    { name: 'motifArchivage', label: 'Motif', type: 'textarea' }
  ], columns: ['dossierId', 'dateArchivage', 'archivePar', 'emplacement', 'motifArchivage'] },
  { key: 'historiques_dossiers', title: 'historiques_dossiers', icon: '◷', collection: 'historiques_dossiers', readOnly: true, fields: [
    { name: 'dossierId', label: 'Dossier', reference: 'dossiers_disciplinaires', required: true },
    { name: 'utilisateurId', label: 'Utilisateur', reference: 'utilisateurs', required: true },
    { name: 'action', label: 'Action effectuée', required: true },
    { name: 'ancienneValeur', label: 'Ancienne valeur', type: 'textarea' },
    { name: 'nouvelleValeur', label: 'Nouvelle valeur', type: 'textarea' },
    { name: 'dateAction', label: 'Date de l’action', type: 'date', required: true }
  ], columns: ['dossierId', 'utilisateurId', 'action', 'ancienneValeur', 'nouvelleValeur', 'dateAction'] }
];

const departmentPages = [
  { key: 'departement', title: 'Vue générale du département', icon: '▥', kind: 'department' },
  { key: 'justificatif_seuil', title: 'Justificatifs & seuils', icon: '▤', kind: 'justificatif_seuil' },
  { key: 'annuaire', title: 'Annuaire du département', icon: '♙', kind: 'directory' },
  { key: 'statistiques', title: 'Statistiques globales', icon: '▥', kind: 'statistics' }
];

const auxiliaryResources = {
  justificatifs: {
    title: 'Justificatifs d’absence',
    fields: [
      { name: 'absenceId', label: 'Absence', reference: 'absences', required: true },
      { name: 'etudiantId', label: 'Étudiant', reference: 'etudiants', required: true },
      { name: 'fichier', label: 'Lien ou chemin du justificatif', required: true },
      { name: 'nomFichier', label: 'Nom du fichier', required: true },
      { name: 'typeFichier', label: 'Type de fichier', required: true },
      { name: 'statut', label: 'Statut', type: 'select', options: ['EN_ATTENTE', 'ACCEPTE', 'REFUSE'], required: true },
      { name: 'motifRefus', label: 'Motif de refus', type: 'textarea' },
      { name: 'traitePar', label: 'Traité par', reference: 'utilisateurs' },
      { name: 'dateTraitement', label: 'Date de traitement', type: 'date' }
    ],
    columns: ['nomFichier', 'etudiantId', 'dateDepot', 'statut', 'motifRefus']
  },
  seuils: {
    title: 'Seuils d’absence',
    fields: [
      { name: 'groupeId', label: 'Groupe', reference: 'groupes', required: true },
      { name: 'moduleId', label: 'Module', reference: 'modules', required: true },
      { name: 'nombreAbsencesMax', label: 'Nombre d’absences maximum', type: 'number', required: true },
      { name: 'periode', label: 'Période', required: true },
      { name: 'actif', label: 'Seuil actif', type: 'checkbox', required: true }
    ],
    columns: ['groupeId', 'moduleId', 'nombreAbsencesMax', 'periode', 'actif', 'dateModification']
  }
};

const allPages = [...councilPages, ...departmentPages];
const formatValue = (value) => {
  if (value === null || value === undefined || value === '') return '—';
  if (typeof value === 'boolean') return value ? 'Oui' : 'Non';
  if (Array.isArray(value)) return value.map(formatValue).join(', ');
  if (typeof value === 'object') return value.label || value.nom || value.referenceDossier || value._id || JSON.stringify(value);
  return String(value);
};
const displayDate = (value) => {
  if (!value) return '—';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? formatValue(value) : new Intl.DateTimeFormat('fr-FR').format(date);
};
const initials = (user) => `${user?.prenom?.[0] || ''}${user?.nom?.[0] || ''}`.toUpperCase() || 'U';

function storedSession() {
  try {
    return {
      token: localStorage.getItem('token') || '',
      user: JSON.parse(localStorage.getItem('utilisateur') || 'null')
    };
  } catch {
    return { token: '', user: null };
  }
}

async function request(path, token, options = {}) {
  const response = await fetch(`${API_URL}/api${path}`, {
    ...options,
    headers: {
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers
    }
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(payload.message || `Erreur serveur (${response.status}).`);
  return payload;
}

export default function Portal() {
  const [session, setSession] = useState(storedSession);
  const [pageKey, setPageKey] = useState('');
  const [records, setRecords] = useState([]);
  const [summary, setSummary] = useState({});
  const [directory, setDirectory] = useState([]);
  const [query, setQuery] = useState('');
  const [tab, setTab] = useState('justificatifs');
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState({});
  const [options, setOptions] = useState({});
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [mobileOpen, setMobileOpen] = useState(false);
  const pages = useMemo(() => {
    const roles = session.user?.roles || [];
    return allPages.filter((page) => page.kind === 'dashboard'
      ? roles.some((role) => councilRoles.includes(role))
      : page.kind === 'department' || page.kind === 'justificatif_seuil' ||
        page.kind === 'directory' || page.kind === 'statistics'
        ? roles.some((role) => departmentRoles.includes(role))
        : roles.some((role) => councilRoles.includes(role)));
  }, [session.user]);
  const activePage = pages.find((item) => item.key === pageKey) || pages[0];
  const isManager = (session.user?.roles || []).some((role) => departmentRoles.includes(role));
  const activeResource = activePage?.kind === 'justificatif_seuil'
    ? auxiliaryResources[tab]
    : activePage?.collection
      ? activePage
      : null;
  const collection = activePage?.kind === 'justificatif_seuil' ? tab : activePage?.collection;

  useEffect(() => {
    if (!activePage) return;
    setPageKey(activePage.key);
  }, [activePage?.key]);

  useEffect(() => {
    if (!session.token || !activePage) return;
    let cancelled = false;
    setError('');
    setLoading(true);
    setRecords([]);
    setDirectory([]);

    const load = async () => {
      try {
        if (activePage.kind === 'dashboard' || activePage.kind === 'department' || activePage.kind === 'statistics') {
          const result = await request('/portal/summary', session.token);
          if (!cancelled) setSummary(result.data || {});
          if (activePage.kind === 'dashboard') {
            const list = await request('/portal/dossiers_disciplinaires', session.token);
            if (!cancelled) setRecords(list.data || []);
          }
          return;
        }
        if (activePage.kind === 'directory') {
          const result = await request('/portal/directory', session.token);
          if (!cancelled) setDirectory(result.data || []);
          return;
        }
        const result = await request(`/portal/${collection}`, session.token);
        if (!cancelled) setRecords(result.data || []);
      } catch (loadError) {
        if (!cancelled) setError(loadError.message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    load();
    return () => { cancelled = true; };
  }, [session.token, activePage?.key, collection]);

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('utilisateur');
    setSession({ token: '', user: null });
    setRecords([]);
    setError('');
    setNotice('');
  };

  const navigate = (key) => {
    setPageKey(key);
    setQuery('');
    setError('');
    setNotice('');
    setMobileOpen(false);
  };

  const loadOptions = async (fields) => {
    const refs = [...new Set(fields.filter((field) => field.reference).map((field) => field.reference))];
    const loaded = await Promise.all(refs.map(async (reference) => {
      const result = await request(`/portal/options/${reference}`, session.token);
      return [reference, result.data || []];
    }));
    setOptions((previous) => ({ ...previous, ...Object.fromEntries(loaded) }));
  };

  const openForm = async (record = null) => {
    if (!activeResource || activeResource.readOnly) return;
    setError('');
    const initial = {};
    for (const field of activeResource.fields) {
      const value = record?.[field.name];
      initial[field.name] = field.multiple
        ? (Array.isArray(value) ? value.map(String) : [])
        : field.reference
          ? (value?._id || value ? String(value?._id || value) : '')
          : field.type === 'checkbox'
            ? Boolean(value)
            : field.type === 'date' && value
              ? new Date(value).toISOString().slice(0, 10)
              : value ?? '';
    }
    setForm(initial);
    setModal(record ? { id: String(record._id) } : { id: '' });
    try {
      await loadOptions(activeResource.fields);
    } catch (loadError) {
      setError(loadError.message);
    }
  };

  const saveRecord = async (event) => {
    event.preventDefault();
    if (!activeResource || !collection) return;
    setSaving(true);
    setError('');
    const payload = {};
    for (const field of activeResource.fields) {
      const value = form[field.name];
      if (field.type === 'checkbox') payload[field.name] = Boolean(value);
      else if (field.multiple) payload[field.name] = value || [];
      else if (value !== '' && value !== undefined) {
        payload[field.name] = field.type === 'number' ? Number(value) : value;
      }
    }
    try {
      const result = await request(
        `/portal/${collection}${modal.id ? `/${modal.id}` : ''}`,
        session.token,
        { method: modal.id ? 'PATCH' : 'POST', body: JSON.stringify(payload) }
      );
      setRecords((previous) => modal.id
        ? previous.map((record) => String(record._id) === modal.id ? result.data : record)
        : [result.data, ...previous]);
      setModal(null);
      setNotice(modal.id ? 'Les modifications ont été enregistrées.' : 'L’enregistrement a été créé.');
    } catch (saveError) {
      setError(saveError.message);
    } finally {
      setSaving(false);
    }
  };

  const filteredRecords = useMemo(() => {
    const normalized = query.trim().toLocaleLowerCase('fr');
    if (!normalized) return records;
    return records.filter((record) => JSON.stringify(record).toLocaleLowerCase('fr').includes(normalized));
  }, [records, query]);

  if (!session.token || !session.user) {
    return <Login onLogin={(nextSession) => {
      localStorage.setItem('token', nextSession.token);
      localStorage.setItem('utilisateur', JSON.stringify(nextSession.user));
      setSession(nextSession);
      setPageKey('');
    }} />;
  }

  if (!activePage) {
    return (
      <div className="access-denied">
        <div className="login-card">
          <div className="brand-mark">UB</div>
          <h1>Aucun espace disponible</h1>
          <p>Votre compte n’a pas encore de rôle pour accéder au conseil de discipline ou à l’espace responsable administratif.</p>
          <button className="btn primary" onClick={logout}>Se déconnecter</button>
        </div>
      </div>
    );
  }

  const count = (name) => summary[name] ?? '—';
  const dashboardStats = activePage.kind === 'dashboard'
    ? [
      ['Dossiers disciplinaires', count('dossiers_disciplinaires'), 'Dossiers enregistrés'],
      ['Signalements', count('signalements'), 'Signalements transmis'],
      ['Séances du conseil', count('seances_conseil'), 'Séances planifiées'],
      ['Recours', count('recours'), 'Recours déposés']
    ]
    : [
      ['Étudiants', count('etudiants'), 'Inscrits dans la base'],
      ['Enseignants', count('enseignants'), 'Personnel enseignant'],
      ['Groupes', count('groupes'), 'Groupes pédagogiques'],
      ['Absences', count('absences'), 'Absences enregistrées']
    ];

  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileOpen ? 'open' : ''}`}>
        <div className="brand">
          <div className="brand-mark">UB</div>
          <div><b>Université A. Mira</b><small>PORTAIL DE GESTION</small></div>
        </div>
        <div className="side-scroll">
          {session.user.roles?.some((role) => councilRoles.includes(role)) && (
            <NavGroup title="ESPACE CONSEIL DE DISCIPLINE" items={councilPages} active={activePage.key} onNavigate={navigate} />
          )}
          {session.user.roles?.some((role) => departmentRoles.includes(role)) && (
            <NavGroup title="ESPACE RESPONSABLE" items={departmentPages} active={activePage.key} onNavigate={navigate} />
          )}
        </div>
        <div className="side-user">
          <div className="avatar">{initials(session.user)}</div>
          <div><b>{session.user.prenom} {session.user.nom}</b><small>{session.user.roles?.join(' · ')}</small></div>
        </div>
        <div className="side-footer">Université de Béjaïa · Année 2026–2027</div>
      </aside>

      <main className="main">
        <header className="topbar">
          <button className="hamburger" aria-label="Ouvrir le menu" onClick={() => setMobileOpen(!mobileOpen)}>☰</button>
          <div className="crumb">Université A. Mira <span>›</span> <b>{activePage.title}</b></div>
          <div className="top-actions">
            <span className="year-pill">Année universitaire 2026–2027</span>
            <div className="top-profile"><div className="avatar small">{initials(session.user)}</div><b>{session.user.prenom} {session.user.nom}</b></div>
            <button className="btn logout-btn" onClick={logout}>Déconnexion</button>
          </div>
        </header>

        <section className="content">
          <div className="page-heading">
            <div>
              <div className="eyebrow">PORTAIL ACADÉMIQUE · UNIVERSITÉ DE BÉJAÏA</div>
              <h1>{activePage.title}</h1>
              <p>{pageDescription(activePage)}</p>
            </div>
            {activeResource && !activeResource.readOnly && (
              <button className="btn primary" onClick={() => openForm()}>＋ Ajouter</button>
            )}
          </div>

          {notice && <div className="notice success" role="status">{notice}<button onClick={() => setNotice('')}>×</button></div>}
          {error && <div className="notice error" role="alert">{error}<button onClick={() => setError('')}>×</button></div>}

          {(activePage.kind === 'dashboard' || activePage.kind === 'department') && (
            <>
              <div className="stats-grid">
                {dashboardStats.map(([label, value, caption]) => (
                  <div className="stat-card" key={label} aria-label={`${label} : ${value}`}>
                    <div className="stat-top"><span>{label}</span><span className="stat-symbol">▦</span></div>
                    <strong>{value}</strong><small>{caption}</small>
                  </div>
                ))}
              </div>
              {activePage.kind === 'dashboard' ? (
                <section className="panel">
                  <PanelHeading title="Dossiers récemment enregistrés" caption="Suivi des dossiers transmis au conseil" />
                  <RecordTable
                    records={records.slice(0, 8)}
                    columns={councilPages.find((page) => page.key === 'dossiers_disciplinaires').columns}
                    fields={councilPages.find((page) => page.key === 'dossiers_disciplinaires').fields}
                    options={options}
                    onEdit={(record) => {
                      navigate('dossiers_disciplinaires');
                      window.setTimeout(() => openForm(record), 0);
                    }}
                    readOnly
                  />
                </section>
              ) : (
                <DepartmentOverview summary={summary} onNavigate={navigate} />
              )}
            </>
          )}

          {activePage.kind === 'statistics' && <Statistics summary={summary} isManager={isManager} />}

          {activePage.kind === 'directory' && (
            <section className="panel">
              <PanelHeading title="Annuaire des personnels du département" caption={`${directory.length} personne(s) dans l’annuaire`} />
              <div className="filters"><input aria-label="Rechercher dans l’annuaire" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Rechercher un nom, un e-mail ou un rôle…" /></div>
              {loading ? <Loading /> : (
                <div className="directory-grid">
                  {directory.filter((person) => JSON.stringify(person).toLocaleLowerCase('fr').includes(query.toLocaleLowerCase('fr'))).map((person) => (
                    <article className="directory-card" key={person._id}>
                      <div className="avatar">{initials(person)}</div>
                      <div><b>{person.prenom} {person.nom}</b><small>{person.roles.join(' · ')}</small><a href={`mailto:${person.email}`}>{person.email}</a>{person.telephone && <small>{person.telephone}</small>}</div>
                      <span className={`status ${person.actif ? 'green' : 'gray'}`}>{person.actif ? 'Actif' : 'Inactif'}</span>
                    </article>
                  ))}
                  {!loading && directory.length === 0 && <Empty text="Aucun personnel n’est encore enregistré dans l’annuaire." />}
                </div>
              )}
            </section>
          )}

          {activePage.kind === 'justificatif_seuil' && (
            <section className="panel">
              <div className="tab-list" role="tablist">
                <button className={tab === 'justificatifs' ? 'selected' : ''} onClick={() => { setTab('justificatifs'); setQuery(''); }}>Justificatifs d’absence</button>
                <button className={tab === 'seuils' ? 'selected' : ''} onClick={() => { setTab('seuils'); setQuery(''); }}>Seuils d’absence</button>
              </div>
              <PanelHeading title={activeResource.title} caption={`${filteredRecords.length} enregistrement(s)`} />
              <ResourceList
                resource={activeResource}
                records={filteredRecords}
                loading={loading}
                query={query}
                setQuery={setQuery}
                options={options}
                onCreate={() => openForm()}
                onEdit={openForm}
              />
            </section>
          )}

          {activeResource && activePage.kind !== 'justificatif_seuil' && (
            <section className="panel">
              <PanelHeading title={activePage.title} caption={`${filteredRecords.length} enregistrement(s)`} />
              <ResourceList
                resource={activeResource}
                records={filteredRecords}
                loading={loading}
                query={query}
                setQuery={setQuery}
                options={options}
                onCreate={() => openForm()}
                onEdit={openForm}
              />
            </section>
          )}

          {loading && !['dashboard', 'department', 'statistics', 'directory'].includes(activePage.kind) && <Loading />}
          <div className="bottom-note">Les informations affichées proviennent de la base de données de l’établissement. L’accès et les modifications sont contrôlés selon votre rôle.</div>
        </section>
      </main>

      {mobileOpen && <button className="sidebar-backdrop" aria-label="Fermer le menu" onClick={() => setMobileOpen(false)} />}
      {modal && activeResource && (
        <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setModal(null); }}>
          <div className="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title">
            <div className="modal-head"><div><h2 id="modal-title">{modal.id ? 'Modifier' : 'Ajouter'} · {activeResource.title}</h2><p>Les changements sont enregistrés dans la base de données.</p></div><button aria-label="Fermer" onClick={() => setModal(null)}>×</button></div>
            <form className="form-grid" onSubmit={saveRecord}>
              {activeResource.fields.map((field) => (
                <FormField
                  key={field.name}
                  field={field}
                  value={form[field.name]}
                  options={options[field.reference] || []}
                  onChange={(value) => setForm((previous) => ({ ...previous, [field.name]: value }))}
                />
              ))}
              <div className="form-actions">
                <button className="btn secondary" type="button" onClick={() => setModal(null)}>Annuler</button>
                <button className="btn primary" disabled={saving}>{saving ? 'Enregistrement…' : 'Enregistrer'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function NavGroup({ title, items, active, onNavigate }) {
  return <div className="nav-group">
    <div className="nav-label">{title}</div>
    {items.map((item) => <button key={item.key} type="button" title={item.title} aria-current={active === item.key ? "page" : undefined} className={`nav-link ${active === item.key ? 'active' : ''}`} onClick={() => onNavigate(item.key)}><span className="nav-icon" aria-hidden="true">{item.icon}</span>{item.title}</button>)}
  </div>;
}

function PanelHeading({ title, caption }) {
  return <div className="panel-head"><div><h2>{title}</h2><p>{caption}</p></div></div>;
}

function ResourceList({ resource, records, loading, query, setQuery, options, onCreate, onEdit }) {
  return <>
    <div className="filters"><input type="search" aria-label={`Rechercher dans ${resource.title}`} value={query} onChange={(event) => setQuery(event.target.value)} placeholder={`Rechercher dans ${resource.title.toLocaleLowerCase('fr')}…`} /><span className="filters-count" aria-live="polite">{records.length} résultat(s)</span></div>
    {loading ? <Loading /> : (
      <RecordTable records={records} columns={resource.columns} fields={resource.fields} options={options} onEdit={onEdit} onCreate={onCreate} readOnly={resource.readOnly} />
    )}
  </>;
}

function RecordTable({ records, columns, fields, options, onEdit, onCreate, readOnly = false }) {
  const labels = Object.fromEntries((fields || []).map((field) => [field.name, field.label]));
  const references = Object.fromEntries((fields || []).filter((field) => field.reference).map((field) => [
    field.name,
    Object.fromEntries((options[field.reference] || []).map((option) => [option.value, option.label]))
  ]));
  if (!records.length) return <Empty text="Aucune donnée enregistrée pour le moment." action={onCreate && !readOnly ? onCreate : null} />;
  return <div className="table-wrap"><table><thead><tr>{columns.map((column) => <th key={column}>{labels[column] || column.replaceAll('_', ' ')}</th>)}{!readOnly && <th>Action</th>}</tr></thead>
    <tbody>{records.map((record) => <tr key={record._id}>
      {columns.map((column) => <td key={column}>{renderCell(record[column], references[column])}</td>)}
      {!readOnly && <td><button className="btn tiny" onClick={() => onEdit(record)}>Modifier</button></td>}
    </tr>)}</tbody>
  </table></div>;
}

function renderCell(value, referenceLabels = {}) {
  if (Array.isArray(value)) return value.map((item) => referenceLabels[String(item)] || formatValue(item)).join(', ') || '—';
  return referenceLabels[String(value)] || (typeof value === 'string' && /^\d{4}-\d\d-\d\d/.test(value) ? displayDate(value) : formatValue(value));
}

function FormField({ field, value, options, onChange }) {
  const fieldId = `field-${field.name}`;
  if (field.type === 'checkbox') return <label className="field checkbox-field"><input id={fieldId} type="checkbox" checked={Boolean(value)} onChange={(event) => onChange(event.target.checked)} /><span>{field.label}</span></label>;
  if (field.reference) return (
    <label className="field" htmlFor={fieldId}><span>{field.label}{field.required && ' *'}</span>
      <select id={fieldId} required={field.required} multiple={field.multiple} value={value || (field.multiple ? [] : '')} onChange={(event) => onChange(field.multiple ? [...event.target.selectedOptions].map((option) => option.value) : event.target.value)}>
        {!field.multiple && <option value="">Sélectionner…</option>}
        {options.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
      </select>
      {field.multiple && <small>Maintenez Ctrl (ou Cmd) pour sélectionner plusieurs éléments.</small>}
    </label>
  );
  const common = { id: fieldId, required: field.required, value: value ?? '', onChange: (event) => onChange(event.target.value) };
  return <label className={`field ${field.type === 'textarea' ? 'wide' : ''}`} htmlFor={fieldId}>
    <span>{field.label}{field.required && ' *'}</span>
    {field.type === 'select'
      ? <select {...common}><option value="">Sélectionner…</option>{field.options.map((option) => <option key={option} value={option}>{option}</option>)}</select>
      : field.type === 'textarea'
        ? <textarea {...common} rows="3" />
        : <input {...common} type={field.type || 'text'} min={field.type === 'number' ? 0 : undefined} />}
  </label>;
}

function DepartmentOverview({ summary, onNavigate }) {
  const disciplineTotal = ['signalements', 'dossiers_disciplinaires', 'decisions', 'recours']
    .reduce((total, key) => total + (Number(summary[key]) || 0), 0);
  const modules = [
    ['Personnel enseignant', summary.enseignants],
    ['Personnel administratif', summary.personnels_administration],
    ['Étudiants inscrits', summary.etudiants],
    ['Groupes pédagogiques', summary.groupes],
    ['Justificatifs déposés', summary.justificatifs],
    ['Dossiers de discipline', summary.dossiers_disciplinaires]
  ];
  return <>
    <div className="two-col">
      <section className="panel"><PanelHeading title="Aperçu du département" caption="Données académiques et administratives enregistrées" />
        {modules.map(([label, value]) => <div className="overview-row" key={label}><span>{label}</span><b>{value ?? '—'}</b></div>)}
      </section>
      <section className="panel"><PanelHeading title="Accès rapide" caption="Ouvrir les outils de suivi" />
        <button className="quick-item" onClick={() => onNavigate('justificatif_seuil')}><span>▤</span><div><b>Justificatifs et seuils</b><small>Suivre les absences et justificatifs déposés</small></div><i>→</i></button>
        <button className="quick-item" onClick={() => onNavigate('annuaire')}><span>♙</span><div><b>Annuaire du département</b><small>Consulter les personnels</small></div><i>→</i></button>
        <button className="quick-item" onClick={() => onNavigate('statistiques')}><span>▥</span><div><b>Statistiques globales</b><small>Voir les indicateurs académiques</small></div><i>→</i></button>
      </section>
    </div>
    <section className="panel"><PanelHeading title="Suivi disciplinaire" caption="Indicateurs agrégés du conseil de discipline" />
      <div className="stats-grid compact-stats">
        {[
          ['Signalements', summary.signalements],
          ['Dossiers', summary.dossiers_disciplinaires],
          ['Décisions', summary.decisions],
          ['Recours', summary.recours]
        ].map(([label, value]) => <div className="stat-card" key={label}><div className="stat-top"><span>{label}</span></div><strong>{value ?? '—'}</strong></div>)}
      </div>
      <p className="bottom-note">Total des enregistrements disciplinaires affichés : {disciplineTotal}</p>
    </section>
  </>;
}

function Statistics({ summary, isManager }) {
  const group = isManager
    ? [
      ['Étudiants', summary.etudiants], ['Enseignants', summary.enseignants],
      ['Personnels administratifs', summary.personnels_administration], ['Groupes', summary.groupes],
      ['Séances pédagogiques', summary.seances], ['Absences', summary.absences],
      ['Justificatifs', summary.justificatifs], ['Seuils actifs', summary.seuils]
    ]
    : [
      ['Signalements', summary.signalements], ['Dossiers disciplinaires', summary.dossiers_disciplinaires],
      ['Pièces jointes', summary.pieces_jointes], ['Convocations', summary.convocations],
      ['Séances conseil', summary.seances_conseil], ['Votes', summary.votes],
      ['Décisions', summary.decisions], ['Recours', summary.recours],
      ['Archives', summary.archives]
    ];
  const maximum = Math.max(1, ...group.map(([, value]) => Number(value) || 0));
  return <section className="panel"><PanelHeading title="Indicateurs de la base" caption="Volumes par module, calculés à partir des enregistrements actuels" />
    <div className="chart-list">{group.map(([label, value]) => {
      const amount = Number(value) || 0;
      return <div className="bar-row" key={label}><div><span>{label}</span><b>{value ?? '—'}</b></div><div className="bar-track"><i style={{ width: `${Math.max(amount ? 4 : 0, amount / maximum * 100)}%` }} /></div></div>;
    })}</div>
    <p className="archive-note">Les statistiques se mettent à jour à partir des données persistées dans MongoDB. Aucun chiffre de démonstration n’est utilisé.</p>
  </section>;
}

function Loading() {
  return <div className="loading" role="status">Chargement des données…</div>;
}

function Empty({ text, action }) {
  return <div className="empty"><span>▤</span><b>{text}</b>{action && <button className="btn secondary" onClick={action}>＋ Ajouter un enregistrement</button>}</div>;
}

function pageDescription(page) {
  const descriptions = {
    dashboard: 'Vue de suivi du conseil de discipline et des dossiers enregistrés.',
    department: 'Synthèse des données pédagogiques, administratives et disciplinaires du département.',
    justificatif_seuil: 'Gestion des justificatifs d’absence et des seuils définis par groupe et module.',
    annuaire: 'Coordonnées et rôles des personnels rattachés au département.',
    statistiques: 'Indicateurs globaux calculés à partir des données de l’établissement.',
    signalements: 'Enregistrer et suivre les incidents signalés, leur motif, leur gravité et leur lien éventuel à un dossier.',
    dossiers_disciplinaires: 'Consulter les dossiers, leur statut, les étudiants concernés et les signalements associés.',
    pieces_jointes: 'Répertorier les pièces justificatives liées aux dossiers disciplinaires.',
    convocations: 'Suivre les destinataires, dates, lieux et statuts des convocations.',
    seances_conseil: 'Planifier et consulter les séances, leur ordre du jour et les dossiers à examiner.',
    participations_conseil: 'Gérer les membres invités aux séances et confirmer leur présence.',
    votes: 'Consulter les votes liés à un dossier et à une séance du conseil.',
    decisions: 'Enregistrer et consulter les décisions validées par le conseil.',
    sanctions: 'Suivre les sanctions appliquées, leur durée, leurs dates et leur statut.',
    recours: 'Consulter et traiter les recours déposés contre une décision.',
    archives: 'Retrouver les dossiers archivés, leur emplacement et les informations d’archivage.',
    historiques_dossiers: 'Consulter la chronologie des actions réalisées sur les dossiers disciplinaires.'
  };
  return descriptions[page.key] || `Consulter et gérer les ${page.title.toLocaleLowerCase('fr')} enregistrés dans la base de données.`;
}

function Login({ onLogin }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const submit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError('');
    try {
      const result = await request('/auth/login', '', {
        method: 'POST',
        body: JSON.stringify({ email, motDePasse: password })
      });
      onLogin({ token: result.token, user: result.utilisateur });
    } catch (loginError) {
      setError(loginError.message);
    } finally {
      setLoading(false);
    }
  };
  return <div className="login-page">
    <div className="login-card">
      <div className="login-header">
        <div className="login-emblem">UB</div>
        <div className="eyebrow">UNIVERSITÉ A. MIRA — BÉJAÏA</div>
        <h1>Portail de gestion</h1>
        <p>Conseil de discipline et espace responsable administratif</p>
      </div>
      <form className="login-form" onSubmit={submit}>
        <label className="field"><span>Adresse e-mail</span><input type="email" autoComplete="username" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="nom@universite.dz" required /></label>
        <label className="field"><span>Mot de passe</span><input type="password" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Votre mot de passe" required /></label>
        {error && <div className="notice error" role="alert">{error}</div>}
        <button className="btn primary login-button" disabled={loading}>{loading ? 'Connexion…' : 'Se connecter'}</button>
      </form>
      <div className="login-footer">Accès réservé aux comptes autorisés par l’établissement.</div>
    </div>
  </div>;
}
