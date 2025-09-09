import React from "react";
import ReactDOM from "react-dom/client";
import "./index.css";
import App from "./App";
import * as serviceWorkerRegistration from "./serviceWorkerRegistration";

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

serviceWorkerRegistration.register({
  onSuccess: (registration) => {
    console.log("PWA instalado com sucesso!");
  },
  onUpdate: (registration) => {
    console.log("Nova versão disponível!");
    // Aqui você pode mostrar uma notificação para o usuário
  },
});
