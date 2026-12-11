# Deleghe Professionisti — web app statica

Frontend in HTML, CSS e JavaScript, utilizzabile da browser su desktop, tablet e smartphone.

## Architettura
- GitHub Pages: pubblicazione dei file statici.
- JavaScript + localStorage: rubrica committenti salvata nel browser del dispositivo.
- jsPDF: generazione del PDF direttamente nel browser.
- Nessun backend, database esterno o account aggiuntivo.

## Rubrica locale
Al primo avvio vengono caricati Andrea Nalini e Simone Sprecapane con i dati iniziali già predisposti. Dalla sezione **Rubrica committenti** è possibile:
- modificare un nominativo;
- aggiungere un nuovo committente;
- eliminare un nominativo;
- esportare la rubrica in un file JSON;
- importare una copia JSON precedentemente esportata.

Le modifiche sono salvate nel localStorage del browser. Restano disponibili sullo stesso browser e dispositivo, ma non si sincronizzano automaticamente con altri dispositivi o browser. Cancellare i dati del sito dal browser può eliminare la rubrica: usare periodicamente **Esporta rubrica JSON** e conservare il backup.

## Pubblicazione GitHub Pages
1. Repository Settings > Pages.
2. In Build and deployment seleziona GitHub Actions.
3. Attendi il completamento del workflow.
4. La pagina sarà disponibile all'indirizzo https://capecefabio.github.io/deleghe-professionisti/ se Pages è stato abilitato.

## Attenzione ai modelli
Il PDF attuale è una bozza tecnica e non riproduce i modelli legali originali. Non va firmato né utilizzato operativamente. Per completare RL e DL servono i PDF modello originali; per CS serve anche il relativo modello. Clausole e impaginazione dovranno essere riportate fedelmente e verificate.

## Privacy
I dati dei committenti sono salvati nel browser dell'utente, non in un database remoto. Chiunque abbia accesso al profilo/browser e ai dati del sito potrebbe consultarli. Prima dell'uso effettivo verificare che la memorizzazione locale sia conforme alle regole aziendali e alle policy privacy applicabili.
