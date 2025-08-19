import { Clock, Sun, Moon } from "lucide-react";
import { useState, useEffect } from "react";

/**
 * Hook para gerenciar o tema da aplicação
 */
const useTheme = () => {
  const [theme, setTheme] = useState(() => {
    // Verifica se há tema salvo no localStorage
    const savedTheme = localStorage.getItem("theme");
    if (savedTheme) return savedTheme;

    // Caso contrário, usa a preferência do sistema
    return window.matchMedia("(prefers-color-scheme: light)").matches
      ? "light"
      : "dark";
  });

  useEffect(() => {
    // Aplica o tema no documento
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("theme", theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prevTheme) => (prevTheme === "dark" ? "light" : "dark"));
  };

  return { theme, toggleTheme };
};

/**
 * Componente Header - Cabeçalho principal da aplicação com toggle de tema
 *
 * Responsável por exibir a identidade visual da aplicação:
 * - Título principal com ícone temático
 * - Descrição das funcionalidades principais
 * - Botão para alternar entre tema claro e escuro
 */
export const Header = () => {
  const { theme, toggleTheme } = useTheme();

  return (
    <header className="header">
      <div className="header-container">
        {/* Título principal com ícone e botão de tema */}
        <div className="header-title-wrapper">
          <div className="header-icon">
            <Clock size={32} aria-hidden="true" />
          </div>

          <h1 className="header-title">Controle de Horas Extras</h1>

          {/* Botão de alternância de tema */}
          <button
            className="theme-toggle"
            onClick={toggleTheme}
            aria-label={`Alternar para tema ${
              theme === "dark" ? "claro" : "escuro"
            }`}
            title={`Alternar para tema ${
              theme === "dark" ? "claro" : "escuro"
            }`}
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

        {/* Subtítulo descritivo */}
        <p className="header-subtitle">
          Dashboard avançado com relatórios e gráficos interativos
        </p>
      </div>
    </header>
  );
};
