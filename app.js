(() => {
  const $ = id => document.getElementById(id);
  const STORAGE_KEY = "deleghe-professionisti.clients.v1";
  const seedClients = [
    {id:"andrea-nalini",name:"Andrea Nalini",birth_place:"Torino",birth_date:"1970-09-19",role_address:"Piazza San Carlo, 156 – Torino",structure:"R.E. Local Activities Piemonte, Valle d'Aosta, Liguria e Sardegna",office_address:"Corso Inghilterra, 3 – Nuovo Centro Direzionale, 10138 Torino",email:"andrea.nalini@intesasanpaolo.com",cc_email:"roberto.terzo@intesasanpaolo.com",phone:"+39 348 4417376",alternate_phone:"+39 348 2809390",pec:"polo-piemonteliguria@pec.intesasanpaolo.com"},
    {id:"simone-sprecapane",name:"Simone Sprecapane",birth_place:"Milano",birth_date:"1971-03-11",role_address:"Piazza San Carlo, 156 – Torino",structure:"Real Estate Management",office_address:"Piazza San Carlo, 156 – Torino",email:"simone.sprecapane@intesasanpaolo.com",cc_email:"andrea.nalini@intesasanpaolo.com",phone:"+39 335 7425413",alternate_phone:"+39 348 4417376",pec:"realestate.management@pec.intesasanpaolo.com"}
  ];
  const fields = ["name","birth_place","birth_date","role_address","structure","office_address","email","cc_email","phone","alternate_phone","pec"];
  const esc = value => String(value ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  let clients = loadClients();
  function loadClients(){
    try { const saved=localStorage.getItem(STORAGE_KEY); if(saved){const parsed=JSON.parse(saved);if(Array.isArray(parsed)) return parsed;} }
    catch(e){console.warn("Rubrica locale non leggibile:",e);}
    localStorage.setItem(STORAGE_KEY,JSON.stringify(seedClients)); return seedClients.map(c=>({...c}));
  }
  function persist(){localStorage.setItem(STORAGE_KEY,JSON.stringify(clients));}
  function setStatus(message,error=false){$("formStatus").textContent=message;$("formStatus").style.color=error?"#b42318":"";}
  function showClient(c){
    $("clientInfo").innerHTML=c?'<strong>'+esc(c.name)+'</strong><br>'+esc(c.structure||"")+'<br>'+esc(c.office_address||"")+'<br>'+esc(c.email||""):"";
    $("clientInfo").classList.toggle("hidden",!c);
  }
  function renderClients(){
    const selected=$("client").value;
    $("client").innerHTML='<option value="">Seleziona un committente</option>'+clients.map(c=>'<option value="'+esc(c.id)+'">'+esc(c.name)+'</option>').join("");
    if(clients.some(c=>c.id===selected)) $("client").value=selected;
    showClient(clients.find(c=>c.id===$("client").value));
    $("clientsList").innerHTML=clients.map(c=>'<article class="client-card"><div class="client-card-main"><strong>'+esc(c.name)+'</strong><span>'+esc(c.structure||"")+'</span><small>'+esc(c.email||"")+'</small></div><div class="client-card-actions"><button type="button" class="button ghost small" data-edit="'+esc(c.id)+'">Modifica</button><button type="button" class="button danger small" data-delete="'+esc(c.id)+'">Elimina</button></div></article>').join("")||'<p class="muted">Rubrica vuota. Aggiungi un committente.</p>';
  }
  function resetEditor(){$("clientForm").reset();$("editId").value="";$("editorTitle").textContent="Nuovo committente";$("clientEditor").classList.add("hidden");}
  function openEditor(c){
    $("clientForm").reset();$("editId").value=c?.id||"";$("editorTitle").textContent=c?"Modifica committente":"Nuovo committente";
    fields.forEach(key=>{const map={name:"editName",birth_place:"editBirthPlace",birth_date:"editBirthDate",role_address:"editRoleAddress",structure:"editStructure",office_address:"editOfficeAddress",email:"editEmail",cc_email:"editCcEmail",phone:"editPhone",alternate_phone:"editAlternatePhone",pec:"editPec"};$(map[key]).value=c?.[key]||"";});
    $("clientEditor").classList.remove("hidden");$("clientEditor").scrollIntoView({behavior:"smooth",block:"start"});
  }
  $("client").addEventListener("change",()=>showClient(clients.find(c=>c.id===$("client").value)));
  $("addClientBtn").addEventListener("click",()=>openEditor(null));
  $("cancelEditBtn").addEventListener("click",resetEditor);
  $("clientsList").addEventListener("click",e=>{
    const edit=e.target.closest("[data-edit]");const del=e.target.closest("[data-delete]");
    if(edit){const c=clients.find(x=>x.id===edit.dataset.edit);if(c)openEditor(c);}
    if(del){const c=clients.find(x=>x.id===del.dataset.delete);if(c&&confirm("Eliminare "+c.name+" dalla rubrica di questo browser?")){clients=clients.filter(x=>x.id!==c.id);persist();renderClients();}}
  });
  $("clientForm").addEventListener("submit",e=>{
    e.preventDefault();const id=$("editId").value||("client-"+Date.now());
    const map={name:"editName",birth_place:"editBirthPlace",birth_date:"editBirthDate",role_address:"editRoleAddress",structure:"editStructure",office_address:"editOfficeAddress",email:"editEmail",cc_email:"editCcEmail",phone:"editPhone",alternate_phone:"editAlternatePhone",pec:"editPec"};
    const item={id};fields.forEach(k=>item[k]=$(map[k]).value.trim());
    if(clients.some(c=>c.id!==id&&c.name.toLocaleLowerCase()===item.name.toLocaleLowerCase())){alert("Esiste già un committente con questo nome.");return;}
    const idx=clients.findIndex(c=>c.id===id);if(idx>=0)clients[idx]=item;else clients.push(item);
    persist();renderClients();$("client").value=id;showClient(item);resetEditor();
  });
  $("exportBtn").addEventListener("click",()=>{
    const blob=new Blob([JSON.stringify(clients,null,2)],{type:"application/json"});const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download="rubrica-committenti.json";a.click();URL.revokeObjectURL(url);
  });
  $("importFile").addEventListener("change",async e=>{
    const file=e.target.files[0];if(!file)return;
    try{const data=JSON.parse(await file.text());if(!Array.isArray(data)||data.some(c=>!c.name))throw new Error("Formato non valido");
      if(confirm("Sostituire tutta la rubrica attuale con "+data.length+" committenti?")){clients=data.map((c,i)=>({id:String(c.id||("import-"+Date.now()+"-"+i)),...Object.fromEntries(fields.map(k=>[k,String(c[k]||"")]))}));persist();renderClients();resetEditor();}
    }catch(err){alert("File non valido. Seleziona un'esportazione della rubrica in formato JSON.");}e.target.value="";
  });
  function generatePdf(c){
    const {jsPDF}=window.jspdf;const pdf=new jsPDF({unit:"mm",format:"a4"});const left=20,width=170;let y=22;
    pdf.setFont("helvetica","bold");pdf.setFontSize(18);pdf.text("BOZZA DELEGA "+$("tipo").value,left,y);y+=10;
    pdf.setFontSize(9);pdf.setTextColor(160,75,35);pdf.text("DOCUMENTO PROVVISORIO - NON VALIDO PER LA SOTTOSCRIZIONE",left,y);y+=13;
    pdf.setTextColor(30,40,52);pdf.setFont("helvetica","normal");pdf.setFontSize(10);
    const lines=["Committente: "+c.name,"Nato/a a: "+(c.birth_place||"")+" il "+(c.birth_date||""),"Domicilio per la carica: "+(c.role_address||""),"Struttura: "+(c.structure||""),"Indirizzo ufficio: "+(c.office_address||""),"Email: "+(c.email||""),"PEC: "+(c.pec||""),"Professionista delegato: "+$("professional").value,"Luogo: "+$("place").value,"Data intervento: "+$("date").value,"Descrizione intervento:"];
    lines.forEach(line=>{const wrapped=pdf.splitTextToSize(line,width);if(y+wrapped.length*5>270){pdf.addPage();y=20;}pdf.text(wrapped,left,y);y+=wrapped.length*5+2;});
    pdf.splitTextToSize($("description").value,width).forEach(line=>{if(y>275){pdf.addPage();y=20;}pdf.text(line,left,y);y+=5;});
    y+=12;if(y>275){pdf.addPage();y=20;}pdf.setFont("helvetica","bold");pdf.setFontSize(8);pdf.setTextColor(160,75,35);
    pdf.text(pdf.splitTextToSize("ATTENZIONE: il documento non riproduce ancora il modello ufficiale e non deve essere firmato o utilizzato come delega valida.",width),left,y);
    pdf.save("bozza_delega_"+$("tipo").value.toLowerCase()+"_"+$("date").value+".pdf");
  }
  $("delegaForm").addEventListener("submit",e=>{e.preventDefault();const c=clients.find(x=>x.id===$("client").value);if(!c){setStatus("Seleziona un committente.",true);return;}generatePdf(c);setStatus("PDF generato sul dispositivo.");});
  renderClients();
})();