import { initializeApp, getApps, getApp } from "https://www.gstatic.com/firebasejs/11.0.0/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/11.0.0/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/11.0.0/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyDpaBYq7AcOewS4JFh4eSCPaZ-tu_S34FU",
  authDomain: "altasamuh-school.firebaseapp.com",
  projectId: "altasamuh-school",
  storageBucket: "altasamuh-school.firebasestorage.app",
  messagingSenderId: "432483957145",
  appId: "1:432483957145:web:5cdf5c7d33f85d9a5dfb08"
};

const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

export { app, auth, db };
