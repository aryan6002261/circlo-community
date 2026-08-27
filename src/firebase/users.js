import {
  doc,
  setDoc,
  getDoc,
  updateDoc,
  serverTimestamp,
} from "firebase/firestore";

import { db } from "./config";

export const createUserProfile = async (user) => {
  if (!user) return;

  const username =
    user.email?.split("@")[0] || "user";

  await setDoc(
    doc(db, "users", user.uid),
    {
      uid: user.uid,
      email: user.email,
      username: username,
      displayName: username,
      bio: "",
      avatar: "",
      createdAt: serverTimestamp(),
    },
    { merge: true }
  );
};

export const getUserProfile = async (uid) => {
  if (!uid) return null;

  const userRef = doc(db, "users", uid);
  const snapshot = await getDoc(userRef);

  if (!snapshot.exists()) {
    return null;
  }

  return snapshot.data();
};

export const updateUserProfile = async (uid, data) => {
  if (!uid) return;

  const userRef = doc(db, "users", uid);

  await updateDoc(userRef, {
    ...data,
    updatedAt: serverTimestamp(),
  });
};
