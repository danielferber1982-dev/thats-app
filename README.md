// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyCwevSq062xnCz4TfxEXvphEdAccwuWHdI",
  authDomain: "thats-app-7c3a3.firebaseapp.com",
  projectId: "thats-app-7c3a3",
  storageBucket: "thats-app-7c3a3.firebasestorage.app",
  messagingSenderId: "260107889679",
  appId: "1:260107889679:web:f266bcdb4f117d2041877a",
  measurementId: "G-13D9RF72VZ"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);
