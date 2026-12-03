import assert from 'node:assert/strict';
import test from 'node:test';
import { CONTACTS_CSV_RAW } from '../data/contactsCsvRaw.ts';
import {
  buildContactsCsv,
  classifyContact,
  computeCrmSummary,
  computeSimulatedDishPrice,
  createInitialCrmState,
  formatItalianDate,
  isEligibleForPassSessioneProposal,
  moveB2BDeal,
  openSupportTicket,
  parseContactsCsv,
  readUtmFromSearch,
  resolveSupportTicket,
  simulateContactAppActivated,
  simulateContactMealReservation,
  simulateContactOrderPaidAndCollected,
  simulateContactPassSessioneExpired,
  simulateContactPassSessionePurchase,
  simulateContactPromoActivated,
  simulateOrderRefund,
  simulatePrimaFilaSignup,
} from './crmModel.ts';

test('Updated CONTACTS_CSV_RAW contains 20 contacts with 18-34 age brackets, 3 attendance types, and Pass Sessione fields', () => {
  const contacts = parseContactsCsv(CONTACTS_CSV_RAW);
  assert.equal(contacts.length, 20);
  for (const c of contacts) {
    assert.ok(['Laurea', 'Bootcamp', 'Visita occasionale'].includes(c.tipoDiFrequentazione));
    assert.ok(['18-24', '25-34', 'Under 18', 'Over 34', 'Non applicabile'].includes(c.fasciaEta));
  }
});

test('Initial CRM state preserves 20 contacts, 14 pilot, 5 Customer, 23 orders, and Loyal >= 3 Classic (6 Curious, 3 Hungry, 2 Loyal, 1 Pass attivo)', () => {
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
  assert.equal(summary.segmentCounts.loyal, 2); // Luca Ferraro (5) + Sara Galli (3)
  assert.equal(summary.segmentCounts.activePassHolders, 1); // Alessandro Conti
  assert.equal(summary.activePassSessioneCount, 1);

  const luca = crm.contacts.find((c) => c.email === 'luca.ferraro@esempio.it')!;
  assert.deepEqual(luca.contenutiVisti, [
    'Teaser lancio',
    'Prima Fila meta prezzo',
    'Menu Classic',
    'Pass Sessione',
  ]);
  assert.equal(formatItalianDate(luca.dataPrimoAcquisto), '01/03/2027');
  assert.equal(classifyContact(luca).segment, 'Loyal');

  const sara = crm.contacts.find((c) => c.email === 'sara.galli@esempio.it')!;
  assert.equal(classifyContact(sara).segment, 'Loyal');
  assert.equal(isEligibleForPassSessioneProposal(sara), true);

  // Alessandro has active Pass Sessione -> excluded from Loyal, tracked in Titolari Pass Sessione attivo
  const alessandro = crm.contacts.find((c) => c.email === 'alessandro.conti@esempio.it')!;
  assert.equal(classifyContact(alessandro).isActivePassHolder, true);
  assert.equal(classifyContact(alessandro).segment, 'Nessuno');
  assert.equal(isEligibleForPassSessioneProposal(alessandro), false);

  // Out-of-campus contact excluded from FIT
  const lorenzo = crm.contacts.find((c) => c.email === 'lorenzo.marino@esempio.it')!;
  assert.equal(classifyContact(lorenzo).isFit, false);
});

test('Target Fit enforces 18-34 age bracket and Laurea/Bootcamp attendance strictly', () => {
  const crm = createInitialCrmState();

  const over34 = simulatePrimaFilaSignup(crm, {
    firstName: 'Marco',
    lastName: 'Senior',
    email: 'senior@example.invalid',
    ateneo: 'Politecnico - Leonardo',
    fasciaEta: 'Over 34',
    tipoDiFrequentazione: 'Laurea',
    canaleDiProvenienza: 'QR locandina',
    consentPromo: true,
    consentService: true,
  });
  assert.equal(classifyContact(over34.contact).isTargetAge, false);
  assert.equal(classifyContact(over34.contact).isFit, false);

  const occasional = simulatePrimaFilaSignup(crm, {
    firstName: 'Giulia',
    lastName: 'Ospite',
    email: 'ospite@example.invalid',
    ateneo: 'Universita di Milano-Bicocca',
    fasciaEta: '18-24',
    tipoDiFrequentazione: 'Visita occasionale',
    canaleDiProvenienza: 'QR locandina',
    consentPromo: true,
    consentService: true,
  });
  assert.equal(classifyContact(occasional.contact).isTargetAttendance, false);
  assert.equal(classifyContact(occasional.contact).isFit, false);

  const bootcampTarget = simulatePrimaFilaSignup(crm, {
    firstName: 'Elena',
    lastName: 'Boot',
    email: 'elena.boot@example.invalid',
    ateneo: 'Politecnico - Leonardo',
    fasciaEta: '25-34',
    tipoDiFrequentazione: 'Bootcamp',
    canaleDiProvenienza: 'TikTok Ads',
    consentPromo: true,
    consentService: true,
  });
  assert.equal(classifyContact(bootcampTarget.contact).isFit, true);
  assert.equal(classifyContact(bootcampTarget.contact).segment, 'Curious');
});

