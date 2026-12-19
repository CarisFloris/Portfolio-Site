const STORAGE_KEY = "site_lang";
const JSON_PATH = "Translation/translation.json";
const SUPPORTED_LANGS = ["nl", "en", "es"];

let translations = null;

async function loadTranslations() {
  if (translations) return translations;
  const response = await fetch(JSON_PATH);
  if (!response.ok) {
    throw new Error(`Kon ${JSON_PATH} niet laden (${response.status})`);
  }
  translations = await response.json();
  return translations;
}

function detectInitialLanguage() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved && SUPPORTED_LANGS.includes(saved)) {
    return saved;
  }

  const browserLang = (navigator.language || "en").toLowerCase();
  if (browserLang.startsWith("nl")) return "nl";
  if (browserLang.startsWith("es")) return "es";
  return "en";
}

function applyLanguage(lang) {
  const targetLang = SUPPORTED_LANGS.includes(lang) ? lang : "nl";
  localStorage.setItem(STORAGE_KEY, targetLang);
  document.documentElement.lang = targetLang;

  const dictionary = (translations && translations[targetLang]) || {};
  const elements = document.querySelectorAll("[data-translate]");

  elements.forEach((el) => {
    const key = el.getAttribute("data-translate");
    if (key && Object.prototype.hasOwnProperty.call(dictionary, key)) {
      el.textContent = dictionary[key];
    }
  });

  updateToggleButton(targetLang);
}

function updateToggleButton(currentLang) {
  const btn = document.getElementById("lang-toggle");
  if (!btn) return;

  if (currentLang === "nl") {
    btn.textContent = "NL | EN | ES";
  } else if (currentLang === "en") {
    btn.textContent = "EN | NL | ES";
  } else {
    btn.textContent = "ES | NL | EN";
  }

  btn.setAttribute("data-active-lang", currentLang);
}

function getNextLanguage(currentLang) {
  const idx = SUPPORTED_LANGS.indexOf(currentLang);
  const nextIndex = idx === -1 ? 0 : (idx + 1) % SUPPORTED_LANGS.length;
  return SUPPORTED_LANGS[nextIndex];
}

async function initTranslator() {
  try {
    await loadTranslations();
    const initialLang = detectInitialLanguage();
    applyLanguage(initialLang);

    const btn = document.getElementById("lang-toggle");
    if (btn) {
      btn.addEventListener("click", () => {
        const current = localStorage.getItem(STORAGE_KEY) || initialLang;
        applyLanguage(getNextLanguage(current));
      });
    }
  } catch (err) {
    console.error("Vertaling fout:", err);
  }
}

document.addEventListener("DOMContentLoaded", initTranslator);