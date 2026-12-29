// Regressietests voor de rekentool eigenwoningschuld.
// Draaien: node tests/casussen.js   (vereist Playwright met Chromium)
const { chromium } = require('playwright');
const path = require('path');
const URL = 'file://' + path.resolve(__dirname, '..', 'index.html');

const casussen = [
  { naam: 'Voorbeeldcasus bij openen', schoon: false,
    verwacht: { 'out-ews': '€ 363.816', 'out-bestaand': '€ 260.000', 'out-nieuw': '€ 103.816', 'out-box3': '€ 106.184' } },
  { naam: 'Belastingdienst: eigenwoningschuld met reserve en financieringskosten',
    velden: { koopsom: '220000', obd: '15000', hypotheek: '240000', fink: '6000', verkoop: '176000', verkoopkosten: '1000', ewsoud: '100000', rente: '4,00' },
    klik: ['#heeftewr button[data-v="1"]'],
    verwacht: { 'out-ews': '€ 164.103', 'out-box3': '€ 75.897' } },
  { naam: 'Harry en Sabine: renteverleden tot 2031',
    velden: { koopsom: '150000', hypotheek: '150000', bestaand: '8000', startjaar: '2001', verledenbedrag: '158823', verledenmnd: '300' },
    verwacht: { 'out-bestaand': '€ 8.000', 'out-nieuw': '€ 142.000', 'out-verleden': '€ 142.000 · nog 60 mnd aftrek', 'out-termijn': '5 jaar (tot 2031)' } },
  { naam: 'Anita en John: verleden vervallen',
    velden: { verbouw: '210000', hypotheek: '210000' },
    verwacht: { 'out-nieuw': '€ 210.000', 'out-looptijd': '360 maanden', 'out-verleden': '—' } },
  { naam: 'Bernard A: geen overgangsrecht, reserve, renteverleden',
    velden: { koopsom: '310000', hypotheek: '310000', bestaand: '120000', startjaar: '2010', verledenbedrag: '120000', verledenmnd: '192' },
    kies: { herkomst: 'verhuurd' }, reserve: ['110000', '2026'],
    verwacht: { 'out-ews': '€ 200.000', 'out-bestaand': '€ 0', 'out-box3': '€ 110.000', 'out-verleden': '€ 120.000 · nog 168 mnd aftrek' } },
  { naam: 'Bernard B: art. 10bis.1 lid 5',
    velden: { koopsom: '310000', hypotheek: '310000', bestaand: '120000', startjaar: '2010' }, kies: { herkomst: 'dubbel' },
    verwacht: { 'out-bestaand': '€ 120.000', 'out-nieuw': '€ 190.000' } },
  { naam: 'Art. 10bis.1 lid 6: eerste woning met € 170.000 schuld',
    velden: { koopsom: '310000', hypotheek: '310000', bestaand: '120000', startjaar: '2010', schuldeerste: '170000' },
    kies: { herkomst: 'dubbel' }, klikNa: ['#eerstenog button[data-v="0"]'],
    verwacht: { 'out-bestaand': '€ 70.000', 'out-nieuw': '€ 240.000' } },
  { naam: 'Terugkeer na verhuur: overgangsrecht herleeft',
    velden: { koopsom: '200000', hypotheek: '150000', bestaand: '150000', startjaar: '2008' }, kies: { herkomst: 'terugkeer' },
    verwacht: { 'out-bestaand': '€ 150.000', 'out-nieuw': '€ 0' } },
  { naam: 'Verhuur en nieuwe aankoop: geen overgangsrecht',
    velden: { koopsom: '400000', hypotheek: '150000', bestaand: '150000', startjaar: '2008' }, kies: { herkomst: 'verhuurd' },
    verwacht: { 'out-bestaand': '€ 0', 'out-nieuw': '€ 150.000' } },
  { naam: 'Kan-bepaling toegepast',
    velden: { koopsom: '375000', hypotheek: '100000', bestaandpartner: '100000' }, klik: ['#heeftpartner button[data-v="1"]'],
    verwacht: { 'out-bestaand': '€ 100.000', 'out-nieuw': '€ 0' } },
  { naam: 'Verhuizen en verbouwen: standaard',
    velden: { koopsom: '630000', verbouw: '150000', verkoop: '540000', ewsoud: '410000', hypotheek: '500000', voortzetten: '410000', aflosstand: '160', rente: '4,00' },
    klik: ['#heeftewr button[data-v="1"]'],
    verwacht: { 'out-ews': '€ 500.000', 'out-voortgezet': '€ 410.000 in 200 mnd', 'out-annuiteit': '€ 3.241,67 p/m' } },
  { naam: 'Verhuizen en verbouwen: vooraf aflossen',
    velden: { koopsom: '630000', verbouw: '150000', verkoop: '540000', ewsoud: '260000', hypotheek: '500000', voortzetten: '260000', aflosstand: '160', rente: '4,00' },
    klik: ['#heeftewr button[data-v="1"]'],
    verwacht: { 'out-ews': '€ 500.000', 'out-voortgezet': '€ 260.000 in 200 mnd', 'out-annuiteit': '€ 2.929,01 p/m' } },
  { naam: 'KEW zonder inkorting',
    velden: { koopsom: '450000', hypotheek: '340000', bestaand: '200000', vrijbenut: '60000' },
    verwacht: { 'out-bestaand': '€ 200.000', 'out-nieuw': '€ 140.000' } },
  { naam: 'KEW met inkorting (art. 10bis.11)',
    velden: { koopsom: '200000', hypotheek: '85000', bestaand: '275000', vrijbenut: '140000' },
    verwacht: { 'out-bestaand': '€ 60.000', 'out-nieuw': '€ 25.000' } },
  { naam: 'Anja: looptijd verstreken',
    velden: { koopsom: '300000', verbouw: '100000', hypotheek: '400000', bestaand: '300000', startjaar: '1997', verledenbedrag: '400000', verledenmnd: '360' },
    verwacht: { 'out-ews': '€ 300.000', 'out-box3': '€ 100.000' } },
  { naam: 'Ineke: gemengde lening',
    velden: { 'gl-totaal': '270000', 'gl-bews': '90000', 'gl-aflossing': '90000' },
    verwacht: { 'out-gemengd': 'bestaand € 60.000 · nieuw € 120.000' } },
  { naam: 'Reserve partner (art. 3.119a lid 4)', schoon: false,
    velden: { ewrpartner: '40000' },
    verwacht: { 'out-ews': '€ 323.816', 'out-box3': '€ 146.184' } },
  { naam: 'Relatiebreuk (art. 3.111 lid 4): twee jaar',
    velden: { koopsom: '300000', hypotheek: '200000' }, kies: { woningstatus: 'relatie' }, veldenNa: { statusjaar: '2025' },
    verwacht: { 'out-ews': '€ 200.000', 'out-status': 'Eigen woning tot en met 2027' } },
  { naam: 'Half jaar eigen woning: rente naar tijdsgelang',
    velden: { koopsom: '300000', hypotheek: '200000', rente: '4,00', mndjaar: '6' },
    bevat: { 'out-box1': 'Af: aftrekbare rente box 1€ -4.000' } },
  { naam: 'Apart rentepercentage bestaand deel',
    velden: { koopsom: '300000', hypotheek: '200000', bestaand: '100000', rente: '4,00', rentebestaand: '2,00' },
    bevat: { 'out-box1': 'Af: aftrekbare rente box 1€ -6.000' } },
  { naam: 'Partner: gezamenlijk saldo en belastingeffect per persoon',
    velden: { koopsom: '400000', hypotheek: '150000', woz: '400000', rente: '4,00', ewspartner: '150000', inkomen: '100000', inkomenpartner: '30000', toedeling: '50' },
    klik: ['#heeftpartner button[data-v="1"]'], kies: { ewfaandeel: '50' },
    bevat: { 'out-box1': 'gezamenlijk€ -10.600', 'out-partner': 'Belastingeffect belastingplichtige€ -1.907' } },
  { naam: 'Partner: totaal en gunstigste verdeling',
    velden: { koopsom: '400000', hypotheek: '150000', woz: '400000', rente: '4,00', ewspartner: '150000', inkomen: '100000', inkomenpartner: '30000', toedeling: '50' },
    klik: ['#heeftpartner button[data-v="1"]'], kies: { ewfaandeel: '50' },
    bevat: { 'out-partner': 'Belastingvoordeel samen€ -3.802', 'out-partnertekst': 'Met 100% bij de belastingplichtige' } },
  { naam: 'Partner: gezamenlijke Hillen-aftrek (art. 3.123a lid 3)',
    velden: { koopsom: '400000', hypotheek: '10000', woz: '400000', rente: '4,00' },
    klik: ['#heeftpartner button[data-v="1"]'], kies: { ewfaandeel: '50' },
    bevat: { 'out-box1': 'Belastbaar saldo, gezamenlijk€ 281' } },
  { naam: 'Partner: lening hoger dan kosten na reserve',
    velden: { koopsom: '400000', hypotheek: '150000', woz: '400000', rente: '4,00', ewspartner: '250000', kostenpartner: '300000', ewrpartnereigen: '100000' },
    klik: ['#heeftpartner button[data-v="1"]'], kies: { ewfaandeel: '50' },
    bevat: { 'out-partner': 'Eigenwoningschuld partner box 1€ 200.000', 'out-box1': 'Af: aftrekbare rente partner€ -8.000' } },
  { naam: 'Partner: box 3-deel zichtbaar',
    velden: { koopsom: '400000', hypotheek: '150000', woz: '400000', rente: '4,00', ewspartner: '250000', kostenpartner: '300000', ewrpartnereigen: '100000' },
    klik: ['#heeftpartner button[data-v="1"]'], kies: { ewfaandeel: '50' },
    bevat: { 'out-partner': 'Schuld partner box 3€ 50.000' } },
  { naam: 'Partner: nieuw deel zonder aflossing naar box 3',
    velden: { koopsom: '400000', hypotheek: '150000', woz: '400000', rente: '4,00', ewspartner: '150000', bewspartner: '100000' },
    klik: ['#heeftpartner button[data-v="1"]', '#aflospartner button[data-v="0"]'], kies: { ewfaandeel: '50' },
    bevat: { 'out-partner': 'Eigenwoningschuld partner box 1€ 100.000', 'out-box1': 'Af: aftrekbare rente partner€ -4.000' } },
  { naam: 'Partner zonder aandeel in de woning: geen eigenwoningschuld',
    velden: { koopsom: '400000', hypotheek: '150000', woz: '400000', rente: '4,00', ewspartner: '150000' },
    klik: ['#heeftpartner button[data-v="1"]'],
    bevat: { 'out-partner': 'Eigenwoningschuld partner box 1€ 0', 'out-box1': 'Negatief saldo (aftrekpost)€ -4.600' } },
  { naam: 'Partner: resterende reserve belastingplichtige verlaagt schuld partner (lid 4)',
    velden: { koopsom: '200000', hypotheek: '150000', rente: '4,00', ewspartner: '150000', kostenpartner: '200000' }, reserve: ['260000', '2026'],
    klik: ['#heeftewr button[data-v="1"]', '#heeftpartner button[data-v="1"]', '#samenvoor button[data-v="1"]'],
    verwacht: { 'out-ews': '€ 0', 'out-ewrrest': 'Volledig benut' },
    bevat: { 'out-tabel': 'Reserve ingezet bij partner (art. 3.119aa lid 2 b)€ 60.000', 'out-partner': 'Eigenwoningschuld partner box 1€ 90.000', 'out-box1': 'Af: aftrekbare rente partner€ -3.600' } },
  { naam: 'Partner: lid 4 niet toegepast zonder eerdere gezamenlijke woning',
    velden: { koopsom: '200000', hypotheek: '150000', rente: '4,00', ewspartner: '150000', kostenpartner: '200000' }, reserve: ['260000', '2026'],
    klik: ['#heeftewr button[data-v="1"]', '#heeftpartner button[data-v="1"]'],
    bevat: { 'out-partner': 'Eigenwoningschuld partner box 1€ 150.000' } },
  { naam: 'Reserve belastingplichtige deels ingezet bij partner: restant blijft staan',
    velden: { koopsom: '200000', hypotheek: '150000', rente: '4,00', ewspartner: '40000', kostenpartner: '200000' }, reserve: ['260000', '2026'],
    klik: ['#heeftewr button[data-v="1"]', '#heeftpartner button[data-v="1"]', '#samenvoor button[data-v="1"]'],
    bevat: { 'out-tabel': 'Resterende eigenwoningreserve€ 20.000', 'out-partner': 'Eigenwoningschuld partner box 1€ 0' } },
  { naam: 'Reserve partner neemt af na verlaging (art. 3.119aa lid 2 b)', schoon: false,
    velden: { ewrpartner: '40000' },
    bevat: { 'out-tabel': 'Resterende eigenwoningreserve partner (art. 3.119aa lid 2 b)€ 0' } },
  { naam: 'Te koop staande woning, termijn verlopen',
    velden: { koopsom: '300000', hypotheek: '200000' }, kies: { woningstatus: 'tekoop' }, veldenNa: { statusjaar: '2021' },
    verwacht: { 'out-ews': '€ 0', 'out-box3': '€ 200.000', 'out-status': 'Termijn verlopen in 2024' } },
];

