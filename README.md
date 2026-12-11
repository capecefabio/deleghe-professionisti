# Deleghe Professionisti

MVP iniziale per compilare i dati di una delega e generare un PDF provvisorio.

## Stato

- Backend FastAPI.
- Database SQLite inizializzato automaticamente con i due committenti precaricati.
- Form web per RL, DL e CS.
- Generazione di PDF tecnici **non validi per la sottoscrizione**.

I PDF generati in questa versione NON riproducono i modelli ufficiali né le relative clausole. Prima dell'uso operativo occorre integrare e verificare i modelli originali RL, DL e CS.

## Avvio locale

Richiede Python 3.11 o superiore.

```bash
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
export APP_USER=admin
export APP_PASSWORD='inserire-una-password-lunga'
uvicorn app:app --reload
```

Aprire http://127.0.0.1:8000. Il browser chiederà le credenziali HTTP Basic.

## Configurazione

- `APP_USER`: utente per l'accesso (default: admin).
- `APP_PASSWORD`: password obbligatoria. Senza questa variabile l'app non è utilizzabile.
- `DATABASE_PATH`: percorso del database SQLite (default: `./deleghe.sqlite3`).

## Prima della pubblicazione

Non distribuire questa versione su Internet senza:
1. autenticazione adeguata e gestione degli utenti;
2. HTTPS e segreti configurati nell'hosting, mai nel repository;
3. database persistente con backup;
4. verifica dei permessi e dei requisiti privacy;
5. sostituzione dei PDF provvisori con i modelli ufficiali approvati.

Per un hosting multiutente si raccomanda PostgreSQL gestito. SQLite è previsto qui solo per sviluppo e test.
