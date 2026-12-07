
import { initializeApp } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js";

import {
  getFirestore,
  collection,
  addDoc,
  getDocs,
  doc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";

import {
  getAuth,
  signInAnonymously,
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";

const firebaseConfig = {
  apiKey: "AIzaSyDKhe5FhtbxaWnCSXZYcgoKC1xGrkPI6SA",
  authDomain: "task-tracker-2c4e4.firebaseapp.com",
  projectId: "task-tracker-2c4e4",
  storageBucket: "task-tracker-2c4e4.firebasestorage.app",
  messagingSenderId: "249038627682",
  appId: "1:249038627682:web:f5b8edd5b81d58a3e1423b"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const auth = getAuth(app);

// Automatically sign in each visitor anonymously
function getUser() {
  return new Promise((resolve, reject) => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      unsubscribe();

      try {
        if (user) {
          resolve(user);
        } else {
          const credential = await signInAnonymously(auth);
          resolve(credential.user);
        }
      } catch (error) {
        reject(error);
      }
    }, reject);
  });
}

export {
  db,
  auth,
  getUser,
  signInAnonymously,
  onAuthStateChanged,
  collection,
  addDoc,
  getDocs,
  doc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy
};
