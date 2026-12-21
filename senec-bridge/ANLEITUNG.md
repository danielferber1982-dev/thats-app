# SENEC-Brücke für die thats app

Liest den SENEC.Home V3 hybrid im Heimnetz aus und schickt die Werte jede Minute
an die thats app (Seite „Energie“). Läuft auf jedem Gerät mit Python, das immer an ist
(Windows-PC, Raspberry Pi, NAS).

## 1. Python und Pakete
- Python 3 installieren (Windows: python.org, beim Installieren „Add to PATH“ anhaken).
- In diesem Ordner: `pip install -r requirements.txt`

## 2. IP eintragen und testen
- IP des Speichers in der FRITZ!Box nachsehen (Heimnetz → Netzwerk), dort
  „immer die gleiche IPv4-Adresse zuweisen“ anhaken.
- In `senec_bridge.py` oben bei `SENEC_IP` eintragen.
- Test: `python senec_bridge.py --test` → es erscheinen Werte wie
  `{'pv': 3120, 'house': 640, 'grid': -1800, 'bat': 680, 'soc': 74.5, ...}`

## 3. Schlüssel für Firebase
- console.firebase.google.com → Projekt thats-app-7c3a3 → Zahnrad
  „Projekteinstellungen“ → „Dienstkonten“ → „Neuen privaten Schlüssel generieren“.
- Die Datei als `firebase-key.json` in diesen Ordner legen.
- **Diese Datei niemals weitergeben oder auf GitHub hochladen** – sie erlaubt vollen
  Zugriff auf eure Datenbank.

## 4. Dauerbetrieb
- Start: `python senec_bridge.py`
- Windows automatisch beim Anmelden: Win+R → `shell:startup` → eine Verknüpfung zu
  `start_windows.bat` hineinlegen. Läuft dann unsichtbar im Hintergrund.
- Raspberry Pi / Linux: z. B. per `crontab -e` → `@reboot cd /pfad/senec-bridge && python3 senec_bridge.py`
