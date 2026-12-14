// Turkish. TypeScript checks it has the same keys as en.ts.
import type { Strings } from "./en";

const tr: Strings = {
  label: "TR",
  flag: "🇹🇷",
  locale: "tr-TR",

  title: "Ili'nin Advent Takvimi",

  login: {
    subtitle: "Noel'e kadar her güne bir tane, 24 küçük hediye",
    username: "Kullanıcı adı",
    password: "Şifre",
    submit: "Takvimimi aç",
    loading: "Açılıyor…",
    error: "Olmadı. Kullanıcı adını ve şifreyi kontrol et.",
    showPassword: "Şifreyi göster",
    hidePassword: "Şifreyi gizle",
  },

  calendar: {
    countdownLabel: "Sıradaki hediyeye kalan",
    countdownBefore: "Takvimin açılmasına kalan",
    units: { days: "gün", hours: "saat", minutes: "dk", seconds: "sn" },
    allOpenTitle: "Mutlu Noeller, aşkım",
    allOpenSub: "Bütün hediyeler açıldı. Seni seviyorum ❤️",
    logout: "Çıkış yap",
    admin: "Yönetici",
    gridLabel: "Advent takvimi günleri",
    dayAria: "{n}. gün",
    lockedAria: "{n}. gün, {date} tarihinde açılır",
    lockedHint: "Sabır, aşkım. {n}. gün {date} tarihinde açılıyor 🔒",
    justUnlocked: "{n}. gün az önce açıldı! 🎁",
  },

  gift: {
    dayTitle: "{n}. Gün",
    close: "Kapat",
    empty: "Bu hediye hâlâ paketleniyor… biraz sonra tekrar bak ❤️",
    loading: "Açılıyor…",
    error: "Hediye yüklenemedi. Lütfen tekrar dene.",
    notYet: "Henüz değil, aşkım. Bu hediye {date} tarihinde açılıyor.",
  },

  song: {
    play: "Çal",
    pause: "Duraklat",
    listenOn: "Deezer'da dinle",
    unavailable: "Bu şarkı şu anda çalınamıyor.",
  },

  blocks: {
    text: "Metin",
    photo: "Fotoğraf",
    song: "Şarkı",
  },

  admin: {
    title: "Yönetici",
    subtitle: "Bir gün seç, hediye parçaları ekle ve kaydet.",
    backToCalendar: "Takvime dön",
    dayLabel: "{n}. Gün",
    unlocksOn: "{date} açılır",
    open: "Açık",
    locked: "Kilitli",
    filled: "{n} parça",
    emptyDay: "Boş",
    add: "Ekle",
    remove: "Kaldır",
    moveUp: "Yukarı taşı",
    moveDown: "Aşağı taşı",
    save: "Kaydet",
    saving: "Kaydediliyor…",
    saved: "Kaydedildi ✓",
    saveError: "Kaydedilemedi. Tekrar dene.",
    unsaved: "Kaydedilmemiş değişiklikler",
    openedByIli: "Ili bu hediyeyi açtı",
    closeForIli: "Tekrar kapat",
    closing: "Kapatılıyor…",
    preview: "Önizleme",
    noBlocks: "Henüz hediye parçası yok. Aşağıdan metin, fotoğraf veya şarkı ekle.",
    loadError: "Günler yüklenemedi.",
    leaveConfirm: "Kaydedilmemiş değişiklikler var. Yine de çıkılsın mı?",
    textPlaceholder: "Mesajını yaz…",
    translateFrom: "{lang} dilinden çevir",
    translating: "Çevriliyor…",
    translateError: "Çeviri başarısız. DEEPL_API_KEY ayarlı mı?",
    translateHint: "Tek bir dilde yaz, sonra diğer ikisine çevir. Her şeyi yine de düzenleyebilirsin.",
    choosePhoto: "Fotoğraf seç",
    replacePhoto: "Fotoğrafı değiştir",
    uploading: "Yükleniyor…",
    uploadError: "Yükleme başarısız. Başka bir fotoğraf dene.",
    captionPlaceholder: "Açıklama (isteğe bağlı)",
    searchPlaceholder: "Şarkı veya sanatçı ara…",
    search: "Ara",
    searching: "Aranıyor…",
    noResults: "Şarkı bulunamadı.",
    searchError: "Arama başarısız. Tekrar dene.",
    pick: "Seç",
    change: "Şarkıyı değiştir",
    noPreview: "önizleme yok",
  },

  dev: {
    title: "Zaman yolculuğu (sadece senin bilgisayarında)",
    set: "Ayarla",
    reset: "Gerçek zaman",
    nearMidnight: "Sonraki kilit açılmasına 10 sn",
  },
};

export default tr;
