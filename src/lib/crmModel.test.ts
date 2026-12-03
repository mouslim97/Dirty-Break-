import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import { CONTACTS_CSV_RAW } from '../data/contactsCsvRaw.ts';
import {
  buildContactsCsv,
  classifyContact,
  computeCrmSummary,
  computeSimulatedDishPrice,
  createInitialCrmState,
  formatItalianDate,
  moveB2BDeal,
  openSupportTicket,
  parseContactsCsv,
  readUtmFromSearch,
  resolveSupportTicket,
  simulateContactAppActivated,
  simulateContactMealReservation,
  simulateContactOrderPaidAndCollected,
  simulateContactPromoActivated,
  simulateOrderRefund,
  simulatePrimaFilaSignup,
} from './crmModel.ts';

test('Bundled CONTACTS_CSV_RAW matches uploaded CSV file 02_Contatti_demo_arricchiti_125b097f.csv exactly', () => {
  const diskCsv = fs
    .readFileSync('public/assets/aistudio/02_Contatti_demo_arricchiti_125b097f.csv', 'utf8')
    .replace(/^\uFEFF/, '')
    .replace(/\r\n/g, '\n')
    .trim();
  assert.equal(CONTACTS_CSV_RAW.trim(), diskCsv);
});

test('Initial CRM state imports 20 contacts with exact required counts and segments (6 Curious, 3 Hungry, 1 Loyal)', () => {
  const crm = createInitialCrmState();
  assert.equal(crm.contacts.length, 20);

  const summary = computeCrmSummary(crm.contacts);
  assert.equal(summary.totalContacts, 20);
  assert.equal(summary.internalContacts, 2);
  assert.equal(summary.externalContacts, 18);
  assert.equal(summary.pilotCampusCount, 14);
  assert.equal(summary.customerCount, 5);
  assert.equal(summary.totalValidOrders, 23);

  assert.equal(summary.lifecycleCounts.Lead, 9);
  assert.equal(summary.lifecycleCounts['Marketing Qualified Lead'], 1);
  assert.equal(summary.lifecycleCounts['Sales Qualified Lead'], 3);
  assert.equal(summary.lifecycleCounts.Customer, 5);
  assert.equal(summary.lifecycleCounts.Other, 2);

  assert.equal(summary.segmentCounts.fitTotal, 14);
  assert.equal(summary.segmentCounts.curious, 6);
  assert.equal(summary.segmentCounts.hungry, 3);
  assert.equal(summary.segmentCounts.loyal, 1);

  // Check Contenuti visti parsing & Italian date formatting
  const luca = crm.contacts.find((c) => c.email === 'luca.ferraro@esempio.it');
  assert.ok(luca);
  assert.deepEqual(luca.contenutiVisti, [
    'Teaser lancio',
    'Prima Fila meta prezzo',
    'Menu Classic',
    'Break Pass',
  ]);
  assert.equal(formatItalianDate(luca.dataPrimoAcquisto), '01/03/2027');

  // Check out-of-campus contact (Lorenzo Marino @ Bocconi) excluded from FIT/Curious/Hungry/Loyal
  const lorenzo = crm.contacts.find((c) => c.email === 'lorenzo.marino@esempio.it');
  assert.ok(lorenzo);
  assert.equal(classifyContact(lorenzo).isFit, false);
  assert.equal(classifyContact(lorenzo).segment, 'Nessuno');
});

