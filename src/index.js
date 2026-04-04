import React from "react";
import ReactDOM from "react-dom/client";
import "./index.css";
import App from "./App";

const LEGACY_CACHE_CLEANUP_KEY = "horas-extras-cache-cleanup-v1";

const limparCachesLegados = async () => {
  if (typeof window === "undefined") return;

  if (sessionStorage.getItem(LEGACY_CACHE_CLEANUP_KEY) === "done") {
    return;
  }

  try {
    if ("serviceWorker" in navigator) {
      const registrations = await navigator.serviceWorker.getRegistrations();
      await Promise.all(registrations.map((registration) => registration.unregister()));
    }

    if ("caches" in window) {
      const cacheKeys = await window.caches.keys();
      await Promise.all(cacheKeys.map((cacheKey) => window.caches.delete(cacheKey)));
    }
  } catch (error) {
    console.error("Nao foi possivel limpar caches antigos automaticamente:", error);
  } finally {
    sessionStorage.setItem(LEGACY_CACHE_CLEANUP_KEY, "done");
  }
};

const iniciarAplicacao = async () => {
  await limparCachesLegados();

  const root = ReactDOM.createRoot(document.getElementById("root"));

  root.render(
    <React.StrictMode>
      <App />
    </React.StrictMode>
  );
};

iniciarAplicacao();