(async () => {
  const browser = await chromium.launch();
  let fouten = 0;
  for (const c of casussen) {
    const p = await browser.newPage();
    const scriptfouten = []; p.on('pageerror', e => scriptfouten.push(e.message));
    await p.goto(URL);
    if (c.schoon !== false) {
      await p.click('#leeg');
      await p.click('#heeftewr button[data-v="0"]');
      await p.click('#heeftpartner button[data-v="0"]');
      await p.fill('#fink', '0');
    }
    for (const k of c.klik || []) await p.click(k);
    for (const id in c.kies || {}) await p.selectOption('#' + id, c.kies[id]);
    for (const k of c.klikNa || []) await p.click(k);
    if (c.reserve) { await p.click('#res-add'); await p.fill('.res-bedrag', c.reserve[0]); await p.fill('.res-jaar', c.reserve[1]); }
    for (const id in c.velden || {}) await p.fill('#' + id, c.velden[id]);
    for (const id in c.veldenNa || {}) await p.fill('#' + id, c.veldenNa[id]);
    const mis = [];
    for (const id in c.verwacht) {
      const gevonden = (await p.textContent('#' + id)).trim();
      if (gevonden !== c.verwacht[id]) mis.push(`${id}: verwacht "${c.verwacht[id]}", gevonden "${gevonden}"`);
    }
    for (const id in c.bevat || {}) {
      const gevonden = (await p.textContent('#' + id)).replace(/\s+/g, ' ');
      if (!gevonden.includes(c.bevat[id])) mis.push(`${id}: "${c.bevat[id]}" niet gevonden in "${gevonden.trim()}"`);
    }
    for (const f of scriptfouten) mis.push('scriptfout: ' + f);
    console.log((mis.length ? 'FOUT  ' : 'ok    ') + c.naam + (mis.length ? '\n        ' + mis.join('\n        ') : ''));
    fouten += mis.length ? 1 : 0;
    await p.close();
  }
  await browser.close();
  console.log(`\n${casussen.length - fouten} van ${casussen.length} casussen geslaagd`);
  process.exit(fouten ? 1 : 0);
})();
