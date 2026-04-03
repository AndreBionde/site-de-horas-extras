import { Clock, Moon, ShieldCheck, Sun, WifiOff } from "lucide-react";
import { useEffect, useState } from "react";

const useTheme = () => {
  const [theme, setTheme] = useState(() => {
    if (typeof window === "undefined") return "light";

    const temaSalvo = localStorage.getItem("theme");
    if (temaSalvo) return temaSalvo;

    return window.matchMedia("(prefers-color-scheme: light)").matches
      ? "light"
      : "dark";
  });

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("theme", theme);
  }, [theme]);

  return {
    theme,
    toggleTheme: () =>
      setTheme((temaAtual) => (temaAtual === "dark" ? "light" : "dark")),
  };
};

export const Header = () => {
  const { theme, toggleTheme } = useTheme();

  return (
    <header className="header">
      <div className="header-container">
        <div className="header-eyebrow">
          <span className="header-badge">Controle Inteligente</span>
          <span className="header-badge subtle">Dados locais e privados</span>
        </div>

        <div className="header-title-wrapper">
          <div className="header-icon">
            <Clock size={32} aria-hidden="true" />
          </div>

          <div className="header-copy">
            <h1 className="header-title">Controle de Horas Extras</h1>
            <p className="header-subtitle">
              Registre sua jornada com mais clareza, acompanhe o saldo do periodo
              e exporte relatorios com consistencia.
            </p>
          </div>

          <button
            className="theme-toggle"
            onClick={toggleTheme}
            aria-label={`Alternar para tema ${
              theme === "dark" ? "claro" : "escuro"
            }`}
            title={`Alternar para tema ${theme === "dark" ? "claro" : "escuro"}`}
          >
            <Sun
              size={20}
              className={`theme-icon sun-icon ${
                theme === "light" ? "active" : ""
              }`}
            />
            <Moon
              size={20}
              className={`theme-icon moon-icon ${
                theme === "dark" ? "active" : ""
              }`}
            />
          </button>
        </div>

        <div className="header-highlights">
          <div className="highlight-chip">
            <ShieldCheck size={16} />
            Regras mais confiaveis
          </div>
          <div className="highlight-chip">
            <WifiOff size={16} />
            Fluxo preparado para uso offline
          </div>
          <div className="highlight-chip">
            <Clock size={16} />
            Escalas flexiveis e PDF/CSV
          </div>
        </div>
      </div>
    </header>
  );
};
