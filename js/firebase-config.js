/**
 * Circlo Community - Firebase Configuration & Initialization
 * Powers global real-time database (Cloud Firestore) & authentication
 */

// Firebase project configuration
const firebaseConfig = {
  apiKey: "AIzaSyCfIxq_8rPDO8OHdMHmspLWW_WCEevVBlo",
  authDomain: "circlo-community.firebaseapp.com",
  projectId: "circlo-community",
  storageBucket: "circlo-community.firebasestorage.app",
  messagingSenderId: "190614742691",
  appId: "1:190614742691:web:cf007ba060010bc211c116"
};

// Initialize Firebase
if (typeof firebase === "undefined") {
  console.error("Firebase SDK not loaded. Please ensure scripts are included in index.html");
} else if (!firebase.apps.length) {
  firebase.initializeApp(firebaseConfig);
}

// Global Firebase instances
const auth = typeof firebase !== "undefined" ? firebase.auth() : null;
const db = typeof firebase !== "undefined" ? firebase.firestore() : null;

// Configure Google Auth Provider
let googleProvider = null;
if (typeof firebase !== "undefined" && firebase.auth) {
  googleProvider = new firebase.auth.GoogleAuthProvider();
  googleProvider.setCustomParameters({
    prompt: "select_account"
  });
}

