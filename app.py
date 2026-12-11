import os
import hmac
import sqlite3
from datetime import date
from pathlib import Path
from io import BytesIO
from typing import Optional

from fastapi import FastAPI, Depends, Form, HTTPException
from fastapi.responses import HTMLResponse, StreamingResponse
from fastapi.security import HTTPBasic, HTTPBasicCredentials
from fastapi.staticfiles import StaticFiles
from reportlab.lib.pagesizes import A4
from reportlab.lib.units import mm
from reportlab.pdfgen import canvas

BASE_DIR = Path(__file__).resolve().parent
DB_PATH = Path(os.getenv("DATABASE_PATH", str(BASE_DIR / "deleghe.sqlite3")))
APP_USER = os.getenv("APP_USER", "admin")
APP_PASSWORD = os.getenv("APP_PASSWORD")
security = HTTPBasic()

app = FastAPI(title="Deleghe Professionisti", version="0.1.0")
app.mount("/static", StaticFiles(directory=BASE_DIR / "static"), name="static")

CLIENTS = [
    {
        "name": "Andrea Nalini",
        "birth_place": "Torino",
        "birth_date": "1970-09-19",
        "role_address": "Piazza San Carlo, 156 – Torino",
        "structure": "R.E. Local Activities Piemonte, Valle d'Aosta, Liguria e Sardegna",
        "office_address": "Corso Inghilterra, 3 – Nuovo Centro Direzionale, 10138 Torino",
        "email": "andrea.nalini@intesasanpaolo.com",
        "cc_email": "roberto.terzo@intesasanpaolo.com",
        "phone": "+39 348 4417376",
        "alternate_phone": "+39 348 2809390",
        "pec": "polo-piemonteliguria@pec.intesasanpaolo.com",
    },
    {
        "name": "Simone Sprecapane",
        "birth_place": "Milano",
        "birth_date": "1971-03-11",
        "role_address": "Piazza San Carlo, 156 – Torino",
        "structure": "Real Estate Management",
        "office_address": "Piazza San Carlo, 156 – Torino",
        "email": "simone.sprecapane@intesasanpaolo.com",
        "cc_email": "andrea.nalini@intesasanpaolo.com",
        "phone": "+39 335 7425413",
        "alternate_phone": "+39 348 4417376",
        "pec": "realestate.management@pec.intesasanpaolo.com",
    },
]

def db():
    DB_PATH.parent.mkdir(parents=True, exist_ok=True)
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    with db() as conn:
        conn.execute("""CREATE TABLE IF NOT EXISTS clients (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL UNIQUE,
            birth_place TEXT, birth_date TEXT, role_address TEXT,
            structure TEXT, office_address TEXT, email TEXT, cc_email TEXT,
            phone TEXT, alternate_phone TEXT, pec TEXT
        )""")
        count = conn.execute("SELECT COUNT(*) FROM clients").fetchone()[0]
        if count == 0:
            for c in CLIENTS:
                cols = ",".join(c.keys())
                marks = ",".join("?" for _ in c)
                conn.execute(f"INSERT INTO clients ({cols}) VALUES ({marks})", tuple(c.values()))

@app.on_event("startup")
def startup():
    init_db()

def require_auth(credentials: HTTPBasicCredentials = Depends(security)):
    if not APP_PASSWORD:
        raise HTTPException(status_code=503, detail="Configurare APP_PASSWORD prima di usare l'applicazione.")
    valid_user = hmac.compare_digest(credentials.username.encode(), APP_USER.encode())
    valid_pass = hmac.compare_digest(credentials.password.encode(), APP_PASSWORD.encode())
    if not (valid_user and valid_pass):
        raise HTTPException(status_code=401, detail="Credenziali non valide", headers={"WWW-Authenticate": "Basic"})
    return credentials.username

@app.get("/", response_class=HTMLResponse)
def home(_: str = Depends(require_auth)):
    return (BASE_DIR / "static" / "index.html").read_text(encoding="utf-8")

@app.get("/api/clients")
def get_clients(_: str = Depends(require_auth)):
    with db() as conn:
        rows = conn.execute("SELECT * FROM clients ORDER BY name").fetchall()
        return [dict(row) for row in rows]

@app.post("/api/deleghe")
def create_delega(
    tipo: str = Form(...),
    client_id: int = Form(...),
    professional: str = Form(...),
    place: str = Form(...),
    intervention_date: str = Form(...),
    description: str = Form(...),
    _: str = Depends(require_auth),
):
    if tipo not in {"RL", "DL", "CS"}:
        raise HTTPException(400, "Tipo delega non valido")
    with db() as conn:
        client = conn.execute("SELECT * FROM clients WHERE id=?", (client_id,)).fetchone()
    if not client:
        raise HTTPException(404, "Committente non trovato")

    # Documento provvisorio: da sostituire con il modello ufficiale approvato.
    buffer = BytesIO()
    pdf = canvas.Canvas(buffer, pagesize=A4)
    width, height = A4
    pdf.setTitle(f"Bozza delega {tipo} - {client['name']}")
    y = height - 25 * mm
    pdf.setFont("Helvetica-Bold", 16)
    pdf.drawString(22 * mm, y, f"BOZZA DELEGA {tipo}")
    y -= 12 * mm
    pdf.setFont("Helvetica-Bold", 10)
    pdf.drawString(22 * mm, y, "DOCUMENTO PROVVISORIO - NON VALIDO PER LA SOTTOSCRIZIONE")
    y -= 18 * mm
    pdf.setFont("Helvetica", 10)
    lines = [
        f"Committente: {client['name']}",
        f"Nato/a a: {client['birth_place']} il {client['birth_date']}",
        f"Domicilio per la carica: {client['role_address']}",
        f"Struttura: {client['structure']}",
        f"Indirizzo ufficio: {client['office_address']}",
        f"Email: {client['email']}",
        f"PEC: {client['pec']}",
        f"Professionista: {professional}",
        f"Luogo: {place}",
        f"Data intervento: {intervention_date}",
        "Descrizione intervento:",
    ]
    for line in lines:
        pdf.drawString(22 * mm, y, line[:115])
        y -= 8 * mm
    for part in description.splitlines() or [""]:
        pdf.drawString(22 * mm, y, part[:115])
        y -= 6 * mm
        if y < 25 * mm:
            pdf.showPage()
            y = height - 25 * mm
    y -= 10 * mm
    pdf.setFont("Helvetica-Bold", 9)
    pdf.drawString(22 * mm, y, "ATTENZIONE: impaginazione e clausole legali del modello ufficiale non sono ancora state integrate.")
    pdf.save()
    buffer.seek(0)
    filename = f"bozza_delega_{tipo.lower()}_{date.today().isoformat()}.pdf"
    return StreamingResponse(buffer, media_type="application/pdf", headers={"Content-Disposition": f'attachment; filename="{filename}"'})
