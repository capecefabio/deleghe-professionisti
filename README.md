# Deleghe Professionisti — web app statica

Frontend realizzato con HTML, CSS e JavaScript, utilizzabile dai browser moderni su desktop, tablet e smartphone.

## Architettura
- GitHub Pages: pubblicazione dei file statici.
- Supabase Auth: accesso con email e password.
- Supabase PostgreSQL: archivio condiviso dei committenti con Row Level Security.
- jsPDF: generazione del PDF direttamente nel browser.

Non è richiesto un backend Python o Node.js.

## Configurazione Supabase
1. Crea un progetto Supabase.
2. Nel SQL Editor esegui `supabase/schema.sql`.
3. In Authentication crea manualmente gli utenti autorizzati. Lascia disabilitata la registrazione pubblica.
4. Copia Project URL e anon/public key da Project Settings > API.
5. Inseriscili in `config.js` nei campi `supabaseUrl` e `supabaseAnonKey`.

La chiave anon è destinata al browser: la protezione dei dati dipende dalle policy RLS. Non inserire mai service_role key nel frontend.

## Pubblicazione GitHub Pages
1. Repository Settings > Pages.
2. In Build and deployment seleziona Deploy from a branch.
3. Seleziona branch `main`, cartella `/ (root)`, quindi Save.
4. La pagina sarà disponibile all'indirizzo `https://capecefabio.github.io/deleghe-professionisti/`.

In alternativa, il workflow GitHub Actions incluso pubblica automaticamente il sito su GitHub Pages dopo aver abilitato Pages con source GitHub Actions nelle impostazioni del repository.

## Stato funzionale
- Login Supabase.
- Lettura committenti dal database condiviso.
- Selezione del tipo RL, DL o CS.
- Compilazione dati dell'incarico.
- Generazione PDF lato browser.

## Attenzione ai modelli
Il PDF attuale è una bozza tecnica e non riproduce i modelli legali originali. Non va firmato né utilizzato operativamente. Per completare RL e DL servono i PDF modello originali; per CS serve anche il relativo modello. Clausole e impaginazione dovranno essere riportate fedelmente e verificate.

## Privacy e sicurezza
Il repository dovrebbe restare privato. GitHub Pages pubblica il contenuto del sito: non inserire dati personali dei committenti, credenziali o segreti nei file frontend. I dati dei committenti sono nel database Supabase protetto da autenticazione e RLS. Prima dell'uso effettivo verificare configurazione, utenti autorizzati, backup e requisiti privacy aziendali.
