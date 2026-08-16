(() => {
  const STORAGE_KEY = "eurasia_language";
  const supported = ["ru", "en", "zh"];
  const current = document.documentElement.lang === "en" ? "en" : document.documentElement.lang.startsWith("zh") ? "zh" : "ru";
  const alternates = {};

  document.querySelectorAll('link[rel="alternate"][hreflang]').forEach((link) => {
    const language = link.getAttribute("hreflang");
    const normalized = language?.toLowerCase().startsWith("zh") ? "zh" : language;
    if (supported.includes(normalized)) alternates[normalized] = link.href;
  });

  const readLanguage = () => {
    try {
      const value = window.localStorage.getItem(STORAGE_KEY);
      return supported.includes(value) ? value : null;
    } catch (_error) {
      return null;
    }
  };

  const saveLanguage = (language) => {
    try {
      window.localStorage.setItem(STORAGE_KEY, language);
    } catch (_error) {
      // Direct language URLs remain available when storage is disabled.
    }
  };

  const redirectTo = (language) => {
    if (language === current || !alternates[language]) return;
    const target = new URL(alternates[language]);
    const sourceParams = new URLSearchParams(window.location.search);
    sourceParams.delete("lang");
    target.search = sourceParams.toString();
    target.hash = window.location.hash;
    window.location.replace(target.href);
  };

  const explicit = new URLSearchParams(window.location.search).get("lang");
  if (supported.includes(explicit)) {
    saveLanguage(explicit);
    redirectTo(explicit);
    return;
  }

  const autoSelect = document.querySelector('meta[name="eurasia-language-auto"][content="true"]');
  const saved = readLanguage();
  if (saved) {
    if (autoSelect) redirectTo(saved);
    return;
  }

  if (!autoSelect) return;

  const browserLanguages = Array.isArray(navigator.languages) && navigator.languages.length
    ? navigator.languages
    : [navigator.language || "ru"];
  const firstSupported = browserLanguages
    .map((language) => String(language).toLowerCase())
    .find((language) => language.startsWith("ru") || language.startsWith("en") || language.startsWith("zh"));
  const detected = firstSupported?.startsWith("en") ? "en" : firstSupported?.startsWith("zh") ? "zh" : "ru";

  saveLanguage(detected);
  redirectTo(detected);
})();
