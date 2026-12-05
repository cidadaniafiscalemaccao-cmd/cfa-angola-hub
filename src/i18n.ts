import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import pt from "./locales/pt/common.json";
import en from "./locales/en/common.json";
import fr from "./locales/fr/common.json";

i18n.use(initReactI18next).init({
  resources: {
    pt: { translation: pt },
    en: { translation: en },
    fr: { translation: fr },
  },
  lng: "pt",
  fallbackLng: "pt",
  interpolation: { escapeValue: false },
});

export default i18n;
