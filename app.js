(() => {
  const $ = id => document.getElementById(id);
  const show = (id, yes=true) => $(id).classList.toggle("hidden", !yes);
  const config = window.APP_CONFIG || {};
  const configured = config.supabaseUrl && config.supabaseAnonKey &&
    !config.supabaseUrl.includes("YOUR-PROJECT") && !config.supabaseAnonKey.includes("YOUR_SUPABASE");
  let clientApi = null, clients = [];
  const esc = value => String(value ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  function setStatus(message, error=false){$("formStatus").textContent=message;$("formStatus").style.color=error?"#b42318":"";}
  function showClient(c){
    $("clientInfo").innerHTML = c ? '<strong>'+esc(c.name)+'</strong><br>'+esc(c.structure||"")+'<br>'+esc(c.office_address||"")+'<br>'+esc(c.email||"") : "";
    show("clientInfo",!!c);
  }
  async function loadClients(){
    const {data,error}=await clientApi.from("clients").select("*").order("name");
    if(error) throw error;
    clients=data||[];
    $("client").innerHTML='<option value="">Seleziona un committente</option>'+clients.map(c=>'<option value="'+esc(c.id)+'">'+esc(c.name)+'</option>').join("");
    $("clientsList").innerHTML=clients.map(c=>'<div class="client-card"><strong>'+esc(c.name)+'</strong><span>'+esc(c.structure||"")+'</span></div>').join("") || '<p class="muted">Nessun committente presente.</p>';
  }
  function generatePdf(c){
    const {jsPDF}=window.jspdf; const pdf=new jsPDF({unit:"mm",format:"a4"});
    const left=20, width=170; let y=22;
    pdf.setFont("helvetica","bold");pdf.setFontSize(18);pdf.text("BOZZA DELEGA "+$("tipo").value,left,y);y+=10;
    pdf.setFontSize(9);pdf.setTextColor(160,75,35);pdf.text("DOCUMENTO PROVVISORIO - NON VALIDO PER LA SOTTOSCRIZIONE",left,y);y+=13;
    pdf.setTextColor(30,40,52);pdf.setFont("helvetica","normal");pdf.setFontSize(10);
    const lines=[
      "Committente: "+c.name,
      "Nato/a a: "+(c.birth_place||"")+" il "+(c.birth_date||""),
      "Domicilio per la carica: "+(c.role_address||""),
      "Struttura: "+(c.structure||""),
      "Indirizzo ufficio: "+(c.office_address||""),
      "Email: "+(c.email||""),"PEC: "+(c.pec||""),
      "Professionista delegato: "+$("professional").value,
      "Luogo: "+$("place").value,"Data intervento: "+$("date").value,
      "Descrizione intervento:"
    ];
    lines.forEach(line=>{const wrapped=pdf.splitTextToSize(line,width);if(y+wrapped.length*5>270){pdf.addPage();y=20;}pdf.text(wrapped,left,y);y+=wrapped.length*5+2;});
    const desc=pdf.splitTextToSize($("description").value,width);
    desc.forEach(line=>{if(y>275){pdf.addPage();y=20;}pdf.text(line,left,y);y+=5;});
    y+=12;if(y>275){pdf.addPage();y=20;}
    pdf.setFont("helvetica","bold");pdf.setFontSize(8);pdf.setTextColor(160,75,35);
    pdf.text(pdf.splitTextToSize("ATTENZIONE: il documento non riproduce ancora il modello ufficiale e non deve essere firmato o utilizzato come delega valida.",width),left,y);
    pdf.save("bozza_delega_"+$("tipo").value.toLowerCase()+"_"+$("date").value+".pdf");
  }
  $("client").addEventListener("change",()=>showClient(clients.find(c=>String(c.id)===$("client").value)));
  $("loginForm").addEventListener("submit",async e=>{
    e.preventDefault();$("authError").textContent="";
    const {error}=await clientApi.auth.signInWithPassword({email:$("email").value,password:$("password").value});
    if(error){$("authError").textContent="Accesso non riuscito. Verifica le credenziali.";return;}
    await renderSession();
  });
  $("logoutBtn").addEventListener("click",async()=>{await clientApi.auth.signOut();await renderSession();});
  $("delegaForm").addEventListener("submit",e=>{
    e.preventDefault();const c=clients.find(x=>String(x.id)===$("client").value);
    if(!c){setStatus("Seleziona un committente.",true);return;}
    generatePdf(c);setStatus("PDF generato sul dispositivo.");
  });
  async function renderSession(){
    const {data:{session}}=await clientApi.auth.getSession();
    show("loading",false);show("setupNotice",false);show("authView",!session);show("appView",!!session);show("logoutBtn",!!session);
    if(session){try{await loadClients();}catch(e){setStatus("Errore nel caricamento dei committenti. Verifica la configurazione del database.",true);}}
  }
  if(!configured || !window.supabase){show("loading",false);show("setupNotice",true);return;}
  clientApi=window.supabase.createClient(config.supabaseUrl,config.supabaseAnonKey);
  renderSession();
  clientApi.auth.onAuthStateChange(()=>{renderSession();});
})();