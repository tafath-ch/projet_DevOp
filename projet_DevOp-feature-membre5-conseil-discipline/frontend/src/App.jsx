import React, { useMemo, useState } from 'react';
import AuthScreen from './components/AuthScreen.jsx';
import { formatDate, monthLabel } from './utils/date.js';

const nav = [
  { group: 'ESPACE CONSEIL DE DISCIPLINE', items: [
    ['dashboard','Tableau de bord','▦'], ['dossiers','Dossiers disciplinaires','▤'],
    ['signalements','Signalements','⚑'], ['pieces-jointes','Pièces jointes','▧'],
    ['convocations','Convocations','✉'], ['reunions','Réunions','▣'],
    ['seances-conseil','Séances du conseil','▣'], ['participations-conseil','Participations au conseil','◉'],
    ['votes','Votes','☑'], ['decisions','Décisions et sanctions','⚖'],
    ['recours','Recours','↗'], ['historiques-dossiers','Historiques des dossiers','◷'],
    ['archives','Archives et suivi','▧']
  ]},
  { group: 'ESPACE RESPONSABLE', items: [
    ['departement','Vue générale du département','▥'], ['stats','Statistiques globales','▤'],
    ['justificatifs-seuils','Justificatifs et seuils','▤'], ['annuaire-departement','Annuaire du département','☷']
  ]},
  { group: 'MON ESPACE', items: [['profile','Mon profil','◉']] }
];
const initialCases = [
 {id:'CD-2026-014', student:'Yanis Ouali', matricule:'2023123456', group:'L2 Informatique', motif:'Absences injustifiées répétées', date:'12/11/2026', status:'En instruction', severity:'Élevée', pieces:3},
 {id:'CD-2026-011', student:'Sofia Belkacem', matricule:'2022987612', group:'M1 Génie logiciel', motif:'Comportement perturbateur', date:'08/11/2026', status:'Convocation envoyée', severity:'Moyenne', pieces:2},
 {id:'CD-2026-008', student:'Walid Haddad', matricule:'2022456789', group:'L3 Informatique', motif:'Absences non justifiées', date:'02/11/2026', status:'Décision prononcée', severity:'Faible', pieces:4}
];
const meetingsSeed = [
 {id:'REU-026',title:'Réunion ordinaire du conseil',date:'24/11/2026',time:'09:00',place:'Salle de réunion — Faculté des Sciences Exactes',status:'À venir'},
 {id:'REU-025',title:'Examen des dossiers disciplinaires',date:'14/11/2026',time:'10:00',place:'Salle C-204',status:'Terminée'}
];
const decisionsSeed = [
 {id:'DEC-2026-006',student:'Walid Haddad',caseId:'CD-2026-008',decision:'Avertissement écrit',date:'15/11/2026',status:'Notifiée'},
 {id:'DEC-2026-004',student:'Amine Saïdi',caseId:'CD-2026-005',decision:'Blâme',date:'05/11/2026',status:'Archivée'}
];
const titles = {dashboard:'Tableau de bord du conseil',dossiers:'Dossiers disciplinaires',signalements:'Signalements', 'pieces-jointes':'Pièces jointes',convocations:'Convocations',reunions:'Réunions du conseil','seances-conseil':'Séances du conseil','participations-conseil':'Participations au conseil',votes:'Votes et délibérations',decisions:'Décisions et sanctions',recours:'Recours','historiques-dossiers':'Historiques des dossiers',archives:'Archives et suivi',departement:'Vue générale du département',stats:'Statistiques globales','justificatifs-seuils':'Justificatifs et seuils','annuaire-departement':'Annuaire du département',profile:'Mon profil'};
const moduleContent = {
 signalements: {
  description:'Signalements transmis au conseil pour instruction.',
  columns:['Référence','Étudiant','Motif','Date','Statut'],
  rows:[['SIG-2026-014','Yanis Ouali','Absences injustifiées répétées','12/11/2026','À examiner'],['SIG-2026-011','Sofia Belkacem','Comportement perturbateur','08/11/2026','Transmis au conseil'],['SIG-2026-008','Walid Haddad','Absences non justifiées','02/11/2026','Dossier ouvert']]
 },
 'pieces-jointes': {
  description:'Documents associés aux dossiers disciplinaires.',
  columns:['Document','Dossier','Type','Date d’ajout','Ajouté par'],
  rows:[['Rapport_incident_014.pdf','CD-2026-014','Rapport','12/11/2026','Service de scolarité'],['Justificatif_absence_011.pdf','CD-2026-011','Justificatif','09/11/2026','S. Belkacem'],['Compte_rendu_008.pdf','CD-2026-008','Compte rendu','03/11/2026','Secrétariat']]
 },
 convocations: {
  description:'Suivi des convocations adressées dans le cadre des dossiers.',
  columns:['Référence','Dossier','Étudiant','Date de convocation','Statut'],
  rows:[['CONV-2026-011','CD-2026-011','Sofia Belkacem','20/11/2026','Envoyée'],['CONV-2026-006','CD-2026-006','Amine Saïdi','18/11/2026','En attente'],['CONV-2026-003','CD-2026-003','Lina Aït Ali','12/11/2026','Reçue']]
 },
 'seances-conseil': {
  description:'Ordre du jour et calendrier des séances du conseil.',
  columns:['Référence','Date','Objet de la séance','Lieu','Statut'],
  rows:[['SE-2026-026','24/11/2026','Examen des dossiers en cours','Salle de réunion — FSE','À venir'],['SE-2026-025','14/11/2026','Délibérations disciplinaires','Salle C-204','Terminée'],['SE-2026-024','04/11/2026','Suivi des recours','Salle C-204','Terminée']]
 },
 'participations-conseil': {
  description:'Présences des membres aux séances du conseil.',
  columns:['Membre','Rôle','Séances prévues','Présences','Taux'],
  rows:[['Nadia Bensaïd','Présidente','6','6','100 %'],['Karim Haddad','Membre enseignant','6','5','83 %'],['Samira Ouali','Secrétaire','6','6','100 %']]
 },
 recours: {
  description:'Recours déposés et état de leur traitement.',
  columns:['Référence','Dossier','Étudiant','Date de dépôt','État du recours'],
  rows:[['REC-2026-004','CD-2026-008','Walid Haddad','18/11/2026','En cours d’examen'],['REC-2026-002','CD-2026-005','Amine Saïdi','10/11/2026','Accusé de réception'],['REC-2026-001','CD-2026-003','Lina Aït Ali','05/11/2026','Clôturé']]
 },
 'historiques-dossiers': {
  description:'Historique des principales opérations réalisées sur les dossiers.',
  columns:['Dossier','Étudiant','Événement','Date','Effectué par'],
  rows:[['CD-2026-014','Yanis Ouali','Signalement créé','12/11/2026','Service de scolarité'],['CD-2026-011','Sofia Belkacem','Convocation envoyée','09/11/2026','Secrétariat du conseil'],['CD-2026-008','Walid Haddad','Décision prononcée','15/11/2026','Conseil de discipline']]
 },
 'justificatifs-seuils': {
  description:'Référentiel de contrôle des justificatifs et des seuils de suivi.',
  columns:['Motif / situation','Justificatif attendu','Seuil de suivi','Délai de transmission'],
  rows:[['Absences','Certificat ou justificatif officiel','À partir de 3 absences','5 jours ouvrés'],['Retards répétés','Attestation ou explication écrite','À partir de 5 retards','5 jours ouvrés'],['Incident disciplinaire','Rapport circonstancié','Selon la gravité','Dès constat']]
 },
 'annuaire-departement': {
  description:'Contacts de démonstration des services et référents du département.',
  columns:['Nom','Fonction','Service','Courriel','Téléphone'],
  rows:[['Nadia Bensaïd','Responsable du département','Département Informatique','n.bensaid@example.edu','023 00 00 01'],['Karim Haddad','Secrétariat du conseil','Conseil de discipline','k.haddad@example.edu','023 00 00 02'],['Samira Ouali','Scolarité','Service de scolarité','s.ouali@example.edu','023 00 00 03']]
 }
};
const permittedRoles = ['ADMIN','MEMBRE_CONSEIL','PERSONNEL_ADMINISTRATIF','RESPONSABLE_DEPARTEMENT'];
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

