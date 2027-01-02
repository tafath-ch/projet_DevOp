import { useEffect, useState } from "react";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import ExcelJS from "exceljs";

const API = "http://localhost:5000/api/personnel/absences?tous=1";
const cellule = { border: "1px solid #ddd", padding: "8px", textAlign: "left" };
const champ = { padding: "8px", marginRight: "8px", marginBottom: "8px" };

const CHOIX = {
  etudiant: {
    titre: "Étudiant",
    nom: (a) => `${a.etudiantId?.userId?.nom || ""} ${a.etudiantId?.userId?.prenom || ""}`,
    cle: (a) => a.etudiantId?._id
  },
  module: {
    titre: "Module",
    nom: (a) => a.seanceId?.moduleId?.nom,
    cle: (a) => a.seanceId?.moduleId?.nom
  },
  groupe: {
    titre: "Groupe",
    nom: (a) => a.seanceId?.groupeId?.nom,
    cle: (a) => a.seanceId?.groupeId?.nom
  }
};

// Regroupe les lignes et calcule le taux d'absentéisme
function calculer(donnees, type) {
  const groupes = {};
  for (const a of donnees) {
    const cle = CHOIX[type].cle(a) || "Inconnu";
    groupes[cle] ??= { nom: CHOIX[type].nom(a) || "Inconnu", total: 0, ABSENT: 0, JUSTIFIE: 0, RETARD: 0 };
    groupes[cle].total++;
    groupes[cle][a.statut]++;
  }
  return Object.values(groupes).map((g) => [
    g.nom,
    g.total,
    g.ABSENT,
    g.JUSTIFIE,
    g.RETARD,
    `${Math.round(((g.ABSENT + g.JUSTIFIE) / g.total) * 100)} %`
  ]);
}

function PersonnelStatistiques() {
  const [donnees, setDonnees] = useState([]);
  const [type, setType] = useState("etudiant");
  const [debut, setDebut] = useState("");
  const [fin, setFin] = useState("");
  const [erreur, setErreur] = useState("");

  useEffect(() => {
    fetch(API, { headers: { Authorization: `Bearer ${localStorage.getItem("token")}` } })
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(data.message);
        setDonnees(data);
      })
      .catch((e) => setErreur(e.message));
  }, []);

  const periode = donnees.filter((a) => {
    const jour = a.date.slice(0, 10);
    return (!debut || jour >= debut) && (!fin || jour <= fin);
  });
  const lignes = calculer(periode, type);
  const titres = [CHOIX[type].titre, "Séances", "Absences non justifiées", "Justifiées", "Retards", "Taux d'absence"];

  const exporterPDF = () => {
    const pdf = new jsPDF();
    pdf.text("Statistiques des absences", 14, 15);
    autoTable(pdf, { head: [titres], body: lignes, startY: 22 });
    pdf.save("statistiques.pdf");
  };

  const exporterExcel = async () => {
    const classeur = new ExcelJS.Workbook();
    const feuille = classeur.addWorksheet("Statistiques");
    feuille.addRows([titres, ...lignes]);
    feuille.getRow(1).font = { bold: true };
    feuille.columns.forEach((c) => (c.width = 24));

    const contenu = await classeur.xlsx.writeBuffer();
    const lien = document.createElement("a");
    lien.href = URL.createObjectURL(new Blob([contenu]));
    lien.download = "statistiques.xlsx";
    lien.click();
    URL.revokeObjectURL(lien.href);
  };

  return (
    <div>
      <h2>Statistiques</h2>

      <select value={type} onChange={(e) => setType(e.target.value)} style={champ}>
        <option value="etudiant">Par étudiant</option>
        <option value="module">Par module</option>
        <option value="groupe">Par groupe</option>
      </select>
      Du <input type="date" value={debut} onChange={(e) => setDebut(e.target.value)} style={champ} />
      au <input type="date" value={fin} onChange={(e) => setFin(e.target.value)} style={champ} />
      <button type="button" onClick={exporterPDF} style={champ}>Export PDF</button>
      <button type="button" onClick={exporterExcel} style={champ}>Export Excel</button>

      {erreur && <p style={{ color: "#b91c1c" }}>{erreur}</p>}

      <table style={{ width: "100%", borderCollapse: "collapse" }}>
        <thead>
          <tr>{titres.map((t) => <th key={t} style={cellule}>{t}</th>)}</tr>
        </thead>
        <tbody>
          {lignes.map((ligne, i) => (
            <tr key={i}>
              {ligne.map((valeur, j) => <td key={j} style={cellule}>{valeur}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default PersonnelStatistiques;