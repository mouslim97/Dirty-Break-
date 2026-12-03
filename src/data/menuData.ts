export type CampusId = 'Politecnico – Leonardo' | 'Milano-Bicocca';

export type DietaryTag = 'halal' | 'gf' | 'veg';

export type DietaryFilter = 'all' | DietaryTag;

export interface Dish {
  id: string;
  name: string;
  desc: string;
  tags: DietaryTag[];
  ingredients: string;
  allergens: string;
  kcalIndicative: number;
  prepSeconds: number;
  price: number;
  isTrend?: boolean;
  img: string;
}

export interface CampusInfo {
  id: CampusId;
  university: string;
  campusLabel: string;
  spotLabel: string;
  hoursLabel: string;
  statusNote: string;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export interface SeededLead {
  id: string;
  alias: string;
  campus: CampusId;
  stage: 'Scoperta' | 'Contatto' | 'Interesse' | 'Cliente' | 'Pass Sessione';
  purchases: number;
  hasPass: boolean;
  joinedAt: string;
}

export const CAMPUSES: CampusInfo[] = [
  {
    id: 'Politecnico – Leonardo',
    university: 'Politecnico di Milano',
    campusLabel: 'Campus Leonardo',
    spotLabel: 'Area studio / Edificio pilota (concept)',
    hoursLabel: '07:30 – 21:30 (simulato)',
    statusNote: 'Installazione e accordo con l’ateneo in fase concettuale',
  },
  {
    id: 'Milano-Bicocca',
    university: 'Università degli Studi di Milano-Bicocca',
    campusLabel: 'Campus pilota Bicocca',
    spotLabel: 'Atrio didattico / Edificio U6 (concept)',
    hoursLabel: '08:00 – 21:00 (simulato)',
    statusNote: 'Installazione e accordo con l’ateneo in fase concettuale',
  },
];

export const FILTER_OPTIONS: { id: DietaryFilter; label: string }[] = [
  { id: 'all', label: 'Tutti' },
  { id: 'halal', label: 'Halal' },
  { id: 'gf', label: 'Senza glutine' },
  { id: 'veg', label: 'Vegetariano' },
];

export const DIETARY_LABELS: Record<DietaryTag, string> = {
  halal: 'Halal previsto',
  gf: 'Senza glutine previsto',
  veg: 'Vegetariano previsto',
};

export const CLASSIC_DISHES: Dish[] = [
  {
    id: 'lasagna',
    name: 'Dirty Beef Lasagna',
    desc: 'Lasagna al ragù di manzo, doppio formaggio e cremosa besciamella.',
    tags: ['halal'],
    ingredients: 'Pasta fresca di semola, ragù di manzo halal previsto, pomodoro, besciamella e mix di formaggi.',
    allergens: 'Glutine e latte; possibile presenza di uova e sedano da verificare con il produttore.',
    kcalIndicative: 640,
    prepSeconds: 180,
    price: 6.9,
    img: '/assets/dishes/img_2.jpg',
  },
  {
    id: 'burger',
    name: 'Smoky Beef Burger',
    desc: 'Manzo sfilacciato, cheddar filante e salsa barbecue affumicata in un soffice panino brioche.',
    tags: ['halal'],
    ingredients: 'Pane brioche, manzo sfilacciato halal previsto, formaggio cheddar, salsa barbecue affumicata.',
    allergens: 'Glutine e latte; uova, senape e sesamo da verificare con il produttore.',
    kcalIndicative: 610,
    prepSeconds: 150,
    price: 6.9,
    img: '/assets/dishes/img_3.jpg',
  },
  {
    id: 'burrito',
    name: 'Spicy Chicken Burrito',
    desc: 'Pollo speziato, riso, fagioli, cheddar e salsa leggermente piccante.',
    tags: ['halal'],
    ingredients: 'Tortilla di frumento, pollo speziato halal previsto, riso, fagioli neri, cheddar, salsa piccante.',
    allergens: 'Glutine e latte; altri allergeni da verificare con il produttore.',
    kcalIndicative: 590,
    prepSeconds: 165,
    price: 6.9,
    img: '/assets/dishes/img_4.jpg',
  },
  {
    id: 'mac',
    name: 'Cheesy Mac',
    desc: 'Pasta avvolta in una cremosa salsa al formaggio. Comfort food senza carne.',
    tags: ['veg'],
    ingredients: 'Pasta di semola, latte, formaggi con caglio non animale da selezionare, pepe nero ed erba cipollina.',
    allergens: 'Glutine e latte; possibile presenza di senape da verificare con il produttore.',
    kcalIndicative: 560,
    prepSeconds: 140,
    price: 6.9,
    img: '/assets/dishes/img_5.jpg',
  },
  {
    id: 'dubai-pancakes',
    name: 'Dubai Chocolate Pancakes',
    desc: 'Pancake soffici con crema al pistacchio, cioccolato fuso, granella di pistacchi e topping croccante.',
    tags: ['veg', 'gf'],
    ingredients:
      'Pancake soffici, crema al pistacchio, cioccolato fuso, granella di pistacchi e topping croccante (ricetta vegetariana e senza glutine prevista, da verificare con il produttore).',
    allergens:
      'Latte, uova, pistacchi ed eventuale soia, da verificare. Idoneità senza glutine e vegetariana non ancora certificata.',
    kcalIndicative: 580,
    prepSeconds: 135,
    price: 6.9,
    img: '/assets/aistudio/Decadent_Dubai_Chocolate_Pancakes_2d18df0e.png',
  },
];

export const TREND_DISH: Dish = {
  id: 'trend-drop',
  name: 'Korean BBQ Loaded Fries',
  desc: 'Patatine croccanti cariche di manzo sfilacciato, salsa barbecue coreana lucida, cheddar fuso, cipollotto fresco e sesamo.',
  tags: ['halal'],
  ingredients:
    'Patate croccanti, manzo sfilacciato halal previsto, salsa Korean BBQ lucida, formaggio cheddar fuso, cipollotto fresco e semi di sesamo.',
  allergens:
    'Latte, soia e semi di sesamo; possibile presenza di glutine nella salsa e scheda nutrizionale da verificare con il produttore.',
  kcalIndicative: 690,
  prepSeconds: 170,
  price: 8.9,
  isTrend: true,
  img: '/assets/aistudio/Dirty_Break_Loaded_BBQ_Fries_e141a02d.png',
};

export const ALL_DISHES: Dish[] = [...CLASSIC_DISHES, TREND_DISH];

export const INITIAL_STOCK_BY_CAMPUS: Record<CampusId, Record<string, number>> = {
  'Politecnico – Leonardo': {
    lasagna: 5,
    burger: 4,
    burrito: 6,
    mac: 3,
    'dubai-pancakes': 4,
    'trend-drop': 2,
  },
  'Milano-Bicocca': {
    lasagna: 4,
    burger: 5,
    burrito: 3,
    mac: 4,
    'dubai-pancakes': 5,
    'trend-drop': 2,
  },
};

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'riserva',
    question: 'Come funziona la prenotazione e il riscaldamento al Corner?',
    answer:
      'Scegli il campus e il piatto desiderato: il distributore refrigerato blocca virtualmente la porzione per 15 minuti (30 minuti con prenotazione prioritaria per chi ha Pass Sessione attivo). Ritiri il pasto al distributore con il codice dimostrativo e poi lo riscaldi in uno dei cinque microonde della Heating Station separata, evitando file.',
  },
  {
    id: 'inclusivita',
    question: 'I piatti Halal, Senza glutine e Vegetariano sono già certificati?',
    answer:
      'No: questo è un prototipo universitario. Le etichette indicano i requisiti di progetto previsti (fornitori halal, controllo contaminazioni e ingredienti vegetariani) che dovranno essere verificati e certificati con il produttore prima del lancio reale.',
  },
  {
    id: 'pass-sessione',
    question: 'Cosa include Pass Sessione e come si usa?',
    answer:
      'Pass Sessione è un carnet prepagato da 29,90 € (simulati) con 5 crediti per piatti Classic (5,98 € a pasto se usati tutti; risparmio di 4,60 € rispetto a 34,50 €), valido 30 giorni dall’attivazione senza rinnovo automatico. Include prenotazione prioritaria di 30 minuti (invece di 15 min) e accesso anticipato di 48 ore al Trend del mese, acquistabile separatamente a 8,90 €. Quando termini i crediti o scade la validità puoi acquistare un nuovo carnet.',
  },
  {
    id: 'prima-fila',
    question: 'Come funziona la campagna Prima Fila a 3,45 €?',
    answer:
      'Iscrivendoti alla lista pre-lancio dimostrativa con il profilo test STUDENTE-001 (target 18–34 anni, Laurea o Bootcamp) attivi subito lo sconto del 50% sul primo pasto Classic (3,45 € invece di 6,90 €) e ricevi una comunicazione di benvenuto simulata nell’app.',
  },
  {
    id: 'privacy',
    question: 'Vengono raccolti dati personali o effettuati pagamenti reali?',
    answer:
      'Assolutamente no. L’intera esperienza salva lo stato solo in locale nel tuo browser (localStorage), usa un profilo fittizio (fascia d’età e tipo di frequentazione senza dati superflui) e può essere azzerata in un clic tramite "Azzera demo".',
  },
];

