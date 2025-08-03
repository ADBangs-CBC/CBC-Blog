
// Import the functions you need from the SDKs you need
import { initializeApp, getApps, getApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
const firebaseConfig = {
  "projectId": "cyberpulse-blog",
  "appId": "1:548421445743:web:f07e67944ede63b879059a",
  "storageBucket": "cyberpulse-blog.appspot.com",
  "apiKey": "AIzaSyBCDE8rtlsD9sD2dGdwfm47mEduq9wZLRU",
  "authDomain": "cyberpulse-blog.firebaseapp.com",
  "measurementId": "",
  "messagingSenderId": "548421445743"
};

// Initialize Firebase
const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
const db = getFirestore(app);
const storage = getStorage(app);

export { app, db, storage };

    