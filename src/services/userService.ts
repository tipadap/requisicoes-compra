import { initializeApp, deleteApp, getApps } from "firebase/app";
import {
  getAuth,
  createUserWithEmailAndPassword,
  signOut,
  sendPasswordResetEmail,
} from "firebase/auth";
import {
  collection,
  doc,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  orderBy,
  query,
} from "firebase/firestore";
import { db } from "@/config/firebase";
import { AppUser } from "@/types";

const firebaseConfig = {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID,
};

export interface NewUserInput {
  name: string;
  email: string;
  password: string;
  area: string;
  isManager: boolean;
  isITManager: boolean;
  isAdmin: boolean;
}

const usersCol = collection(db, "users");

export async function listUsers(): Promise<AppUser[]> {
  const q = query(usersCol, orderBy("name"));
  const snap = await getDocs(q);
  return snap.docs.map((d) => d.data() as AppUser);
}

/**
 * Cria um novo usuário (Auth + perfil no Firestore) sem derrubar a sessão
 * do administrador logado. Isso é feito usando uma instância SECUNDÁRIA e
 * temporária do Firebase App só para o cadastro; a sessão principal do
 * admin continua intacta.
 *
 * Alternativa mais robusta para produção: mover esta lógica para uma
 * Cloud Function callable usando o Admin SDK (veja README).
 */
export async function createUser(input: NewUserInput): Promise<void> {
  const secondaryAppName = `secondary-${Date.now()}`;
  const secondaryApp = initializeApp(firebaseConfig, secondaryAppName);
  const secondaryAuth = getAuth(secondaryApp);

  try {
    const cred = await createUserWithEmailAndPassword(
      secondaryAuth,
      input.email.trim().toLowerCase(),
      input.password
    );

    const newUser: AppUser = {
      uid: cred.user.uid,
      name: input.name.trim(),
      email: input.email.trim().toLowerCase(),
      area: input.area.trim(),
      isManager: input.isManager,
      isITManager: input.isITManager,
      isAdmin: input.isAdmin,
      active: true,
      createdAt: Date.now(),
    };

    await setDoc(doc(db, "users", cred.user.uid), newUser);

    // Envia e-mail para o usuário definir/trocar a senha inicial (opcional, mas recomendado).
    await sendPasswordResetEmail(secondaryAuth, newUser.email).catch(() => {});
  } finally {
    await signOut(secondaryAuth).catch(() => {});
    await deleteApp(secondaryApp).catch(() => {});
  }
}

export async function setUserActive(uid: string, active: boolean): Promise<void> {
  await updateDoc(doc(db, "users", uid), { active });
}

export async function updateUserFlags(
  uid: string,
  flags: Partial<Pick<AppUser, "isManager" | "isITManager" | "isAdmin" | "area" | "name">>
): Promise<void> {
  await updateDoc(doc(db, "users", uid), flags);
}

/**
 * Exclui o perfil do usuário no Firestore (ele deixa de aparecer/logar no app).
 * A remoção definitiva do login no Firebase Authentication exige o Admin SDK
 * (Cloud Function) ou exclusão manual no Console Firebase > Authentication,
 * pois o SDK do cliente não pode apagar contas de outros usuários.
 */
export async function deleteUserProfile(uid: string): Promise<void> {
  await deleteDoc(doc(db, "users", uid));
}
