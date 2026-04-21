import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyBQ_7DC07mQSC0QKJXrZw_HRVn87U9a1hc",
  authDomain: "w-program.firebaseapp.com",
  projectId: "w-program",
  storageBucket: "w-program.firebasestorage.app",
  messagingSenderId: "303408238032",
  appId: "1:303408238032:web:9d64cdf1a7069b2e3c3dd5",
  measurementId: "G-HRLZJEX2PM",
};

let app, auth, db;
try {
  app = initializeApp(firebaseConfig);
  auth = getAuth(app);
  db = getFirestore(app);
} catch (error) {
  console.error("Firebase 초기화 에러:", error);
}

export { auth, db };
