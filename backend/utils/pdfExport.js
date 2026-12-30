/**
 * Générateur PDF minimaliste (sans dépendance externe) pour l'export
 * des statistiques d'absentéisme de l'espace enseignant.
 */

const normalizeText = (value) => {
    const str = String(value ?? '');
    return str
        .replace(/[\u2018\u2019]/g, "'")
        .replace(/[\u201C\u201D]/g, '"')
        .replace(/[\u2013\u2014]/g, '-')
        .replace(/\u2026/g, '...')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^\x20-\x7E]/g, ' ');
};

const escapePdfString = (value) => {
    return normalizeText(value)
        .replace(/\\/g, '\\\\')
        .replace(/\(/g, '\\(')
        .replace(/\)/g, '\\)');
};

const truncate = (value, maxLen) => {
    const s = normalizeText(value);
    return s.length > maxLen ? `${s.slice(0, Math.max(0, maxLen - 2))}..` : s;
};

/**
 * Construit un Buffer PDF A4 valide à partir des statistiques d'absentéisme.
 */
function buildStatistiquesPdf(stats, options = {}) {
    const pageWidth = 595;
    const pageHeight = 842;
    const marginLeft = 40;
    const marginBottom = 45;
    const startY = pageHeight - 48;

    const pages = [];
    let currentOps = [];
    let y = startY;

    const pushLine = (text, x, lineY, font = 'F1', size = 10, color = '0.09 0.23 0.37') => {
        currentOps.push(
            `BT /${font} ${size} Tf ${color} rg 1 0 0 1 ${x} ${lineY} Tm (${escapePdfString(text)}) Tj ET`
        );
    };

    const drawRect = (x, rectY, w, h, fillColor) => {
        currentOps.push(`q ${fillColor} rg ${x} ${rectY} ${w} ${h} re f Q`);
    };

    const drawRule = (x1, ruleY, x2, strokeColor = '0.80 0.85 0.90') => {
        currentOps.push(`q ${strokeColor} RG 0.6 w ${x1} ${ruleY} m ${x2} ${ruleY} l S Q`);
    };

    const newPage = () => {
        if (currentOps.length > 0) {
            pages.push(currentOps.join('\n'));
        }
        currentOps = [];
        y = startY;
    };

    const ensureSpace = (needed) => {
        if (y - needed < marginBottom) {
            newPage();
            pushLine('Rapport d\'absenteisme (suite)', marginLeft, y, 'F2', 11, '0.09 0.23 0.37');
            y -= 18;
            drawRule(marginLeft, y + 6, pageWidth - marginLeft);
            y -= 10;
        }
    };

    // En-tête de la première page
    drawRect(0, pageHeight - 86, pageWidth, 86, '0.08 0.22 0.39');
    pushLine('Universite A. Mira - Bejaia | Espace Enseignant', marginLeft, pageHeight - 36, 'F2', 14, '1 1 1');
    pushLine('Rapport des Statistiques d\'Absenteisme', marginLeft, pageHeight - 56, 'F1', 11, '0.88 0.93 0.98');

    const dateGen = new Date().toLocaleDateString('fr-FR');
    const periodeLabel = options.periode || 'Toutes les periodes';
    const enseignantLabel = options.enseignantNom || 'Enseignant';

    y = pageHeight - 110;
    pushLine(`Enseignant : ${enseignantLabel}`, marginLeft, y, 'F2', 10);
    pushLine(`Date d'export : ${dateGen}`, 380, y, 'F1', 10, '0.35 0.42 0.50');
    y -= 16;
    pushLine(`Periode : ${periodeLabel}`, marginLeft, y, 'F1', 10, '0.35 0.42 0.50');
    y -= 24;

    // Résumé KPI
    const resume = stats?.resume || {};
    const kpis = [
        ['Seances', resume.totalSeances ?? 0],
        ['Absences', resume.totalAbsences ?? 0],
        ['Retards', resume.totalRetards ?? 0],
        ['En alerte', resume.etudiantsEnAlerte ?? 0]
    ];
    const boxW = 122;
    const boxGap = 9;
    kpis.forEach(([label, val], idx) => {
        const bx = marginLeft + idx * (boxW + boxGap);
        drawRect(bx, y - 34, boxW, 42, '0.94 0.96 0.99');
        pushLine(label, bx + 10, y - 8, 'F1', 9, '0.35 0.42 0.50');
        pushLine(String(val), bx + 10, y - 26, 'F2', 14, idx === 3 ? '0.75 0.22 0.17' : '0.08 0.22 0.39');
    });
    y -= 58;

    // Section 1 : Par module et groupe
    pushLine('1. Synthese par module et groupe', marginLeft, y, 'F2', 12, '0.08 0.22 0.39');
    y -= 18;
    drawRect(marginLeft, y - 6, pageWidth - marginLeft * 2, 20, '0.90 0.93 0.97');
    pushLine('Module', marginLeft + 6, y, 'F2', 9);
    pushLine('Groupe', 225, y, 'F2', 9);
    pushLine('Seanc.', 295, y, 'F2', 9);
    pushLine('Pres.', 340, y, 'F2', 9);
    pushLine('Abs.', 382, y, 'F2', 9);
    pushLine('Ret.', 420, y, 'F2', 9);
    pushLine('Taux', 465, y, 'F2', 9);
    y -= 20;

    const modulesGroupes = stats?.modulesGroupes || [];
    if (modulesGroupes.length === 0) {
        pushLine('Aucune donnee pour la periode selectionnee.', marginLeft + 6, y, 'F1', 9, '0.4 0.45 0.52');
        y -= 18;
    } else {
        modulesGroupes.forEach((mg) => {
            ensureSpace(20);
            pushLine(truncate(`${mg.moduleCode} - ${mg.moduleNom}`, 32), marginLeft + 6, y, 'F1', 8.5);
            pushLine(truncate(mg.groupeCode, 12), 225, y, 'F1', 8.5);
            pushLine(String(mg.nbSeances ?? 0), 295, y, 'F1', 8.5);
            pushLine(String(mg.presents ?? 0), 340, y, 'F1', 8.5);
            pushLine(String(mg.absents ?? 0), 382, y, 'F1', 8.5);
            pushLine(String(mg.retards ?? 0), 420, y, 'F1', 8.5);
            pushLine(`${mg.tauxAbsenteisme ?? 0}%`, 465, y, 'F2', 8.5);
            drawRule(marginLeft, y - 5, pageWidth - marginLeft);
            y -= 18;
        });
    }

    y -= 18;
    ensureSpace(60);

    // Section 2 : Suivi par étudiant
    pushLine('2. Suivi individuel par etudiant', marginLeft, y, 'F2', 12, '0.08 0.22 0.39');
    y -= 18;
    drawRect(marginLeft, y - 6, pageWidth - marginLeft * 2, 20, '0.90 0.93 0.97');
    pushLine('Matricule', marginLeft + 6, y, 'F2', 9);
    pushLine('Etudiant', 115, y, 'F2', 9);
    pushLine('Module', 245, y, 'F2', 9);
    pushLine('Abs.', 365, y, 'F2', 9);
    pushLine('Ret.', 400, y, 'F2', 9);
    pushLine('Seuil', 435, y, 'F2', 9);
    pushLine('Etat', 475, y, 'F2', 9);
    y -= 20;

    const etudiants = stats?.etudiants || [];
    if (etudiants.length === 0) {
        pushLine('Aucun etudiant trouve pour la periode selectionnee.', marginLeft + 6, y, 'F1', 9, '0.4 0.45 0.52');
        y -= 18;
    } else {
        etudiants.forEach((e) => {
            ensureSpace(20);
            pushLine(truncate(e.matricule, 14), marginLeft + 6, y, 'F1', 8.5);
            pushLine(truncate(`${e.prenom || ''} ${e.nom || ''}`.trim(), 24), 115, y, 'F1', 8.5);
            pushLine(truncate(e.moduleCode, 18), 245, y, 'F1', 8.5);
            pushLine(String(e.absents ?? 0), 365, y, 'F1', 8.5);
            pushLine(String(e.retards ?? 0), 400, y, 'F1', 8.5);
            pushLine(String(e.seuilMax ?? 3), 435, y, 'F1', 8.5);
            pushLine(
                e.seuilDepasse ? 'ALERTE' : 'Normal',
                475,
                y,
                e.seuilDepasse ? 'F2' : 'F1',
                8.5,
                e.seuilDepasse ? '0.75 0.22 0.17' : '0.12 0.52 0.29'
            );
            drawRule(marginLeft, y - 5, pageWidth - marginLeft);
            y -= 18;
        });
    }

    if (currentOps.length > 0) {
        pages.push(currentOps.join('\n'));
    }

    // Assemblage du fichier PDF
    const objects = [];
    const addObject = (body) => {
        objects.push(body);
        return objects.length;
    };

    const catalogId = addObject(''); // placeholder
    const pagesId = addObject(''); // placeholder
    const fontRegularId = addObject('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>');
    const fontBoldId = addObject('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>');

    const pageIds = [];
    pages.forEach((stream) => {
        const contentLen = Buffer.byteLength(stream, 'utf8');
        const contentId = addObject(`<< /Length ${contentLen} >>\nstream\n${stream}\nendstream`);
        const pageId = addObject(
            `<< /Type /Page /Parent ${pagesId} 0 R /MediaBox [0 0 ${pageWidth} ${pageHeight}] ` +
            `/Resources << /Font << /F1 ${fontRegularId} 0 R /F2 ${fontBoldId} 0 R >> >> ` +
            `/Contents ${contentId} 0 R >>`
        );
        pageIds.push(pageId);
    });

    objects[catalogId - 1] = `<< /Type /Catalog /Pages ${pagesId} 0 R >>`;
    objects[pagesId - 1] = `<< /Type /Pages /Kids [${pageIds.map((id) => `${id} 0 R`).join(' ')}] /Count ${pageIds.length} >>`;

    let pdf = '%PDF-1.4\n';
    const offsets = [0];
    objects.forEach((obj, idx) => {
        offsets.push(Buffer.byteLength(pdf, 'utf8'));
        pdf += `${idx + 1} 0 obj\n${obj}\nendobj\n`;
    });

    const xrefOffset = Buffer.byteLength(pdf, 'utf8');
    pdf += `xref\n0 ${objects.length + 1}\n`;
    pdf += '0000000000 65535 f \n';
    for (let i = 1; i <= objects.length; i += 1) {
        pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
    }
    pdf += `trailer\n<< /Size ${objects.length + 1} /Root ${catalogId} 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`;

    return Buffer.from(pdf, 'utf8');
}

module.exports = {
    buildStatistiquesPdf,
    normalizeText
};
