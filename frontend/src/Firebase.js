// src/firebase.js
// ─────────────────────────────────────────────────────────────────
// SETUP INSTRUCTIONS:
// 1. Go to https://console.firebase.google.com
// 2. Create project → Add Web App → copy config below
// 3. Go to Authentication → Sign-in method → Enable:
//    • Email/Password
//    • Google
// 4. Replace the placeholder values below with your real config
// ─────────────────────────────────────────────────────────────────

import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";

const firebaseConfig = {
  apiKey:            "AIzaSyAxON0gatcpF892RLrQDXpFRlGmaPtC6u8",
  authDomain:        "microbiotranformation.firebaseapp.com",
  projectId:         "microbiotranformation",
  storageBucket:     "microbiotranformation.firebasestorage.app",
  messagingSenderId: "962567656827",
  appId:             "1:962567656827:web:2a8c256254a39fb33119de",
  measurementId:     "G-LCKEFG79F3"
};

const app      = initializeApp(firebaseConfig);
export const auth     = getAuth(app);
export const googleProvider = new GoogleAuthProvider();