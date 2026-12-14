// Slovak. TypeScript checks it has the same keys as en.ts.
import type { Strings } from "./en";

const sk: Strings = {
  label: "SK",
  flag: "🇸🇰",
  locale: "sk-SK",

  title: "Iliin adventný kalendár",

  login: {
    subtitle: "24 malých darčekov, jeden na každý deň do Vianoc",
    username: "Používateľské meno",
    password: "Heslo",
    submit: "Otvoriť môj kalendár",
    loading: "Otváram…",
    error: "Nepodarilo sa. Skontroluj meno a heslo.",
    showPassword: "Ukázať heslo",
    hidePassword: "Skryť heslo",
  },

  calendar: {
    countdownLabel: "Ďalší darček sa otvorí o",
    countdownBefore: "Kalendár sa otvorí o",
    units: { days: "dní", hours: "hod", minutes: "min", seconds: "s" },
    allOpenTitle: "Veselé Vianoce, láska moja",
    allOpenSub: "Všetky darčeky sú otvorené. Ľúbim ťa ❤️",
    logout: "Odhlásiť sa",
    admin: "Admin",
    gridLabel: "Dni adventného kalendára",
    dayAria: "Deň {n}",
    lockedAria: "Deň {n}, otvorí sa {date}",
    lockedHint: "Trpezlivosť, láska. Deň {n} sa otvorí {date} 🔒",
    justUnlocked: "Deň {n} sa práve otvoril! 🎁",
  },

  gift: {
    dayTitle: "Deň {n}",
    close: "Zavrieť",
    empty: "Tento darček sa ešte balí… pozri sa o chvíľu ❤️",
    loading: "Rozbaľujem…",
    error: "Darček sa nenačítal. Skús to znova.",
    notYet: "Ešte nie, láska. Tento sa otvorí {date}.",
  },

  song: {
    play: "Prehrať",
    pause: "Pozastaviť",
    listenOn: "Počúvať na Deezeri",
    unavailable: "Túto pieseň sa teraz nedá prehrať.",
  },

  blocks: {
    text: "Text",
    photo: "Fotka",
    song: "Pesnička",
  },

  admin: {
    title: "Admin",
    subtitle: "Vyber deň, pridaj časti darčeka a ulož.",
    backToCalendar: "Späť na kalendár",
    dayLabel: "Deň {n}",
    unlocksOn: "Otvorí sa {date}",
    open: "Otvorený",
    locked: "Zamknutý",
    filled: "Časti: {n}",
    emptyDay: "Prázdny",
    add: "Pridať",
    remove: "Odstrániť",
    moveUp: "Posunúť vyššie",
    moveDown: "Posunúť nižšie",
    save: "Uložiť",
    saving: "Ukladám…",
    saved: "Uložené ✓",
    saveError: "Uloženie zlyhalo. Skús znova.",
    unsaved: "Neuložené zmeny",
    openedByIli: "Ili tento darček už otvorila",
    closeForIli: "Znova zatvoriť",
    closing: "Zatváram…",
    preview: "Náhľad",
    noBlocks: "Zatiaľ žiadne časti. Pridaj nižšie text, fotku alebo pesničku.",
    loadError: "Dni sa nepodarilo načítať.",
    leaveConfirm: "Máš neuložené zmeny. Odísť aj tak?",
    textPlaceholder: "Napíš svoju správu…",
    translateFrom: "Preložiť z {lang}",
    translating: "Prekladám…",
    translateError: "Preklad zlyhal. Je nastavený DEEPL_API_KEY?",
    translateHint: "Napíš v jednom jazyku a potom prelož do ostatných dvoch. Všetko môžeš ešte upraviť.",
    choosePhoto: "Vybrať fotku",
    replacePhoto: "Vymeniť fotku",
    uploading: "Nahrávam…",
    uploadError: "Nahrávanie zlyhalo. Skús inú fotku.",
    captionPlaceholder: "Popis (nepovinné)",
    searchPlaceholder: "Hľadaj pesničku alebo interpreta…",
    search: "Hľadať",
    searching: "Hľadám…",
    noResults: "Nenašli sa žiadne pesničky.",
    searchError: "Hľadanie zlyhalo. Skús znova.",
    pick: "Vybrať",
    change: "Zmeniť pesničku",
    noPreview: "bez ukážky",
  },

  dev: {
    title: "Cestovanie v čase (len na tvojom počítači)",
    set: "Nastaviť",
    reset: "Skutočný čas",
    nearMidnight: "10 s pred ďalším otvorením",
  },
};

export default sk;