function storedUser() {
 try { return JSON.parse(localStorage.getItem('utilisateur') || 'null'); }
 catch { return null; }
}

function App(){
 const [user,setUser]=useState(storedUser);
 const [authIssue,setAuthIssue]=useState('');
 const [page,setPage]=useState('dashboard');
 const [cases,setCases]=useState(initialCases);
 const [meetings,setMeetings]=useState(meetingsSeed);
 const [decisions,setDecisions]=useState(decisionsSeed);
 const [query,setQuery]=useState('');
 const [filter,setFilter]=useState('Tous les statuts');
 const [modal,setModal]=useState('');
 const [selected,setSelected]=useState(null);
 const [toast,setToast]=useState('');
 const [vote,setVote]=useState({});
 const [meetingForm,setMeetingForm]=useState({title:'',date:'',time:'',place:''});
 const [decisionForm,setDecisionForm]=useState({student:'',caseId:'',decision:'',date:''});
 const [caseForm,setCaseForm]=useState({student:'',matricule:'',group:'',motif:'',date:'',severity:'Moyenne'});
 const [mobileOpen,setMobileOpen]=useState(false);
 const [passwordForm,setPasswordForm]=useState({currentPassword:'',newPassword:'',confirmation:''});
 const [profileMessage,setProfileMessage]=useState('');
 const [profileError,setProfileError]=useState('');
 const [passwordLoading,setPasswordLoading]=useState(false);
 const filtered=useMemo(()=>cases.filter(c=>(filter==='Tous les statuts'||c.status===filter)&&[c.id,c.student,c.matricule,c.motif].join(' ').toLowerCase().includes(query.toLowerCase())),[cases,query,filter]);
 const notify=(s)=>{setToast(s);setTimeout(()=>setToast(''),2600)};
 const go=(p)=>{setPage(p);setMobileOpen(false);setQuery('');};
 const handleAuthenticated=(data)=>{
  if(!data.utilisateur?.roles?.some(role=>permittedRoles.includes(role))){
   localStorage.removeItem('token');localStorage.removeItem('utilisateur');
   setAuthIssue('Votre compte ne dispose pas encore des droits du conseil ou du personnel administratif. Contactez un administrateur.');
   return;
  }
  localStorage.setItem('token',data.token);
  localStorage.setItem('utilisateur',JSON.stringify(data.utilisateur));
  setUser(data.utilisateur);setAuthIssue('');
 };
 const logout=()=>{localStorage.removeItem('token');localStorage.removeItem('utilisateur');setUser(null);setPage('dashboard');};
 const changePassword=async(e)=>{
  e.preventDefault();setProfileMessage('');setProfileError('');
  if(passwordForm.newPassword!==passwordForm.confirmation){setProfileError('Les nouveaux mots de passe ne correspondent pas.');return;}
  if(passwordForm.newPassword.length<8){setProfileError('Le nouveau mot de passe doit contenir au moins 8 caractères.');return;}
  setPasswordLoading(true);
  try{
   const response=await fetch(`${API_URL}/auth/change-password`,{method:'POST',headers:{'Content-Type':'application/json',Authorization:`Bearer ${localStorage.getItem('token')}`},body:JSON.stringify({motDePasseActuel:passwordForm.currentPassword,nouveauMotDePasse:passwordForm.newPassword})});
   const data=await response.json();
   if(!response.ok)throw new Error(data.message||'La modification du mot de passe a échoué.');
   setPasswordForm({currentPassword:'',newPassword:'',confirmation:''});setProfileMessage('Votre mot de passe a été modifié.');
  }catch(error){setProfileError(error.message);}
  finally{setPasswordLoading(false);}
 };
 if(!user)return <AuthScreen onAuthenticated={handleAuthenticated} accessMessage={authIssue}/>;
 if(!user.roles?.some(role=>permittedRoles.includes(role)))return <AuthScreen onAuthenticated={handleAuthenticated} accessMessage="Votre compte ne dispose pas encore des droits du conseil ou du personnel administratif. Contactez un administrateur."/>;
 const fullName=`${user.prenom||''} ${user.nom||''}`.trim();
 const initials=`${user.prenom?.[0]||''}${user.nom?.[0]||''}`.toUpperCase()||'UB';
 const addCase=(e)=>{e.preventDefault();setCases([{...caseForm,id:`CD-2026-${String(cases.length+15).padStart(3,'0')}`,date:formatDate(caseForm.date),status:'En instruction',pieces:0},...cases]);setModal('');setCaseForm({student:'',matricule:'',group:'',motif:'',date:'',severity:'Moyenne'});notify('Le dossier a été créé.');};
 const addMeeting=(e)=>{e.preventDefault();setMeetings([{...meetingForm,id:`REU-${String(meetings.length+27).padStart(3,'0')}`,date:formatDate(meetingForm.date),status:'À venir'},...meetings]);setModal('');setMeetingForm({title:'',date:'',time:'',place:''});notify('La réunion a été planifiée.');};
 const addDecision=(e)=>{e.preventDefault();setDecisions([{...decisionForm,id:`DEC-2026-${String(decisions.length+7).padStart(3,'0')}`,date:formatDate(decisionForm.date),status:'À notifier'},...decisions]);setModal('');setDecisionForm({student:'',caseId:'',decision:'',date:''});notify('La décision a été enregistrée.');};
 const exportCsv=()=>{const rows=[['Référence','Étudiant','Matricule','Groupe','Motif','Date','Statut'],...filtered.map(c=>[c.id,c.student,c.matricule,c.group,c.motif,c.date,c.status])];const csv=rows.map(r=>r.map(x=>`"${String(x??'').replaceAll('"','""')}"`).join(';')).join('\n');const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+csv],{type:'text/csv;charset=utf-8'}));a.download='dossiers-disciplinaires.csv';a.click();URL.revokeObjectURL(a.href);notify('Export CSV téléchargé.');};
 const exportPdf=async()=>{
  try{
   const [{jsPDF},{default:autoTable}]=await Promise.all([
    import('jspdf'),
    import('jspdf-autotable')
   ]);
   const doc=new jsPDF({orientation:'landscape'});
   doc.setFontSize(16);
   doc.text('Dossiers disciplinaires',14,16);
   doc.setFontSize(9);
   doc.text(`${filtered.length} dossier(s) · ${new Date().toLocaleDateString('fr-FR')}`,14,23);
   autoTable(doc,{
    head:[['Référence','Étudiant','Matricule','Groupe','Motif','Gravité','Date','Pièces','Statut']],
    body:filtered.map(c=>[c.id,c.student,c.matricule,c.group,c.motif,c.severity,c.date,String(c.pieces),c.status]),
    startY:28,
    styles:{fontSize:8,cellPadding:2},
    headStyles:{fillColor:[11,49,88]},
    alternateRowStyles:{fillColor:[245,248,252]}
   });
   doc.save('dossiers-disciplinaires.pdf');
   notify('Export PDF téléchargé.');
  }catch(error){
   console.error('Erreur lors de la génération du PDF :',error);
   notify('La génération du PDF a échoué. Consultez la console pour plus de détails.');
  }
 };
 const statCards= page==='departement'||page==='stats' ? [['Étudiants inscrits','1 248','↗ Données de démonstration'],['Dossiers disciplinaires',cases.length,'Tous les niveaux'],['Réunions tenues',meetings.filter(m=>m.status==='Terminée').length,'Cette période'],['Décisions prononcées',decisions.length,'Conseil de discipline']] : [['Dossiers à examiner',cases.filter(c=>c.status==='En instruction').length,'Nécessitent une étude'],['Réunions à venir',meetings.filter(m=>m.status==='À venir').length,'Planifiées'],['Décisions enregistrées',decisions.length,'Toutes périodes'],['Dossiers archivés',cases.filter(c=>c.status==='Décision prononcée').length,'Suivi terminé']];
 return <div className="app-shell">
  <aside className={`sidebar ${mobileOpen?'open':''}`}>
   <div className="brand"><div className="brand-mark">UB</div><div><b>Univ. Béjaïa</b><small>ESPACE CONSEIL & DÉPARTEMENT</small></div></div>
   <div className="side-scroll">{nav.map(g=><div className="nav-group" key={g.group}><div className="nav-label">{g.group}</div>{g.items.map(([id,label,ico])=><button key={id} className={`nav-link ${page===id?'active':''}`} onClick={()=>go(id)}><span className="nav-icon">{ico}</span>{label}</button>)}</div>)}</div>
   <div className="side-user"><div className="avatar">{initials}</div><div><b>{fullName}</b><small>{user.roles?.[0]?.replaceAll('_',' ')}</small></div></div>
   <div className="side-footer">Portail Univ. Béjaïa · v1.0 <button className="logout-btn" onClick={logout}>Se déconnecter</button></div>
  </aside>
  <main className="main">
   <header className="topbar"><button className="hamburger" onClick={()=>setMobileOpen(!mobileOpen)}>☰</button><div className="crumb">Université de Béjaïa <span>›</span> Portail académique <span>›</span> <b>{titles[page]}</b></div><div className="top-actions"><span className="year-pill">2026–2027 · Année universitaire</span><button className="icon-btn" title="Notifications" onClick={()=>notify('Aucune nouvelle notification.')}>♧<i></i></button><button className="top-profile profile-button" onClick={()=>go('profile')}><div className="avatar small">{initials}</div><div><b>{fullName}</b><small>{user.email}</small></div></button></div></header>
   <section className="content">
    <div className="page-heading"><div><div className="eyebrow">PORTAIL ACADÉMIQUE · UNIVERSITÉ DE BÉJAÏA</div><h1>{titles[page]}</h1><p>{page==='dashboard'?'Suivez les dossiers, les réunions et les décisions de la commission disciplinaire.':page==='dossiers'?'Consultez les signalements, examinez les pièces jointes et suivez chaque dossier.':page==='departement'?'Vue synthétique de l’activité pédagogique et disciplinaire du département.':page==='profile'?'Consultez vos informations et sécurisez votre compte.':'Gérez et consultez les informations de votre espace en toute simplicité.'}</p></div>{page==='dossiers'&&<button className="btn primary" onClick={()=>setModal('case')}>＋ Nouveau dossier</button>}{page==='reunions'&&<button className="btn primary" onClick={()=>setModal('meeting')}>＋ Planifier une réunion</button>}{page==='decisions'&&<button className="btn primary" onClick={()=>setModal('decision')}>＋ Enregistrer une décision</button>}</div>
    {page==='profile'&&<div className="profile-layout"><div className="panel profile-card"><div className="profile-avatar">{initials}</div><h2>{fullName}</h2><p>{user.roles?.join(', ').replaceAll('_',' ')}</p><dl><div><dt>Adresse e-mail</dt><dd>{user.email}</dd></div><div><dt>Identifiant du compte</dt><dd>{user.id||'—'}</dd></div></dl></div><div className="panel"><div className="panel-head"><div><h2>Modifier le mot de passe</h2><p>Votre mot de passe actuel est requis pour confirmer cette modification.</p></div></div><form className="form-grid profile-password-form" onSubmit={changePassword}><Field label="Mot de passe actuel"><input type="password" autoComplete="current-password" required value={passwordForm.currentPassword} onChange={e=>setPasswordForm({...passwordForm,currentPassword:e.target.value})}/></Field><Field label="Nouveau mot de passe"><input type="password" autoComplete="new-password" minLength="8" required value={passwordForm.newPassword} onChange={e=>setPasswordForm({...passwordForm,newPassword:e.target.value})}/></Field><Field label="Confirmer le nouveau mot de passe"><input type="password" autoComplete="new-password" minLength="8" required value={passwordForm.confirmation} onChange={e=>setPasswordForm({...passwordForm,confirmation:e.target.value})}/></Field>{profileMessage&&<p className="profile-success" role="status">{profileMessage}</p>}{profileError&&<p className="profile-error" role="alert">{profileError}</p>}<div className="form-actions"><button className="btn primary" disabled={passwordLoading}>{passwordLoading?'Modification…':'Mettre à jour le mot de passe'}</button></div></form></div></div>}
    {['dashboard','departement','stats'].includes(page)&&<div className="stats-grid">{statCards.map(([l,v,d])=><div className="stat-card" key={l}><div className="stat-top"><span>{l}</span><span className="stat-symbol">▦</span></div><strong>{v}</strong><small>{d}</small></div>)}</div>}
    {page==='dashboard'&&<><div className="two-col"><div className="panel"><div className="panel-head"><div><h2>Dossiers récents</h2><p>Derniers dossiers transmis au conseil</p></div><button className="text-btn" onClick={()=>go('dossiers')}>Voir tous les dossiers →</button></div><div className="table-wrap"><table><thead><tr><th>RÉFÉRENCE / ÉTUDIANT</th><th>MOTIF</th><th>DATE</th><th>STATUT</th></tr></thead><tbody>{cases.slice(0,4).map(c=><tr key={c.id} onClick={()=>{setSelected(c);setModal('detail')}}><td><b>{c.id}</b><small>{c.student} · {c.group}</small></td><td>{c.motif}</td><td>{c.date}</td><td><Status value={c.status}/></td></tr>)}</tbody></table></div></div><div className="panel"><div className="panel-head"><div><h2>Prochaine réunion</h2><p>Calendrier du conseil</p></div><span className="panel-icon">▣</span></div>{meetings.filter(m=>m.status==='À venir').slice(0,1).map(m=><div className="meeting-highlight" key={m.id}><div className="date-tile"><b>{m.date.slice(0,2)}</b><small>{monthLabel(m.date)}</small></div><div><b>{m.title}</b><small>{m.date} à {m.time}</small><small>{m.place}</small></div></div>)}<button className="btn secondary full" onClick={()=>go('reunions')}>Consulter les réunions</button></div></div><div className="panel"><div className="panel-head"><div><h2>Accès rapide</h2><p>Actions fréquentes</p></div></div><div className="quick-grid"><Quick icon="▤" title="Examiner les dossiers" desc="Consulter les pièces et signalements" click={()=>go('dossiers')}/><Quick icon="▣" title="Organiser une réunion" desc="Programmer une séance du conseil" click={()=>{go('reunions');setModal('meeting')}}/><Quick icon="⚖" title="Saisir une décision" desc="Enregistrer une décision ou sanction" click={()=>go('decisions')}/><Quick icon="▧" title="Consulter les archives" desc="Retrouver les dossiers clôturés" click={()=>go('archives')}/></div></div></>}
    {page==='dossiers'&&<div className="panel"><div className="panel-head"><div><h2>Liste des dossiers disciplinaires</h2><p>{filtered.length} dossier(s) correspondant(s)</p></div><div style={{display:'flex',gap:'8px',flexWrap:'wrap'}}><button className="btn secondary" onClick={exportCsv}>⇩ Exporter CSV</button><button className="btn secondary" onClick={exportPdf}>⇩ Exporter PDF</button></div></div><div className="filters"><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="⌕ Rechercher par étudiant, référence ou motif..."/><select value={filter} onChange={e=>setFilter(e.target.value)}><option>Tous les statuts</option><option>En instruction</option><option>Convocation envoyée</option><option>Décision prononcée</option></select></div><div className="table-wrap"><table><thead><tr><th>RÉFÉRENCE / ÉTUDIANT</th><th>MOTIF DU SIGNALEMENT</th><th>DATE</th><th>PIÈCES</th><th>STATUT</th><th>ACTION</th></tr></thead><tbody>{filtered.map(c=><tr key={c.id}><td><b>{c.id}</b><small>{c.student} · {c.matricule}</small><small>{c.group}</small></td><td>{c.motif}<small>Gravité : {c.severity}</small></td><td>{c.date}</td><td><button className="file-link" onClick={()=>{setSelected(c);setModal('files')}}>▧ {c.pieces} pièce(s)</button></td><td><Status value={c.status}/></td><td><button className="btn tiny" onClick={()=>{setSelected(c);setModal('detail')}}>Consulter</button></td></tr>)}</tbody></table>{filtered.length===0&&<div className="empty">Aucun dossier trouvé.</div>}</div></div>}
    {page==='reunions'&&<div className="panel"><div className="panel-head"><div><h2>Calendrier des réunions</h2><p>Planification et historique des séances du conseil</p></div></div><div className="meeting-list">{meetings.map(m=><div className="meeting-row" key={m.id}><div className="calendar-icon">▣</div><div className="meeting-info"><b>{m.title}</b><small>{m.id} · {m.place}</small><small>{m.date} · {m.time}</small></div><Status value={m.status}/><button className="btn tiny" onClick={()=>notify(`Détails de ${m.id}`)}>Détails</button></div>)}</div></div>}
    {page==='votes'&&<div className="panel"><div className="panel-head"><div><h2>Votes et délibérations</h2><p>Expression des votes des membres sur les propositions soumises au conseil</p></div><span className="soft-tag">Session de démonstration</span></div>{cases.filter(c=>c.status!=='En instruction').map((c,i)=><div className="vote-card" key={c.id}><div><b>{c.id} — {c.student}</b><p>Proposition : {i===0?'Avertissement écrit':'Blâme'} · {c.motif}</p><small>Votre vote est enregistré localement pour cette démonstration.</small></div><div className="vote-actions">{['Pour','Contre','Abstention'].map(v=><button key={v} className={`vote-btn ${vote[c.id]===v?'chosen':''}`} onClick={()=>{setVote({...vote,[c.id]:v});notify(`Vote « ${v} » enregistré pour ${c.id}.`)}}>{v}</button>)}</div></div>)}</div>}
    {page==='decisions'&&<div className="panel"><div className="panel-head"><div><h2>Registre des décisions et sanctions</h2><p>Décisions issues des délibérations du conseil</p></div></div><div className="table-wrap"><table><thead><tr><th>RÉFÉRENCE</th><th>ÉTUDIANT</th><th>DOSSIER</th><th>DÉCISION / SANCTION</th><th>DATE</th><th>STATUT</th></tr></thead><tbody>{decisions.map(d=><tr key={d.id}><td><b>{d.id}</b></td><td>{d.student}</td><td>{d.caseId}</td><td>{d.decision}</td><td>{d.date}</td><td><Status value={d.status}/></td></tr>)}</tbody></table></div></div>}
    {page==='archives'&&<div className="panel"><div className="panel-head"><div><h2>Archives disciplinaires</h2><p>Dossiers ayant fait l’objet d’une décision et conservés pour le suivi</p></div><button className="btn secondary" onClick={exportCsv}>⇩ Exporter la liste</button></div><div className="archive-note">ⓘ Les archives doivent être consultées uniquement par les personnes habilitées. Les données affichées ici sont fictives.</div><div className="table-wrap"><table><thead><tr><th>DOSSIER</th><th>ÉTUDIANT</th><th>MOTIF</th><th>ÉTAT DU SUIVI</th><th>ACTION</th></tr></thead><tbody>{cases.filter(c=>c.status==='Décision prononcée').map(c=><tr key={c.id}><td><b>{c.id}</b></td><td>{c.student}</td><td>{c.motif}</td><td><Status value="Archivé"/></td><td><button className="btn tiny" onClick={()=>{setSelected(c);setModal('detail')}}>Consulter</button></td></tr>)}</tbody></table></div></div>}
    {(page==='departement'||page==='stats')&&<><div className="two-col"><div className="panel"><div className="panel-head"><div><h2>Répartition des dossiers</h2><p>Par statut de traitement</p></div></div>{['En instruction','Convocation envoyée','Décision prononcée'].map(s=><div className="bar-row" key={s}><div><span>{s}</span><b>{cases.filter(c=>c.status===s).length}</b></div><div className="bar-track"><i style={{width:`${Math.max(8,cases.filter(c=>c.status===s).length/cases.length*100)}%`}}/></div></div>)}</div><div className="panel"><div className="panel-head"><div><h2>Activité du conseil</h2><p>Indicateurs de suivi</p></div></div><div className="activity-line"><b>{meetings.length}</b><span>Réunions planifiées ou réalisées</span></div><div className="activity-line"><b>{decisions.length}</b><span>Décisions enregistrées</span></div><div className="activity-line"><b>{cases.reduce((n,c)=>n+c.pieces,0)}</b><span>Pièces jointes associées aux dossiers</span></div></div></div><div className="panel"><div className="panel-head"><div><h2>Derniers dossiers signalés</h2><p>Vue générale des dossiers transmis au département</p></div><button className="text-btn" onClick={()=>go('dossiers')}>Ouvrir les dossiers →</button></div><div className="table-wrap"><table><thead><tr><th>RÉFÉRENCE</th><th>ÉTUDIANT</th><th>MOTIF</th><th>STATUT</th></tr></thead><tbody>{cases.map(c=><tr key={c.id}><td><b>{c.id}</b></td><td>{c.student}</td><td>{c.motif}</td><td><Status value={c.status}/></td></tr>)}</tbody></table></div></div></>}
    {moduleContent[page]&&<div className="panel"><div className="panel-head"><div><h2>{titles[page]}</h2><p>{moduleContent[page].description}</p></div><span className="soft-tag">Données de démonstration</span></div><div className="table-wrap"><table><thead><tr>{moduleContent[page].columns.map(column=><th key={column}>{column}</th>)}</tr></thead><tbody>{moduleContent[page].rows.map((row,index)=><tr key={`${page}-${index}`}>{row.map((cell,cellIndex)=><td key={`${page}-${index}-${cellIndex}`}>{cell}</td>)}</tr>)}</tbody></table></div><div className="archive-note">Ces informations sont des exemples de remplissage pour la maquette frontend.</div></div>}
    <div className="bottom-note">ⓘ Espace réservé aux membres habilités du conseil et au responsable du département. Les informations présentées sont des données de démonstration.</div>
   </section>
  </main>
  {toast&&<div className="toast">✓ {toast}</div>}
  {modal&&<div className="modal-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)setModal('')}}><div className="modal"><div className="modal-head"><h2>{modal==='case'?'Créer un dossier':modal==='meeting'?'Planifier une réunion':modal==='decision'?'Enregistrer une décision':modal==='files'?'Pièces jointes du dossier': 'Détail du dossier'}</h2><button onClick={()=>setModal('')}>✕</button></div>
   {modal==='case'&&<form onSubmit={addCase} className="form-grid"><Field label="Nom et prénom de l’étudiant"><input required value={caseForm.student} onChange={e=>setCaseForm({...caseForm,student:e.target.value})}/></Field><Field label="Matricule"><input required value={caseForm.matricule} onChange={e=>setCaseForm({...caseForm,matricule:e.target.value})}/></Field><Field label="Groupe / Niveau"><input required value={caseForm.group} onChange={e=>setCaseForm({...caseForm,group:e.target.value})}/></Field><Field label="Date du signalement"><input type="date" required value={caseForm.date} onChange={e=>setCaseForm({...caseForm,date:e.target.value})}/></Field><Field label="Motif du signalement" wide><textarea required value={caseForm.motif} onChange={e=>setCaseForm({...caseForm,motif:e.target.value})}/></Field><Field label="Niveau de gravité"><select value={caseForm.severity} onChange={e=>setCaseForm({...caseForm,severity:e.target.value})}><option>Faible</option><option>Moyenne</option><option>Élevée</option></select></Field><div className="form-actions"><button className="btn secondary" type="button" onClick={()=>setModal('')}>Annuler</button><button className="btn primary">Créer le dossier</button></div></form>}
   {modal==='meeting'&&<form onSubmit={addMeeting} className="form-grid"><Field label="Intitulé"><input required value={meetingForm.title} onChange={e=>setMeetingForm({...meetingForm,title:e.target.value})}/></Field><Field label="Date"><input type="date" required value={meetingForm.date} onChange={e=>setMeetingForm({...meetingForm,date:e.target.value})}/></Field><Field label="Heure"><input type="time" required value={meetingForm.time} onChange={e=>setMeetingForm({...meetingForm,time:e.target.value})}/></Field><Field label="Lieu"><input required value={meetingForm.place} onChange={e=>setMeetingForm({...meetingForm,place:e.target.value})}/></Field><div className="form-actions"><button className="btn secondary" type="button" onClick={()=>setModal('')}>Annuler</button><button className="btn primary">Enregistrer</button></div></form>}
   {modal==='decision'&&<form onSubmit={addDecision} className="form-grid"><Field label="Étudiant"><input required value={decisionForm.student} onChange={e=>setDecisionForm({...decisionForm,student:e.target.value})}/></Field><Field label="Référence du dossier"><input required value={decisionForm.caseId} onChange={e=>setDecisionForm({...decisionForm,caseId:e.target.value})}/></Field><Field label="Décision / sanction" wide><select required value={decisionForm.decision} onChange={e=>setDecisionForm({...decisionForm,decision:e.target.value})}><option value="">Choisir une décision</option><option>Avertissement écrit</option><option>Blâme</option><option>Exclusion temporaire</option><option>Classement sans suite</option></select></Field><Field label="Date de décision"><input type="date" required value={decisionForm.date} onChange={e=>setDecisionForm({...decisionForm,date:e.target.value})}/></Field><div className="form-actions"><button className="btn secondary" type="button" onClick={()=>setModal('')}>Annuler</button><button className="btn primary">Enregistrer la décision</button></div></form>}
   {modal==='detail'&&selected&&<div className="detail-grid"><div><small>RÉFÉRENCE</small><b>{selected.id}</b></div><div><small>STATUT</small><Status value={selected.status}/></div><div><small>ÉTUDIANT</small><b>{selected.student}</b></div><div><small>MATRICULE</small><b>{selected.matricule}</b></div><div><small>FORMATION</small><b>{selected.group}</b></div><div><small>DATE</small><b>{selected.date}</b></div><div className="wide"><small>MOTIF</small><b>{selected.motif}</b></div><div className="wide"><small>PIÈCES JOINTES</small><button className="file-link" onClick={()=>setModal('files')}>▧ Consulter {selected.pieces} pièce(s) jointe(s)</button></div><div className="wide"><div className="archive-note">Le dossier doit être traité dans le respect de la confidentialité et des procédures de l’établissement.</div></div></div>}
   {modal==='files'&&selected&&<div className="file-list">{Array.from({length:selected.pieces},(_,i)=><div key={i}>▧ <span><b>Pièce justificative {i+1}.pdf</b><small>Fichier de démonstration · {selected.id}</small></span><button className="btn tiny" onClick={()=>notify('Aucun fichier réel associé à cette démonstration.')}>Consulter</button></div>)}</div>}
  </div></div>}
 </div>
}
function Status({value}){let cls=value==='En instruction'?'blue':value==='Convocation envoyée'?'orange':value==='Décision prononcée'||value==='Notifiée'?'green':value==='À venir'?'purple':'gray';return <span className={`status ${cls}`}>{value}</span>}
function Quick({icon,title,desc,click}){return <button className="quick-item" onClick={click}><span>{icon}</span><div><b>{title}</b><small>{desc}</small></div><i>→</i></button>}
function Field({label,wide,children}){return <label className={`field ${wide?'wide':''}`}><span>{label}</span>{children}</label>}
export default App;
