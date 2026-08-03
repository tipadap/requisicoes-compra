import {
  collection,
  doc,
  getDocs,
  addDoc,
  updateDoc,
  deleteDoc,
  orderBy,
  query,
} from "firebase/firestore";
import { db } from "@/config/firebase";
import { Category } from "@/types";

const categoriesCol = collection(db, "categories");

export async function listCategories(onlyActive = false): Promise<Category[]> {
  const q = query(categoriesCol, orderBy("name"));
  const snap = await getDocs(q);
  const all = snap.docs.map((d) => ({ id: d.id, ...d.data() } as Category));
  return onlyActive ? all.filter((c) => c.active) : all;
}

export async function createCategory(name: string, requiresITApproval: boolean): Promise<void> {
  await addDoc(categoriesCol, {
    name: name.trim(),
    requiresITApproval,
    active: true,
    createdAt: Date.now(),
  });
}

export async function updateCategory(
  id: string,
  data: Partial<Pick<Category, "name" | "requiresITApproval" | "active">>
): Promise<void> {
  await updateDoc(doc(db, "categories", id), data);
}

export async function deleteCategory(id: string): Promise<void> {
  await deleteDoc(doc(db, "categories", id));
}
