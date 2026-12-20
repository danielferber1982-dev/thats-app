// Thats App – Einstellungen
// 1) Firebase-Projekt thats-app-7c3a3 (bereits eingetragen)
export const firebaseConfig = {
  apiKey: "AIzaSyCwevSq062xnCz4TfxEXvphEdAccwuWHdI",
  authDomain: "thats-app-7c3a3.firebaseapp.com",
  projectId: "thats-app-7c3a3",
  storageBucket: "thats-app-7c3a3.firebasestorage.app",
  messagingSenderId: "260107889679",
  appId: "1:260107889679:web:f266bcdb4f117d2041877a"
};

// 2) Wer darf rein? E-Mail-Adresse → Name in der App (Groß-/Kleinschreibung egal)
//    Anmeldung geht mit Google-Konto ODER mit E-Mail + Passwort (z. B. GMX).
//    Dieselben Adressen auch in firestore.rules eintragen!
export const FAMILY = {
  "claudia.ferber@gmx.net": "Claudia",
  "juni.ferber@gmx.de": "Juni",
  // Kira: sobald sie eine E-Mail-Adresse hat, hier eintragen, z. B. "kira.ferber@gmx.de": "Kira",
  "daniel.ferber@gmx.de": "Daniel"
};
