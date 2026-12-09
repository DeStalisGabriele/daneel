#!/usr/bin/env python3
"""Legge gli ordini recenti di amazon.it con la sessione salvata (~/.config/daneel-app/amazon-state.json) e stampa
una lista JSON [{ordine, data, destinazione, stato, nome, dettaglio?}]. Lo lancia pacchi.py con
~/opt/hevy-venv/bin/python. Per gli ordini non ancora consegnati legge anche la pagina «Traccia il pacco»
(stima, corriere, numero di spedizione, aggiornamenti con giorno, ora e luogo).
La password non passa mai di qui: la sessione l'ha creata Gabriele accedendo a mano da una finestra del browser.
Codice di uscita 3 = sessione scaduta (serve rifare l'accesso)."""

import json
import os
import re
import sys
import unicodedata
from pathlib import Path

from playwright.sync_api import sync_playwright

STATO = Path(os.environ.get("DANEEL_CONFIG", Path.home() / ".config/daneel-app")) / "amazon-state.json"
URL = "https://www.amazon.it/gp/css/order-history"
SALTA = ("il tuo pacco", "il pacco", "restituisci", "il periodo", "acquistalo", "ricevi", "traccia", "altre opzioni",
         "scrivi", "condividi", "problemi", "feedback", "visualizza", "fattura", "idoneo")
FINALI = ("consegnato", "ritirat", "rimborsat", "annullat", "reso")
GIORNO = re.compile(r"^(lunedì|martedì|mercoledì|giovedì|venerdì|sabato|domenica)( |$)", re.I)
ORA = re.compile(r"^\d{1,2}:\d{2}$")
LUOGO = re.compile(r"^[A-ZÀ-Ü][\w'’. -]+, ?[A-Z]{2}$")
FASCIA = re.compile(r"(tra le|entro le|dalle) ", re.I)


def leggi(testo: str) -> list[dict]:
    out = []
    for blocco in re.split(r"ORDINE EFFETTUATO IL:", testo, flags=re.I)[1:]:
        righe = [r.strip() for r in blocco.splitlines() if r.strip()]
        m = re.search(r"ORDINE #\s*([\d-]{15,})", blocco)
        if not m or not righe:
            continue
        data = righe[0]
        dest = ""
        if "INVIA A" in righe:
            i = righe.index("INVIA A")
            dest = righe[i + 1] if i + 1 < len(righe) else ""
        k = next((i for i, r in enumerate(righe) if r.lower().startswith("visualizza dettagli ordine")), None)
        if k is None or k + 1 >= len(righe):
            continue
        stato = righe[k + 1]
        nome = next((r for r in righe[k + 2:] if len(r) > 25 and not r.lower().startswith(SALTA)), "Ordine Amazon")
        out.append({"ordine": m.group(1), "data": data, "destinazione": dest, "stato": stato, "nome": nome[:60]})
    return out


def dettaglio(pg, url: str) -> dict:
    """La pagina «Traccia il pacco» di un ordine, con gli aggiornamenti della finestra «Visualizza tutti gli
    aggiornamenti» (dal più recente al più vecchio, come li mostra Amazon)."""
    pg.goto(url, wait_until="domcontentloaded", timeout=45000)
    pg.wait_for_timeout(2500)
    t = unicodedata.normalize("NFC", pg.inner_text("body"))
    i = t.find("Visualizza tutti gli ordini")
    j = t.find("Indirizzo di spedizione", i)
    righe = [r.strip() for r in t[i + 27:j if j > 0 else i + 1500].splitlines() if r.strip()]
    d = {"titolo": righe[0] if righe else "", "sotto": righe[2] if len(righe) > 2 else ""}
    m = re.search(r"Numero della spedizione:\s*(\S+)", t)
    d["spedizione"] = m.group(1) if m else ""
    d["corriere"] = next((r for r in righe if r.lower().startswith(("consegna con", "spedito da", "corriere"))), "")
    d["fascia"] = next((r for r in righe if re.search(r"\d{1,2}[:.]\d{2}", r) and FASCIA.search(r)), "")
    eventi = []
    try:
        pg.get_by_text("Visualizza tutti gli aggiornamenti").first.click()
        pg.wait_for_timeout(2500)
        for el in pg.query_selector_all("[role=dialog]"):
            tx = unicodedata.normalize("NFC", el.inner_text())
            if "Servizio Clienti" in tx and "ore sono indicate" in tx:
                corpo = tx.split("Servizio Clienti.", 1)[-1].split("Le ore sono indicate")[0]
                giorno, ora = "", ""
                for r in (x.strip() for x in corpo.splitlines()):
                    if not r:
                        continue
                    if GIORNO.match(r):
                        giorno, ora = r, ""
                    elif ORA.match(r):
                        ora = r
                    elif LUOGO.match(r) and eventi:
                        eventi[-1]["dove"] = r
                    else:
                        eventi.append({"giorno": giorno, "ora": ora, "testo": r, "dove": ""})
                        ora = ""
                break
    except Exception:  # noqa: BLE001
        pass
    d["eventi"] = eventi
    return d


def main():
    if not STATO.exists():
        print(json.dumps({"errore": "Account Amazon non collegato"}))
        sys.exit(3)
    with sync_playwright() as p:
        b = p.chromium.launch(headless=True)
        try:
            c = b.new_context(storage_state=str(STATO), locale="it-IT")
            pg = c.new_page()
            pg.goto(URL, wait_until="domcontentloaded", timeout=45000)
            pg.wait_for_timeout(2000)
            if "signin" in pg.url or "/ap/" in pg.url:
                print(json.dumps({"errore": "Sessione Amazon scaduta"}))
                sys.exit(3)
            ordini = leggi(unicodedata.normalize("NFC", pg.inner_text("body")))
            if not ordini:
                print(json.dumps({"errore": "Nessun ordine letto (pagina cambiata?)"}))
                sys.exit(4)
            link = {}
            for h in pg.eval_on_selector_all("a", "els => els.filter(e => /Traccia il pacco/i.test(e.innerText)).map(e => e.href)"):
                m = re.search(r"orderId=([0-9-]+)", h)
                if m:
                    link.setdefault(m.group(1), h)
            fatti = 0
            for o in ordini:
                if o["stato"].lower().startswith(FINALI) or o["ordine"] not in link or fatti >= 6:
                    continue
                try:
                    o["dettaglio"] = dettaglio(c.new_page(), link[o["ordine"]])
                    fatti += 1
                except Exception:  # noqa: BLE001
                    pass
            tmp = STATO.with_suffix(".tmp")
            c.storage_state(path=str(tmp))  # tiene fresca la sessione
            os.chmod(tmp, 0o600)
            os.replace(tmp, STATO)
        finally:
            b.close()
    print(json.dumps({"ordini": ordini}, ensure_ascii=False))


if __name__ == "__main__":
    main()