export const SEEDED_CRM_COHORT: SeededLead[] = [
  {
    id: 'STUDENTE-104',
    alias: 'M. Rossi (Demo)',
    campus: 'Politecnico – Leonardo',
    stage: 'Pass Sessione',
    purchases: 4,
    hasPass: true,
    joinedAt: '2026-12-01T09:15:00.000Z',
  },
  {
    id: 'STUDENTE-118',
    alias: 'S. El-Mansouri (Demo)',
    campus: 'Milano-Bicocca',
    stage: 'Cliente',
    purchases: 2,
    hasPass: false,
    joinedAt: '2026-12-01T11:40:00.000Z',
  },
  {
    id: 'STUDENTE-127',
    alias: 'G. Bianchi (Demo)',
    campus: 'Politecnico – Leonardo',
    stage: 'Interesse',
    purchases: 0,
    hasPass: false,
    joinedAt: '2026-12-02T08:05:00.000Z',
  },
  {
    id: 'STUDENTE-133',
    alias: 'A. Conti (Demo)',
    campus: 'Milano-Bicocca',
    stage: 'Contatto',
    purchases: 0,
    hasPass: false,
    joinedAt: '2026-12-02T10:22:00.000Z',
  },
  {
    id: 'STUDENTE-142',
    alias: 'L. Ferrari (Demo)',
    campus: 'Politecnico – Leonardo',
    stage: 'Pass Sessione',
    purchases: 6,
    hasPass: true,
    joinedAt: '2026-12-02T12:10:00.000Z',
  },
];
