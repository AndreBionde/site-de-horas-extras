import { useEffect, useState } from "react";
import {
  browserSessionPersistence,
  getRedirectResult,
  onAuthStateChanged,
  setPersistence,
  signInWithPopup,
  signInWithRedirect,
  signOut as firebaseSignOut,
} from "firebase/auth";
import { auth, firebaseConfigurado, googleProvider } from "../services/firebase";

const traduzirErroAuth = (error) => {
  if (!error) {
    return "Nao foi possivel concluir o acesso. Tente novamente.";
  }

  if (
    error.code === "auth/unauthorized-domain" ||
    error.code === "auth/operation-not-allowed"
  ) {
    return "O dominio atual ainda nao esta autorizado no Firebase Authentication.";
  }

  if (error.code === "auth/popup-blocked" || error.code === "auth/popup-blocked-by-browser") {
    return "O navegador bloqueou a janela de acesso.";
  }

  if (error.code === "auth/popup-closed-by-user") {
    return "A janela de acesso foi fechada antes da conclusao do login.";
  }

  if (error.code === "auth/cancelled-popup-request") {
    return "Ja existe uma tentativa de login em andamento.";
  }

  return "Nao foi possivel concluir o acesso com Google. Tente novamente.";
};

const podeUsarPopup = () =>
  typeof window !== "undefined" && window.matchMedia("(min-width: 768px)").matches;

export const useAuth = () => {
  const [user, setUser] = useState(null);
  const [carregandoAuth, setCarregandoAuth] = useState(true);
  const [erroAuth, setErroAuth] = useState("");

  useEffect(() => {
    if (!firebaseConfigurado || !auth) {
      setCarregandoAuth(false);
      return undefined;
    }

    let ativo = true;
    let unsubscribe = () => {};

    const iniciarAuth = async () => {
      try {
        await setPersistence(auth, browserSessionPersistence);
        await getRedirectResult(auth);
      } catch (error) {
        if (ativo) {
          console.error("Erro ao finalizar autenticacao com Google:", error);
          setErroAuth(traduzirErroAuth(error));
        }
      }

      if (!ativo) return;

      unsubscribe = onAuthStateChanged(auth, (usuario) => {
        if (!ativo) return;
        setUser(usuario || null);
        setCarregandoAuth(false);
      });
    };

    iniciarAuth();

    return () => {
      ativo = false;
      unsubscribe();
    };
  }, []);

  const loginComGoogle = async () => {
    if (!firebaseConfigurado || !auth || !googleProvider) {
      setErroAuth("Servico de acesso ainda nao configurado neste ambiente.");
      return;
    }

    try {
      setErroAuth("");
      setCarregandoAuth(true);
      await setPersistence(auth, browserSessionPersistence);

      if (podeUsarPopup()) {
        const resultado = await signInWithPopup(auth, googleProvider);
        setUser(resultado.user);
        setCarregandoAuth(false);
        return;
      }

      await signInWithRedirect(auth, googleProvider);
    } catch (error) {
      const erroPopup =
        error.code === "auth/popup-blocked" ||
        error.code === "auth/popup-blocked-by-browser" ||
        error.code === "auth/cancelled-popup-request";

      if (erroPopup) {
        try {
          await signInWithRedirect(auth, googleProvider);
          return;
        } catch (redirectError) {
          console.error("Erro ao redirecionar autenticacao com Google:", redirectError);
          setCarregandoAuth(false);
          setErroAuth(traduzirErroAuth(redirectError));
          return;
        }
      }

      console.error("Erro ao autenticar com Google:", error);
      setCarregandoAuth(false);
      setErroAuth(traduzirErroAuth(error));
    }
  };

  const logout = async () => {
    if (!auth) return;
    await firebaseSignOut(auth);
  };

  return {
    user,
    carregandoAuth,
    erroAuth,
    setErroAuth,
    loginComGoogle,
    logout,
    firebaseConfigurado,
  };
};
