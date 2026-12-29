const MONTHS = ['JAN','FÉV','MAR','AVR','MAI','JUIN','JUIL','AOÛT','SEP','OCT','NOV','DÉC'];

// Convertit la valeur d'un <input type="date"> (AAAA-MM-JJ) en JJ/MM/AAAA.
export function formatDate(value) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  return match ? `${match[3]}/${match[2]}/${match[1]}` : value;
}

// Libellé du mois d'une date JJ/MM/AAAA.
export function monthLabel(value) {
  return MONTHS[Number(value.slice(3, 5)) - 1] || '';
}