test('Mandatory journey + Pass Sessione 30m priority + repurchase KPI tracking within 60 days', () => {
  let crm = createInitialCrmState();
  assert.equal(crm.demoDate, '2027-03-03');

  const signup = simulatePrimaFilaSignup(crm, {
    firstName: 'Elena',
    lastName: 'Neri',
    email: 'elena.neri@example.invalid',
    ateneo: 'Politecnico - Leonardo',
    fasciaEta: '25-34',
    tipoDiFrequentazione: 'Bootcamp',
    canaleDiProvenienza: 'TikTok Ads',
    utmSource: 'tiktok',
    utmMedium: 'paid_social',
    utmCampaign: 'prima_fila_marzo',
    consentPromo: true,
    consentService: true,
  });
  crm = signup.crm;
  assert.equal(signup.deduplicated, false);

  const dupSignup = simulatePrimaFilaSignup(crm, {
    firstName: 'Elena',
    lastName: 'Neri',
    email: 'elena.neri@example.invalid',
    ateneo: 'Politecnico - Leonardo',
    fasciaEta: '25-34',
    tipoDiFrequentazione: 'Bootcamp',
    canaleDiProvenienza: 'TikTok Ads',
    consentPromo: true,
    consentService: true,
  });
  assert.equal(dupSignup.deduplicated, true);
  assert.equal(dupSignup.crm.contacts.length, 21);

  crm = simulateContactAppActivated(crm, 'elena.neri@example.invalid');
  crm = simulateContactPromoActivated(crm, 'elena.neri@example.invalid');
  const elenaSql = crm.contacts.find((c) => c.id === 'elena.neri@example.invalid')!;
  assert.equal(elenaSql.lifecycleStage, 'Sales Qualified Lead');
  assert.equal(classifyContact(elenaSql).segment, 'Hungry');

  // Promo 3.45 only applies in 1-7/03/2027 launch window and only for Classic
  assert.equal(computeSimulatedDishPrice(elenaSql, false, '2027-03-03').price, 3.45);
  assert.equal(computeSimulatedDishPrice(elenaSql, false, '2027-03-10').price, 6.9);

  // Standard 15-minute reservation + 1st order
  crm = simulateContactMealReservation(crm, 'elena.neri@example.invalid', {
    id: 'burger',
    name: 'Smoky Beef Burger',
    isTrend: false,
  }).crm;
  assert.equal(
    crm.contacts.find((c) => c.id === 'elena.neri@example.invalid')?.activeReservation?.reservationMinutes,
    15
  );
  crm = simulateContactOrderPaidAndCollected(crm, 'elena.neri@example.invalid').crm;

  let s = computeCrmSummary(crm.contacts);
  assert.equal(s.customerCount, 6);
  assert.equal(s.totalValidOrders, 24);
  assert.equal(s.segmentCounts.hungry, 3);

  // 2nd & 3rd Classic order -> promotes Elena to Loyal (>= 3 Classic in 30gg)
  const second = simulateContactOrderPaidAndCollected(crm, 'elena.neri@example.invalid', {
    id: 'lasagna',
    name: 'Dirty Beef Lasagna',
    isTrend: false,
  });
  crm = second.crm;
  assert.equal(second.order?.pricePaid, 6.9);

  // Refund reduces valid orders back to 24
  crm = simulateOrderRefund(crm, second.order!.id);
  assert.equal(computeCrmSummary(crm.contacts).totalValidOrders, 24);

  // Add 2 more Classic orders -> 3 valid Classic -> Loyal!
  crm = simulateContactOrderPaidAndCollected(crm, 'elena.neri@example.invalid', {
    id: 'lasagna',
    name: 'Dirty Beef Lasagna',
    isTrend: false,
  }).crm;
  crm = simulateContactOrderPaidAndCollected(crm, 'elena.neri@example.invalid', {
    id: 'mac',
    name: 'Cheesy Mac',
    isTrend: false,
  }).crm;

  const elenaLoyal = crm.contacts.find((c) => c.id === 'elena.neri@example.invalid')!;
  assert.equal(elenaLoyal.acquistiClassic30Giorni, 3);
  assert.equal(classifyContact(elenaLoyal).segment, 'Loyal');

  // Buy Pass Sessione #1 -> 5 credits, expires +30d, 30m priority reservation
  crm = simulateContactPassSessionePurchase(crm, 'elena.neri@example.invalid');
  const elenaPass = crm.contacts.find((c) => c.id === 'elena.neri@example.invalid')!;
  assert.equal(elenaPass.statoPassSessione, 'Attivo');
  assert.equal(elenaPass.creditiPassSessioneResidui, 5);
  assert.equal(elenaPass.dataScadenzaPassSessione, '2027-04-02');
  assert.equal(classifyContact(elenaPass).isActivePassHolder, true);
  assert.equal(classifyContact(elenaPass).segment, 'Nessuno'); // Excluded from Loyal once Pass active

  crm = simulateContactMealReservation(crm, 'elena.neri@example.invalid', {
    id: 'dubai-pancakes',
    name: 'Dubai Chocolate Pancakes',
    isTrend: false,
  }).crm;
  assert.equal(
    crm.contacts.find((c) => c.id === 'elena.neri@example.invalid')?.activeReservation?.reservationMinutes,
    30
  );
  crm = simulateContactOrderPaidAndCollected(crm, 'elena.neri@example.invalid').crm;
  assert.equal(
    crm.contacts.find((c) => c.id === 'elena.neri@example.invalid')?.creditiPassSessioneResidui,
    4
  );

  // Simulated expiry + repurchase on 2027-04-10 (within 60 days) -> tracks repurchase!
  crm = simulateContactPassSessioneExpired(crm, 'elena.neri@example.invalid');
  assert.equal(
    crm.contacts.find((c) => c.id === 'elena.neri@example.invalid')?.statoPassSessione,
    'Scaduto'
  );

  crm = { ...crm, demoDate: '2027-04-10' };
  crm = simulateContactPassSessionePurchase(crm, 'elena.neri@example.invalid');
  const elenaRepurchased = crm.contacts.find((c) => c.id === 'elena.neri@example.invalid')!;
  assert.equal(elenaRepurchased.numeroPassSessioneAcquistati, 2);
  assert.equal(elenaRepurchased.riacquistoPassEntro60Giorni, true);

  // Mature cohort KPI calculation at +65 days (2027-05-05)
  const matureSummary = computeCrmSummary(crm.contacts, '2027-05-05');
  assert.equal(matureSummary.passMatureCohortCount60d, 1);
  assert.equal(matureSummary.passRepurchaseCount60d, 1);
  assert.equal(matureSummary.passRepurchaseRate60d, 100);
});

test('B2B Deals stay isolated from B2C contacts; Support tickets log open/resolve; UTM & CSV export work', () => {
  let crm = createInitialCrmState();
  const statale = crm.deals.find((d) => d.title.includes('Statale'));
  assert.ok(statale);

  const beforeContactsJson = JSON.stringify(crm.contacts);
  crm = moveB2BDeal(crm, statale.id, 'Sopralluogo', 'Sopralluogo pianificato in edificio centrale');
  assert.equal(crm.deals.find((d) => d.id === statale.id)?.stage, 'Sopralluogo');
  assert.equal(crm.deals.find((d) => d.id === statale.id)?.probability, 40);
  assert.equal(JSON.stringify(crm.contacts), beforeContactsJson);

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

  const utm = readUtmFromSearch('?utm_source=ig_ads&utm_medium=cpc&utm_campaign=prima_fila');
  assert.equal(utm.utmSource, 'ig_ads');

  const csvOut = buildContactsCsv(parseContactsCsv());
  assert.ok(csvOut.includes('Luca'));
  assert.ok(csvOut.includes('Pass Sessione'));
  assert.ok(csvOut.includes('Tipo di frequentazione'));
});
