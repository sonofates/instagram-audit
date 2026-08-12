const copyButton = document.querySelector('#copy-code');
const codeElement = document.querySelector('#launcher-code');
const statusElement = document.querySelector('#copy-status');
const languageButtons = document.querySelectorAll('[data-language]');
const languageStorageKey = 'following-audit-language';

const translations = {
  en: {
    pageTitle: 'Following Audit | Local Instagram audit',
    pageDescription:
      'See who does not follow you back with a local Instagram audit that runs in your browser.',
    brandHome: 'Following Audit home',
    primaryNavigation: 'Primary navigation',
    language: 'Language',
    navHow: 'How it works',
    navSource: 'Source',
    heroEyebrow: 'Runs in your browser',
    heroTitle: 'See who does not follow you back.',
    heroLede: 'Open Instagram, copy the code, and run the audit in your own browser.',
    openInstagram: 'Open Instagram',
    showMeHow: 'Show me how',
    productAlt: 'Following Audit interface showing profile photos in completed scan results',
    productCaption: 'Local preview with synthetic accounts',
    stepsEyebrow: 'No technical knowledge needed',
    stepsTitle: 'Start in four simple steps.',
    stepsIntro: "The console is just your browser's command box. Follow these steps in order.",
    stepOpenTitle: 'Open Instagram',
    stepOpenBody: 'Use the button above and sign in normally. Keep the Instagram tab open.',
    stepCopyTitle: 'Copy the code',
    stepCopyBody: 'Click the button below. It copies the complete open-source app.',
    consoleLabel: 'Browser console code',
    copyReady: 'Ready to copy',
    copyCode: 'Copy code',
    copyPreparing: 'Preparing audited build',
    copied: 'Copied',
    copiedBuild: (size) => `Copied ${size} KB build`,
    copyFailed: 'Copy failed. Try again.',
    downloadFailed: (status) => `Build download failed with HTTP ${status}.`,
    integrityFailed: 'The build artifact did not pass the launcher integrity check.',
    clipboardBlocked: 'Clipboard access was blocked by the browser.',
    stepConsoleTitle: 'Open the Console on Instagram',
    stepConsoleBody:
      'Return to Instagram, then use the shortcut for your computer. A panel named Console will open.',
    shortcutLabel: 'Console keyboard shortcuts',
    menuPath:
      'Shortcut not working? In Chrome, open Menu > More tools > Developer tools > Console.',
    stepRunTitle: 'Paste, press Enter, then scan',
    stepRunBody:
      'Click next to the > symbol, paste with Command+V or Ctrl+V, and press Enter. The audit opens inside Instagram. Choose Start scan.',
    pasteSequence: 'Paste code and press Enter',
    pasteKey: 'Command+V or Ctrl+V',
    safetyTitle: 'A browser warning may appear.',
    safetyBody:
      'This protects you from unknown code. Read the warning and only continue if you trust this public source. The copied file is the exact app.js built from the linked GitHub repository.',
    limitsEyebrow: 'Safety remains visible',
    limitsTitle: 'Nothing happens behind your back.',
    unknownTitle: 'Unknown relationship',
    unknownBody: 'Never becomes an unfollow candidate',
    whitelistTitle: 'Whitelist',
    whitelistBody: 'Checked again before destructive work',
    restrictionTitle: 'Instagram restriction',
    restrictionBody: 'Stops the workflow immediately',
    failureTitle: 'Failed request',
    failureBody: 'Never reported as a success',
    footerWarning:
      "Instagram's private web APIs may change. Automated activity can trigger restrictions at any speed.",
    reviewSource: 'Review the source on GitHub',
  },
  tr: {
    pageTitle: 'Following Audit | Yerel Instagram takip analizi',
    pageDescription:
      'Tarayıcında çalışan yerel Instagram analiziyle seni geri takip etmeyenleri gör.',
    brandHome: 'Following Audit ana sayfa',
    primaryNavigation: 'Ana menü',
    language: 'Dil',
    navHow: 'Nasıl çalışır?',
    navSource: 'Kaynak kod',
    heroEyebrow: 'Kendi tarayıcında çalışır',
    heroTitle: 'Seni geri takip etmeyenleri gör.',
    heroLede: "Instagram'ı aç, kodu kopyala ve analizi kendi tarayıcında çalıştır.",
    openInstagram: "Instagram'ı aç",
    showMeHow: 'Nasıl yapılır?',
    productAlt:
      'Tamamlanan tarama sonuçlarında profil fotoğraflarını gösteren Following Audit arayüzü',
    productCaption: 'Sentetik hesaplarla yerel önizleme',
    stepsEyebrow: 'Teknik bilgi gerekmez',
    stepsTitle: 'Dört basit adımda başla.',
    stepsIntro: 'Console, tarayıcının komut kutusudur. Aşağıdaki sırayı takip etmen yeterli.',
    stepOpenTitle: "Instagram'ı aç",
    stepOpenBody:
      'Yukarıdaki butonu kullanıp normal şekilde giriş yap. Instagram sekmesini açık bırak.',
    stepCopyTitle: 'Kodu kopyala',
    stepCopyBody: 'Aşağıdaki butona bas. Açık kaynak uygulamanın tamamı panoya kopyalanır.',
    consoleLabel: 'Tarayıcı konsolu kodu',
    copyReady: 'Kopyalamaya hazır',
    copyCode: 'Kodu kopyala',
    copyPreparing: 'Denetlenmiş sürüm hazırlanıyor',
    copied: 'Kopyalandı',
    copiedBuild: (size) => `${size} KB kod kopyalandı`,
    copyFailed: 'Kopyalama başarısız. Tekrar dene.',
    downloadFailed: (status) => `Kod indirilemedi. HTTP ${status}.`,
    integrityFailed: 'Uygulama dosyası güvenlik kontrolünden geçemedi.',
    clipboardBlocked: 'Tarayıcı panoya erişimi engelledi.',
    stepConsoleTitle: "Instagram'da Console'u aç",
    stepConsoleBody:
      'Instagram sekmesine dön ve bilgisayarına uygun kısayola bas. Console adlı komut paneli açılacak.',
    shortcutLabel: 'Console klavye kısayolları',
    menuPath:
      "Kısayol çalışmadı mı? Chrome'da Menü > Diğer araçlar > Geliştirici araçları > Console yolunu izle.",
    stepRunTitle: "Yapıştır, Enter'a bas ve tara",
    stepRunBody:
      "> işaretinin yanına tıkla, Command+V veya Ctrl+V ile yapıştır ve Enter'a bas. Araç Instagram'ın içinde açılır. “Start scan” butonuna bas.",
    pasteSequence: "Kodu yapıştır ve Enter'a bas",
    pasteKey: 'Command+V veya Ctrl+V',
    safetyTitle: 'Tarayıcı bir güvenlik uyarısı gösterebilir.',
    safetyBody:
      "Bu uyarı seni bilinmeyen kodlardan korur. Uyarıyı oku ve yalnızca bu açık kaynak projeye güveniyorsan devam et. Kopyalanan dosya, GitHub'daki kaynak koddan üretilen app.js dosyasının aynısıdır.",
    limitsEyebrow: 'Güvenlik hep görünür',
    limitsTitle: 'Arka planda gizlice işlem yapılmaz.',
    unknownTitle: 'Bilinmeyen ilişki',
    unknownBody: 'Takipten çıkarılacaklar listesine asla girmez',
    whitelistTitle: 'Koruma listesi',
    whitelistBody: 'Takipten çıkarma öncesinde tekrar kontrol edilir',
    restrictionTitle: 'Instagram kısıtlaması',
    restrictionBody: 'İşlemi hemen durdurur',
    failureTitle: 'Başarısız istek',
    failureBody: 'Başarılı gibi gösterilmez',
    footerWarning:
      "Instagram'ın özel web servisleri değişebilir. Otomatik işlemler her hızda kısıtlamaya neden olabilir.",
    reviewSource: "Kaynak kodu GitHub'da incele",
  },
};

