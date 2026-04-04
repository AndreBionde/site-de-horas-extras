import {
  Clock,
  LogOut,
  Moon,
  ShieldCheck,
  Sun,
  UserCircle2,
} from "lucide-react";

export const Header = ({ theme, onToggleTheme, user, onLogout }) => (
  <header className="header">
    <div className="header-container">
      <div className="header-eyebrow">
        <span className="header-badge">Painel de jornada</span>
        <span className="header-badge subtle">Acompanhamento diario com leitura clara</span>
      </div>

      <div className="header-title-wrapper">
        <div className="header-icon">
          <Clock size={32} aria-hidden="true" />
        </div>

        <div className="header-copy">
          <h1 className="header-title">Controle de Horas Extras</h1>
          <p className="header-subtitle">
            Registre sua rotina, acompanhe o saldo do periodo e gere relatorios
            sem perder a visao do que ja foi cumprido.
          </p>
        </div>

        <div className="header-actions">
          <button
            className="theme-toggle"
            onClick={onToggleTheme}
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

          {user && (
            <div className="header-user">
              {user.photoURL ? (
                <img
                  src={user.photoURL}
                  alt={user.displayName || "Usuario"}
                  className="header-avatar"
                />
              ) : (
                <UserCircle2 size={34} className="header-avatar-fallback" />
              )}
              <div className="header-user-copy">
                <strong>{user.displayName || "Usuario autenticado"}</strong>
                <span>{user.email}</span>
              </div>
              <button
                className="header-logout"
                onClick={onLogout}
                title="Sair"
                aria-label="Sair"
              >
                <LogOut size={16} />
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="header-highlights">
        <div className="highlight-chip">
          <ShieldCheck size={16} />
          Area pessoal protegida
        </div>
        <div className="highlight-chip">
          <Clock size={16} />
          Registro organizado por dia
        </div>
        <div className="highlight-chip">
          <UserCircle2 size={16} />
          Historico vinculado a sua conta
        </div>
      </div>
    </div>
  </header>
);
