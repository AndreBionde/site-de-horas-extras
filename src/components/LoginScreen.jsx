import {
  AlertCircle,
  Chrome,
  Clock3,
  Lock,
  ShieldCheck,
} from "lucide-react";

const FIREBASE_ENV_KEYS = [
  "REACT_APP_FIREBASE_API_KEY",
  "REACT_APP_FIREBASE_AUTH_DOMAIN",
  "REACT_APP_FIREBASE_PROJECT_ID",
  "REACT_APP_FIREBASE_STORAGE_BUCKET",
  "REACT_APP_FIREBASE_MESSAGING_SENDER_ID",
  "REACT_APP_FIREBASE_APP_ID",
];

export const LoginScreen = ({
  onLogin,
  loading,
  error,
  firebaseConfigurado,
}) => (
  <div className="login-page">
    <div className="login-shell">
      <section className="login-hero">
        <span className="section-kicker">Seu painel pessoal</span>
        <h1>Entre para acompanhar sua jornada com mais clareza</h1>
        <p>
          Acesse seus registros, acompanhe seu saldo de horas e mantenha seu
          historico sempre organizado em um unico lugar.
        </p>

        <div className="login-highlights">
          <div className="login-highlight">
            <ShieldCheck size={18} />
            Acesso protegido a sua area
          </div>
          <div className="login-highlight">
            <Clock3 size={18} />
            Historico pronto para consulta
          </div>
          <div className="login-highlight">
            <Lock size={18} />
            Entrada simples com Google
          </div>
        </div>
      </section>

      <section className="login-card">
        <div className="login-card-content">
          <span className="login-chip">Conta pessoal</span>
          <h2>Continue de onde parou</h2>
          <p className="login-copy">
            Use sua conta Google para abrir seu painel, consultar relatorios e
            registrar sua rotina com seguranca.
          </p>

          {!firebaseConfigurado ? (
            <div className="login-config-warning">
              <div className="login-alert">
                <AlertCircle size={18} />
                O servico de acesso ainda nao foi configurado neste ambiente.
              </div>
              <p>Crie um arquivo `.env` com estas chaves:</p>
              <ul className="login-env-list">
                {FIREBASE_ENV_KEYS.map((key) => (
                  <li key={key}>{key}</li>
                ))}
              </ul>
            </div>
          ) : (
            <button
              className="login-google-button"
              onClick={onLogin}
              disabled={loading}
            >
              <Chrome size={18} />
              {loading ? "Redirecionando..." : "Entrar com Google"}
            </button>
          )}

          {error && <div className="login-alert error">{error}</div>}
        </div>
      </section>
    </div>
  </div>
);