let activeLanguage = 'en';
let resetTimer;

function getSavedLanguage() {
  try {
    return localStorage.getItem(languageStorageKey);
  } catch {
    return null;
  }
}

function getBrowserLanguage() {
  const languages = navigator.languages?.length ? navigator.languages : [navigator.language];
  return languages.some((language) => language?.toLowerCase().startsWith('tr')) ? 'tr' : 'en';
}

function translatePage(language, persist = false) {
  const safeLanguage = language === 'tr' ? 'tr' : 'en';
  const dictionary = translations[safeLanguage];
  activeLanguage = safeLanguage;
  document.documentElement.lang = safeLanguage;
  document.title = dictionary.pageTitle;

  const description = document.querySelector('meta[name="description"]');
  if (description) description.setAttribute('content', dictionary.pageDescription);

  document.querySelectorAll('[data-i18n]').forEach((element) => {
    const value = dictionary[element.dataset.i18n];
    if (typeof value === 'string') element.textContent = value;
  });

  document.querySelectorAll('[data-i18n-aria-label]').forEach((element) => {
    const value = dictionary[element.dataset.i18nAriaLabel];
    if (typeof value === 'string') element.setAttribute('aria-label', value);
  });

  document.querySelectorAll('[data-i18n-alt]').forEach((element) => {
    const value = dictionary[element.dataset.i18nAlt];
    if (typeof value === 'string') element.setAttribute('alt', value);
  });

  languageButtons.forEach((button) => {
    button.setAttribute('aria-pressed', String(button.dataset.language === safeLanguage));
  });

  if (persist) {
    try {
      localStorage.setItem(languageStorageKey, safeLanguage);
    } catch {
      // Language selection still works when storage is unavailable.
    }
  }
}

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return;
  } catch {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.append(textarea);
    textarea.select();

    const copied = document.execCommand('copy');
    textarea.remove();
    if (!copied) throw new Error(translations[activeLanguage].clipboardBlocked);
  }
}

copyButton?.addEventListener('click', async () => {
  if (!codeElement || !statusElement) return;

  window.clearTimeout(resetTimer);
  const dictionary = translations[activeLanguage];

  try {
    statusElement.textContent = dictionary.copyPreparing;
    const response = await fetch('./app.js', { cache: 'no-store' });
    if (!response.ok) throw new Error(dictionary.downloadFailed(response.status));
    const code = await response.text();
    const isProductionIife = /^\s*\((?:function\(\)|\(\)\s*=>)/.test(code);
    if (!isProductionIife || !code.includes('"use strict"') || code.length < 100000) {
      throw new Error(dictionary.integrityFailed);
    }
    await copyText(code);
    statusElement.textContent = dictionary.copiedBuild((code.length / 1024).toFixed(0));
    copyButton.querySelector('span').textContent = dictionary.copied;
  } catch (error) {
    statusElement.textContent = error instanceof Error ? error.message : dictionary.copyFailed;
  }

  resetTimer = window.setTimeout(() => {
    const currentDictionary = translations[activeLanguage];
    statusElement.textContent = currentDictionary.copyReady;
    copyButton.querySelector('span').textContent = currentDictionary.copyCode;
  }, 2400);
});

languageButtons.forEach((button) => {
  button.addEventListener('click', () => translatePage(button.dataset.language, true));
});

const savedLanguage = getSavedLanguage();
translatePage(
  savedLanguage === 'tr' || savedLanguage === 'en' ? savedLanguage : getBrowserLanguage(),
);
