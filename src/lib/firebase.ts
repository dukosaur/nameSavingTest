import { initializeApp, getApps, getApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

// Your web app's Firebase configuration.
// This is a public configuration and is safe to be exposed on the client.
const firebaseConfig = {
  "projectId": "studio-866946075-c34dc",
  "appId": "1:875007963382:web:d31435ee1687844a483cd7",
  "apiKey": "AIzaSyC2ly3ZZPXL2kFO1gPYilCkH7NjaJ0JZ6k",
  "authDomain": "studio-866946075-c34dc.firebaseapp.com",
  "measurementId": "",
  "messagingSenderId": "875007963382",
  "storageBucket": "studio-866946075-c34dc.appspot.com"
};

// Initialize Firebase
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const db = getFirestore(app);

export { app, db };
