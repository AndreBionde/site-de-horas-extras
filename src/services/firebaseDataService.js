import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  writeBatch,
} from "firebase/firestore";
import { db } from "./firebase";

const userSettingsRef = (uid) => doc(db, "users", uid, "settings", "profile");
const userRegistrosCollectionRef = (uid) =>
  collection(db, "users", uid, "registros");
const userRegistroRef = (uid, data) => doc(db, "users", uid, "registros", data);

export const FirebaseDataService = {
  subscribeToUserData: ({ uid, onRegistros, onSettings, onError }) => {
    const registrosQuery = query(
      userRegistrosCollectionRef(uid),
      orderBy("data", "asc")
    );

    const unsubscribeRegistros = onSnapshot(
      registrosQuery,
      (snapshot) => {
        onRegistros(
          snapshot.docs.map((registroDoc) => ({
            id: registroDoc.id,
            ...registroDoc.data(),
          }))
        );
      },
      onError
    );

    const unsubscribeSettings = onSnapshot(
      userSettingsRef(uid),
      (snapshot) => {
        onSettings(snapshot.exists() ? snapshot.data() : null);
      },
      onError
    );

    return () => {
      unsubscribeRegistros();
      unsubscribeSettings();
    };
  },

  salvarConfiguracoes: async (uid, configuracoes) => {
    await setDoc(
      userSettingsRef(uid),
      {
        ...configuracoes,
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );
  },

  salvarRegistro: async (uid, registro) => {
    await setDoc(
      userRegistroRef(uid, registro.data),
      {
        ...registro,
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );
  },

  atualizarRegistro: async (uid, { anterior, proximo }) => {
    const batch = writeBatch(db);

    batch.set(userRegistroRef(uid, proximo.data), {
      ...proximo,
      updatedAt: serverTimestamp(),
    });

    if (anterior?.data && anterior.data !== proximo.data) {
      batch.delete(userRegistroRef(uid, anterior.data));
    }

    await batch.commit();
  },

  removerRegistro: async (uid, data) => {
    await deleteDoc(userRegistroRef(uid, data));
  },

  substituirRegistros: async (uid, registros) => {
    const batch = writeBatch(db);
    const colecaoRef = userRegistrosCollectionRef(uid);
    const snapshot = await getDocs(query(colecaoRef));

    snapshot.docs.forEach((registroDoc) => batch.delete(registroDoc.ref));
    registros.forEach((registro) => {
      batch.set(userRegistroRef(uid, registro.data), {
        ...registro,
        updatedAt: serverTimestamp(),
      });
    });

    await batch.commit();
  },

  limparDados: async (uid) => {
    await FirebaseDataService.substituirRegistros(uid, []);
    await setDoc(
      userSettingsRef(uid),
      {
        escalaAtual: null,
        escalaPersonalizada: null,
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );
  },
};
