import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyCfIxq_8rPDO8OHdMHmspLWW_WCEevVBlo",
  authDomain: "circlo-community.firebaseapp.com",
  projectId: "circlo-community",
  storageBucket: "circlo-community.firebasestorage.app",
  messagingSenderId: "190614742691",
  appId: "1:190614742691:web:cf007ba060010bc211c116",
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
