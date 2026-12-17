/* =========================================================
   Every piece of on-screen text lives here (same idea as ili-birthday).

   This is the source language. To add new text: add a key here first,
   then the same key (translated) to tr.ts and sk.ts (TypeScript checks this). Keys with
   {like_this} are placeholders filled in at render time — keep the
   {braces} but move the word wherever it reads naturally.
   ========================================================= */
const en = {
  label: "EN",
  flag: "🇬🇧",
  locale: "en-GB",

  title: "Ili's Advent Calendar",

  login: {
    subtitle: "24 little gifts, one for every day until Christmas",
    username: "Username",
    password: "Password",
    submit: "Open my calendar",
    loading: "Opening…",
    error: "That didn't work. Check the name and password.",
    showPassword: "Show password",
    hidePassword: "Hide password",
  },

  calendar: {
    countdownLabel: "Next gift opens in",
    countdownBefore: "The calendar opens in",
    units: { days: "days", hours: "hours", minutes: "min", seconds: "sec" },
    allOpenTitle: "Merry Christmas, my love",
    allOpenSub: "Every gift is open now. I love you ❤️",
    logout: "Log out",
    menu: "Menu",
    admin: "Admin",
    gridLabel: "Advent calendar days",
    dayAria: "Day {n}",
    lockedAria: "Day {n}, opens on {date}",
    lockedHint: "Patience, my love. Day {n} opens on {date} 🔒",
    lockedByHandAria: "Day {n}, locked for now",
    lockedByHandHint: "Day {n} is still a little secret, my love. Wait a bit longer 🔒",
    justUnlocked: "Day {n} just unlocked! 🎁",
  },

  gift: {
    dayTitle: "Day {n}",
    close: "Close",
    download: "Download",
    empty: "This gift is still being wrapped… come back a little later ❤️",
    loading: "Unwrapping…",
    error: "The gift didn't load. Please try again.",
    notYet: "Not yet, my love. This one opens on {date}.",
    lockedByHand: "This one is still a little secret, my love. Wait a bit longer ❤️",
  },

  song: {
    play: "Play",
    pause: "Pause",
    listenOn: "Listen on Deezer",
    unavailable: "This song can't be played right now.",
  },

  blocks: {
    text: "Text",
    photo: "Photo",
    video: "Video",
    song: "Song",
  },

  admin: {
    title: "Admin",
    subtitle: "Choose a day, add gift parts, and save.",
    backToCalendar: "Back to calendar",
    dayLabel: "Day {n}",
    unlocksOn: "Opens {date}",
    open: "Open",
    locked: "Locked",
    filled: "{n} parts",
    emptyDay: "Empty",
    add: "Add",
    remove: "Remove",
    moveUp: "Move up",
    moveDown: "Move down",
    dragToMove: "Drag to move",
    save: "Save",
    saving: "Saving…",
    saved: "Saved ✓",
    saveError: "Saving failed. Try again.",
    unsaved: "Unsaved changes",
    openedByIli: "Ili has opened this gift",
    closeForIli: "Close it again",
    closing: "Closing…",
    lockedByAdmin: "Locked by hand",
    lockedByAdminHint: "Locked by hand: Ili can't open it until you unlock it.",
    lockGift: "Lock",
    unlockGift: "Unlock",
    lockTitle: "Lock this gift?",
    lockConfirm: "Ili won't be able to open day {n}, even after its date, until you unlock it.",
    unlockTitle: "Unlock this gift?",
    unlockConfirm: "Day {n} will follow its normal date again.",
    preview: "Preview",
    noBlocks: "No gift parts yet. Add a text, photo or song below.",
    loadError: "Could not load the days.",
    leaveConfirm: "You have unsaved changes. Leave anyway?",
    leaveTitle: "Unsaved changes",
    leave: "Leave without saving",
    cancel: "Cancel",
    removeTitle: "Remove this part?",
    removeConfirm: "The {part} will be removed from this day. It is gone for good once you save.",
    saveTitle: "Save this day?",
    saveConfirm: "Save the changes to day {n}?",
    saveConfirmOpen: "Day {n} is already open, so Ili will see the changes right away. Save anyway?",
    // text block
    textPlaceholder: "Write your message…",
    insertEmoji: "Insert emoji",
    translateFrom: "Translate from {lang}",
    translating: "Translating…",
    translateError: "Translation failed. Is DEEPL_API_KEY set?",
    translateHint: "Write in one language. When you save, the languages still empty are translated for you (or do it now with the button). Text you already have is never overwritten.",
    allTranslated: "Every language already has text. Clear one to translate it again.",
    fieldRequired: "Required. Write it in at least one language.",
    fieldMissing: "Missing in: {langs}",
    incomplete: "Fill in the marked fields first.",
    // photo block
    choosePhoto: "Choose photo",
    replacePhoto: "Replace photo",
    uploading: "Uploading…",
    uploadError: "Upload failed. Try another photo.",
    captionPlaceholder: "Caption (optional)",
    chooseVideo: "Choose video",
    replaceVideo: "Replace video",
    videoHint: "MP4, MOV or WebM, up to {mb} MB.",
    videoError: {
      type: "Use an MP4, MOV or WebM video.",
      size: "The video is too big. The limit is {mb} MB.",
      upload: "Upload failed. Try again.",
      play: "This browser can't play the video. An MP4 (H.264) works everywhere.",
    },
    // song block
    searchPlaceholder: "Search a song or artist…",
    search: "Search",
    searching: "Searching…",
    noResults: "No songs found.",
    searchError: "Search failed. Try again.",
    pick: "Pick",
    change: "Change song",
    noPreview: "no preview",
  },

  dev: {
    title: "Time travel (only on your computer)",
    set: "Set",
    reset: "Real time",
    nearMidnight: "10s before next unlock",
  },
};

/** The shape every translation file must match. */
export type Strings = typeof en;

export default en;
