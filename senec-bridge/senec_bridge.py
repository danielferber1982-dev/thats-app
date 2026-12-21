#!/usr/bin/env python3
"""SENEC.Home V3 hybrid -> thats app (Firebase).

Liest den Speicher im Heimnetz jede Minute über die lokale Schnittstelle
https://<IP>/lala.cgi aus und schreibt die Werte in die Firebase-Datenbank
der thats app (Dokument energy/senec).

Test ohne Firebase:   python senec_bridge.py --test
Dauerbetrieb:         python senec_bridge.py
"""
import struct
import sys
import time

import requests
import urllib3

# ---- Einstellungen -------------------------------------------------------
SENEC_IP = "192.168.178.XX"        # IP des SENEC-Speichers (aus der FRITZ!Box)
KEY_FILE = "firebase-key.json"     # privater Schlüssel des Firebase-Dienstkontos
INTERVAL = 60                      # Sekunden zwischen zwei Abfragen
# --------------------------------------------------------------------------

urllib3.disable_warnings()  # der Speicher nutzt ein selbst ausgestelltes Zertifikat

FIELDS = ["GUI_BAT_DATA_FUEL_CHARGE", "GUI_BAT_DATA_POWER", "GUI_HOUSE_POW",
          "GUI_GRID_POW", "GUI_INVERTER_POWER", "STAT_STATE"]
REQUEST = {"ENERGY": {k: "" for k in FIELDS}}


def decode(v):
    """lala.cgi liefert Werte als 'typ_hex', z. B. fl_42C80000 = 100.0"""
    if isinstance(v, list):
        return [decode(x) for x in v]
    if not isinstance(v, str) or "_" not in v:
        return v
    typ, h = v.split("_", 1)
    try:
        if typ == "fl":
            return struct.unpack(">f", bytes.fromhex(h))[0]
        if typ in ("u1", "u3", "u6", "u8"):
            return int(h, 16)
        if typ in ("i1", "i3", "i8"):
            n, bits = int(h, 16), len(h) * 4
            return n - (1 << bits) if n >= 1 << (bits - 1) else n
        if typ == "st":
            return h
    except ValueError:
        pass
    return v


def read_senec():
    r = requests.post(f"https://{SENEC_IP}/lala.cgi", json=REQUEST, verify=False, timeout=10)
    r.raise_for_status()
    e = {k: decode(v) for k, v in r.json().get("ENERGY", {}).items()}
    num = lambda k: float(e.get(k) or 0)
    return {
        "pv": round(abs(num("GUI_INVERTER_POWER"))),   # Solarleistung in W
        "house": round(num("GUI_HOUSE_POW")),          # Hausverbrauch in W
        "grid": round(num("GUI_GRID_POW")),            # + Bezug / - Einspeisung in W
        "bat": round(num("GUI_BAT_DATA_POWER")),       # + laden / - entladen in W
        "soc": round(num("GUI_BAT_DATA_FUEL_CHARGE"), 1),  # Akku in %
        "state": e.get("STAT_STATE"),
    }


def main():
    if "--test" in sys.argv:
        print(read_senec())
        return
    import firebase_admin
    from firebase_admin import credentials, firestore
    firebase_admin.initialize_app(credentials.Certificate(KEY_FILE))
    doc = firestore.client().collection("energy").document("senec")
    print("SENEC-Brücke läuft. Beenden mit Strg+C.")
    while True:
        try:
            v = read_senec()
            v.update(id="senec", at=int(time.time() * 1000))
            doc.set(v)
            print(time.strftime("%H:%M:%S"), v)
        except Exception as ex:  # Netz kurz weg, Speicher startet neu usw.
            print(time.strftime("%H:%M:%S"), "Fehler:", ex)
        time.sleep(INTERVAL)


if __name__ == "__main__":
    main()
