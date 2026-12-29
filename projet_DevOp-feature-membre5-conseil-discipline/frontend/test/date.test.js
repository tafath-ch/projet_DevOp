import { test } from 'node:test';
import assert from 'node:assert/strict';
import { formatDate, monthLabel } from '../src/utils/date.js';

test('formatDate convertit la date saisie', () => {
  assert.equal(formatDate('2027-01-05'), '05/01/2027');
  assert.equal(formatDate('05/01/2027'), '05/01/2027');
});

test('monthLabel retourne le bon mois', () => {
  assert.equal(monthLabel('05/01/2027'), 'JAN');
  assert.equal(monthLabel('24/11/2026'), 'NOV');
});
