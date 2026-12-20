# Thats App – online mit GitHub Pages und Firebase

## 1. Firebase (console.firebase.google.com, Projekt thats-app-7c3a3)
1. **Authentication** → Anmeldemethode → **E-Mail-Adresse/Passwort** und **Google** aktivieren.
2. **Authentication** → Einstellungen → **Autorisierte Domains** → `DEINNAME.github.io` hinzufügen.
3. **Firestore Database** → Datenbank erstellen (Standort `europe-west3` Frankfurt).
4. Firestore → **Regeln** → Inhalt von `firestore.rules` einfügen, eure vier E-Mail-Adressen eintragen → **Veröffentlichen**.

## 2. config.js
- `apiKey`, `messagingSenderId`, `appId` aus Projekteinstellungen → Meine Apps → Web-App eintragen.
- Unter `FAMILY` die vier E-Mail-Adressen mit Namen eintragen (gleich wie in den Regeln).
- Wer kein Google-Konto hat (z. B. GMX): in der App E-Mail + Passwort eingeben → „Erstes Mal? Konto anlegen“ → Link in der Bestätigungs-Mail antippen.

## 3. GitHub
1. Repository `thats-app` (Public) öffnen → **Add file → Upload files**.
2. Alle Dateien aus diesem Ordner hineinziehen (inkl. Ordner `icons`) → **Commit changes**.
3. **Settings → Pages** → Source: *Deploy from a branch*, Branch `main`, Ordner `/ (root)` → Save.
4. Nach 1–2 Minuten: `https://DEINNAME.github.io/thats-app/`

## 4. Aufs Handy
- iPhone: Link in **Safari** öffnen → Teilen → **Zum Home-Bildschirm**.
- Android: Link in Chrome öffnen → Menü → **App installieren**.

## WLAN-Automation
- Zuhause: `https://DEINNAME.github.io/thats-app/#zuhause`
- Weg: `https://DEINNAME.github.io/thats-app/#weg`

Hinweis: Das Repository ist öffentlich, die Dateien kann jeder sehen. Eure **Daten** (Chat, Listen, Fotos) liegen in Firebase und sind nur für die vier eingetragenen, bestätigten E-Mail-Adressen lesbar.

## Kira später freischalten
1. In `config.js` unter `FAMILY` ihre Adresse ergänzen und die Datei in GitHub neu hochladen.
2. In Firebase → Firestore → Regeln dieselbe Adresse in die Liste eintragen → Veröffentlichen.
3. Kira legt in der App mit „Erstes Mal? Konto anlegen“ ihr Konto an.
