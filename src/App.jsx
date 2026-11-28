import { useTranslation } from "react-i18next";

function App() {
  const { t, i18n } = useTranslation();

  const toggleLanguage = () => {
    const nextLang = i18n.language === "ar" ? "en" : "ar";
    i18n.changeLanguage(nextLang);
  };

  return (
    <div className="min-h-screen p-8">
      <div className="flex items-center justify-between border-b pb-4">
        <h1 className="text-2xl font-bold">{t("app_name")}</h1>
        <button
          onClick={toggleLanguage}
          className="rounded-lg bg-blue-600 px-4 py-2 text-white hover:bg-blue-700 "
        >
          {t("switch_lang")}
        </button>
      </div>

      <p className="mt-6 text-lg">{t("welcome")}</p>
    </div>
  );
}

export default App;