test('Mandatory journey: Signup (21) -> App+Promo SQL (Hungry) -> 1st Order (6 cust, 24 orders, excludes Hungry) -> 2nd Order (still 6 cust, 25 orders)', () => {
  let crm = createInitialCrmState();
  assert.equal(crm.demoDate, '2027-03-03');

  // 1. Simulazione iscrizione Prima Fila (pilot campus student) -> 21 contacts
  const signup = simulatePrimaFilaSignup(crm, {
    firstName: 'Elena',
    lastName: 'Neri',
    email: 'elena.neri@example.invalid',
    ateneo: 'Politecnico - Leonardo',
    tipoDiCorso: 'Magistrale',
    canaleDiProvenienza: 'TikTok Ads',
    utmSource: 'tiktok',
    utmMedium: 'paid_social',
    utmCampaign: 'prima_fila_marzo',
    consentPromo: true,
    consentService: true,
  });
  crm = signup.crm;
  assert.equal(signup.deduplicated, false);

  // Re-submitting same email does not duplicate contact
  const dupSignup = simulatePrimaFilaSignup(crm, {
    firstName: 'Elena',
    lastName: 'Neri',
    email: 'elena.neri@example.invalid',
    ateneo: 'Politecnico - Leonardo',
    tipoDiCorso: 'Magistrale',
    canaleDiProvenienza: 'TikTok Ads',
    consentPromo: true,
    consentService: true,
  });
  assert.equal(dupSignup.deduplicated, true);
  assert.equal(dupSignup.crm.contacts.length, 21);

  let s = computeCrmSummary(crm.contacts);
  assert.equal(s.totalContacts, 21);
  assert.equal(s.pilotCampusCount, 15);
  assert.equal(s.segmentCounts.curious, 7);

  // 2. App + Promo activation -> SQL & Hungry
  crm = simulateContactAppActivated(crm, 'elena.neri@example.invalid');
  crm = simulateContactPromoActivated(crm, 'elena.neri@example.invalid');
  const elenaSql = crm.contacts.find((c) => c.id === 'elena.neri@example.invalid')!;
  assert.equal(elenaSql.lifecycleStage, 'Sales Qualified Lead');
  assert.equal(elenaSql.codiceMetaPrezzoAttivato, true);
  assert.equal(elenaSql.codiceMetaPrezzoUsato, false);
  assert.equal(classifyContact(elenaSql).segment, 'Hungry');

  s = computeCrmSummary(crm.contacts);
  assert.equal(s.lifecycleCounts['Sales Qualified Lead'], 4);
  assert.equal(s.segmentCounts.curious, 6);
  assert.equal(s.segmentCounts.hungry, 4);

  // Promo 3.45 only applies in 1-7/03/2027 launch window and only for Classic
  const promoPrice = computeSimulatedDishPrice(elenaSql, false, '2027-03-03');
  assert.equal(promoPrice.price, 3.45);
  assert.equal(promoPrice.usedPromo, true);
  const outOfWindowPrice = computeSimulatedDishPrice(elenaSql, false, '2027-03-10');
  assert.equal(outOfWindowPrice.price, 6.9);
  assert.equal(outOfWindowPrice.usedPromo, false);

  // 3. Reserve + First Payment -> 6 Customer, 24 orders, excludes Customer from Hungry
  crm = simulateContactMealReservation(crm, 'elena.neri@example.invalid', {
    id: 'burger',
    name: 'Smoky Beef Burger',
    isTrend: false,
  }).crm;
  crm = simulateContactOrderPaidAndCollected(crm, 'elena.neri@example.invalid').crm;

  const elenaCust = crm.contacts.find((c) => c.id === 'elena.neri@example.invalid')!;
  assert.equal(elenaCust.lifecycleStage, 'Customer');
  assert.equal(elenaCust.codiceMetaPrezzoUsato, true);
  assert.equal(elenaCust.numeroAcquisti, 1);
  assert.equal(elenaCust.dataPrimoAcquisto, '2027-03-03');
  // Must be excluded from Hungry once Customer
  assert.equal(classifyContact(elenaCust).segment, 'Nessuno');

  s = computeCrmSummary(crm.contacts);
  assert.equal(s.customerCount, 6);
  assert.equal(s.totalValidOrders, 24);
  assert.equal(s.segmentCounts.hungry, 3);

  // 4. Second Purchase -> Customers still 6, Orders = 25
  const second = simulateContactOrderPaidAndCollected(crm, 'elena.neri@example.invalid', {
    id: 'lasagna',
    name: 'Dirty Beef Lasagna',
    isTrend: false,
  });
  crm = second.crm;
  assert.equal(second.order?.pricePaid, 6.9);

  s = computeCrmSummary(crm.contacts);
  assert.equal(s.customerCount, 6);
  assert.equal(s.totalValidOrders, 25);

  // Storno / refund excludes cancelled order from valid purchases
  crm = simulateOrderRefund(crm, second.order!.id);
  s = computeCrmSummary(crm.contacts);
  assert.equal(s.totalValidOrders, 24);
});

test('B2B Deals stay isolated from B2C contacts; Support tickets log open/resolve; UTM & CSV export work', () => {
  let crm = createInitialCrmState();
  const statale = crm.deals.find((d) => d.title.includes('Statale'));
  assert.ok(statale);
  assert.equal(statale.stage, 'Incontro');
  assert.equal(statale.probability, 20);

  const beforeContactsJson = JSON.stringify(crm.contacts);
  crm = moveB2BDeal(crm, statale.id, 'Sopralluogo', 'Sopralluogo pianificato in edificio centrale');
  assert.equal(crm.deals.find((d) => d.id === statale.id)?.stage, 'Sopralluogo');
  assert.equal(crm.deals.find((d) => d.id === statale.id)?.probability, 40);
  assert.equal(crm.dealLogs.length, 1);
  // B2C contacts untouched
  assert.equal(JSON.stringify(crm.contacts), beforeContactsJson);

  // Tickets open/resolve
  crm = openSupportTicket(crm, {
    subject: 'Ritiro bloccato test',
    description: 'Simulazione guasto erogatore',
    campus: 'Politecnico - Leonardo',
    contactId: 'luca.ferraro@esempio.it',
    category: 'Erogazione distributore',
  });
  assert.equal(crm.tickets[0].status, 'Aperto');
  crm = resolveSupportTicket(crm, crm.tickets[0].id, 'Rimborso simulato confermato');
  assert.equal(crm.tickets[0].status, 'Risolto');

  // UTM reader & CSV export
  const utm = readUtmFromSearch('?utm_source=ig_ads&utm_medium=cpc&utm_campaign=prima_fila');
  assert.equal(utm.utmSource, 'ig_ads');
  assert.equal(utm.utmCampaign, 'prima_fila');

  const csvOut = buildContactsCsv(parseContactsCsv());
  assert.ok(csvOut.includes('Luca'));
  assert.ok(csvOut.includes('Curious'));
});
