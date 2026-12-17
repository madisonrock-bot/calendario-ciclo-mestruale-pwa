let meseVisualizzato = new Date().getMonth();
let annoVisualizzato = new Date().getFullYear();

function mostraAvvisoIniziale(){
    const avvisoDiv = document.createElement("div");
    avvisoDiv.id = "avvisoPopup";
    avvisoDiv.innerHTML = `
        <div class="popup-box">
            <h3>⚠️ Importante</h3>
            <p>Tutti i calcoli del calendario sono solamente stime indicative! Non possono essere utilizzati come metodo anticoncezionale. Per qualsiasi problema di salute o necessità di contraccezione rivolgersi al proprio ginecologo.</p>
            <button onclick="chiudiAvviso()">Ho capito!</button>
        </div>
    `;
    document.body.appendChild(avvisoDiv);
}

function chiudiAvviso(){
    document.getElementById("avvisoPopup").remove();
}

function salvaImpostazioni(){
    const durata = parseInt(document.getElementById("durataMestruazioni").value);
    const ciclo = parseInt(document.getElementById("lunghezzaCiclo").value);
    localStorage.setItem("impostazioni", JSON.stringify({durataMestruazioni: durata, lunghezzaCiclo: ciclo}));
    mostraApp();
}

function mostraApp(){
    document.getElementById("setupSection").style.display = "none";
    document.getElementById("mainApp").style.display = "block";
    renderLista();
}

function caricaImpostazioni(){
    const dati = JSON.parse(localStorage.getItem("impostazioni"));
    if(dati){
        document.getElementById("durataMestruazioni").value = dati.durataMestruazioni;
        document.getElementById("lunghezzaCiclo").value = dati.lunghezzaCiclo;
        mostraApp();
    }
}

function aggiornaDataFine(){
    const dataInizioVal = document.getElementById("dataInizio").value;
    const impostazioni = JSON.parse(localStorage.getItem("impostazioni"));
    if(dataInizioVal && impostazioni){
        const dataInizio = new Date(dataInizioVal);
        dataInizio.setDate(dataInizio.getDate() + (impostazioni.durataMestruazioni - 1));
        document.getElementById("dataFine").value = dataInizio.toISOString().split('T')[0];
    }
}

function aggiungiCiclo(){
    const inizio = document.getElementById("dataInizio").value;
    const fine = document.getElementById("dataFine").value;
    const intensita = parseInt(document.getElementById("intensitaCiclo").value);
    if(!inizio || !fine){
        alert("Inserisci entrambe le date!");
        return;
    }
    const cicli = JSON.parse(localStorage.getItem("cicli")) || [];
    cicli.push({dataInizio:inizio, dataFine:fine, intensita:intensita});
    cicli.sort((a,b)=> new Date(a.dataInizio) - new Date(b.dataInizio));
    localStorage.setItem("cicli", JSON.stringify(cicli));
    renderLista();
}

function renderLista(){
    const cicli = JSON.parse(localStorage.getItem("cicli")) || [];
    const imp = JSON.parse(localStorage.getItem("impostazioni"));
    let html = "";
    cicli.forEach((c,idx)=>{
        const dataInizioCiclo = new Date(c.dataInizio);
        const ovulazione = new Date(dataInizioCiclo.getTime() + (imp.lunghezzaCiclo -14)*24*60*60*1000);
        const fertileInizio = new Date(ovulazione.getTime() - 5 * 24*60*60*1000);
        const fertileFine = new Date(ovulazione.getTime() + 1 * 24*60*60*1000);
        const prossimoInizio = new Date(dataInizioCiclo.getTime() + imp.lunghezzaCiclo *24*60*60*1000);
        const gocce = "🩸".repeat(c.intensita);
        html += `
            <div style="border:1px solid #ddd; padding:10px; border-radius:8px; margin:8px 0;">
                <strong>Ciclo ${idx+1}</strong><br>
                ${gocce}<br>
                🩸 Mestruazioni: ${c.dataInizio} / ${c.dataFine}<br>
                🥚 Ovulazione stimata: ${ovulazione.toISOString().split('T')[0]}<br>
                🌱 Periodo fertile: ${fertileInizio.toISOString().split('T')[0]} / ${fertileFine.toISOString().split('T')[0]}<br>
                📅 Prossimo ciclo: ${prossimoInizio.toISOString().split('T')[0]}<br>
                <button onclick="cancellaCiclo(${idx})" style="margin-top:6px;">Elimina</button>
            </div>
        `;
    })
    document.getElementById("listaCicli").innerHTML = html;
    disegnaCalendario();
}

function mesePrecedente(){
    meseVisualizzato--;
    if(meseVisualizzato < 0){
        meseVisualizzato = 11;
        annoVisualizzato--;
    }
    disegnaCalendario();
}

function meseSuccessivo(){
    meseVisualizzato++;
    if(meseVisualizzato > 11){
        meseVisualizzato = 0;
        annoVisualizzato++;
    }
    disegnaCalendario();
}

function disegnaCalendario(){
    const primoGiornoMese = new Date(annoVisualizzato, meseVisualizzato, 1);
    const ultimoGiornoMese = new Date(annoVisualizzato, meseVisualizzato +1, 0);
    const cicli = JSON.parse(localStorage.getItem("cicli")) || [];
    const imp = JSON.parse(localStorage.getItem("impostazioni"));

    let calendarioHtml = `
    <div style="display:flex; justify-content:space-between; align-items:center; margin:15px 0;">
        <button onclick="mesePrecedente()">◀ Mese precedente</button>
        <strong>${primoGiornoMese.toLocaleDateString('it-IT',{month:'long', year:'numeric'}).replace(/^\w/, c => c.toUpperCase())}</strong>
        <button onclick="meseSuccessivo()">Mese successivo ▶</button>
    </div>
    <div style="display:grid; grid-template-columns: repeat(7, 1fr); gap:4px;">
    <div style="text-align:center; font-weight:bold;">Lun</div>
    <div style="text-align:center; font-weight:bold;">Mar</div>
    <div style="text-align:center; font-weight:bold;">Mer</div>
    <div style="text-align:center; font-weight:bold;">Gio</div>
    <div style="text-align:center; font-weight:bold;">Ven</div>
    <div style="text-align:center; font-weight:bold;">Sab</div>
    <div style="text-align:center; font-weight:bold;">Dom</div>`;

    let giornoSettimana = primoGiornoMese.getDay();
    if(giornoSettimana === 0) giornoSettimana =7;
    for(let s=1; s < giornoSettimana; s++){
        calendarioHtml += `<div></div>`;
    }

    for(let g=1; g <= ultimoGiornoMese.getDate(); g++){
        const dataGiorno = new Date(annoVisualizzato, meseVisualizzato, g);
        
        const anno = dataGiorno.getFullYear();
        const mese = String(dataGiorno.getMonth() + 1).padStart(2, '0');
        const giorno = String(dataGiorno.getDate()).padStart(2, '0');
        const dataStringa = `${anno}-${mese}-${giorno}`;

        const oggi = new Date();
        const annoOggi = oggi.getFullYear();
        const meseOggi = String(oggi.getMonth() + 1).padStart(2, '0');
        const giornoOggi = String(oggi.getDate()).padStart(2, '0');
        const oggiStringa = `${annoOggi}-${meseOggi}-${giornoOggi}`;
        const eOggi = dataStringa === oggiStringa;
        let bordoOggi = eOggi ? "border:2px solid #e91e63; box-shadow: 0 0 4px rgba(233,30,99,0.4);" : "";
        
        let coloreSfondo = "#ffffff";
        
        cicli.forEach(c=>{
            const dataInizioCiclo = new Date(c.dataInizio);
            const ovulazione = new Date(dataInizioCiclo.getTime() + (imp.lunghezzaCiclo -14)*24*60*60*1000);
            const fertileInizio = new Date(ovulazione.getTime() - 5 * 24*60*60*1000);
            const fertileFine = new Date(ovulazione.getTime() + 1 * 24*60*60*1000);

            const giornoInizio = new Date(c.dataInizio + 'T00:00:00');
            const giornoFine = new Date(c.dataFine + 'T23:59:59');

            if(dataGiorno >= giornoInizio && dataGiorno <= giornoFine){
                coloreSfondo="#ffb6c1";
            }
            
            if(dataGiorno >= fertileInizio && dataGiorno <= fertileFine){
                coloreSfondo="#fff8b0";
            }
            
            const ovAnno = ovulazione.getFullYear();
            const ovMese = String(ovulazione.getMonth() + 1).padStart(2, '0');
            const ovGiorno = String(ovulazione.getDate()).padStart(2, '0');
            const ovStringa = `${ovAnno}-${ovMese}-${ovGiorno}`;
            
            if(dataStringa === ovStringa){
                coloreSfondo="#ffb366";
            }
        })
        calendarioHtml += `<div style="background:${coloreSfondo}; border:1px solid #ddd; padding:8px; text-align:center; border-radius:4px; ${bordoOggi}">${g}</div>`;
    }
    calendarioHtml += `</div>
    <div style="margin-top:15px;">
        <p>🔴 Mestruazioni | 🟡 Periodo fertile | 🟠 Giorno ovulazione (TUTTE STIME INDICATIVE!)</p>
    </div>`;
    document.getElementById("contenitoreCalendario").innerHTML = calendarioHtml;
}

function cancellaCiclo(index){
    const cicli = JSON.parse(localStorage.getItem("cicli"));
    cicli.splice(index,1);
    localStorage.setItem("cicli", JSON.stringify(cicli));
    renderLista();
}

function esportaCSV(){
    const cicli = JSON.parse(localStorage.getItem("cicli")) || [];
    let csvContent = "data:text/csv;charset=utf-8,Data Inizio Mestruazioni,Data Fine Mestruazioni,Intensità\n";
    cicli.forEach(riga=>{
        const gocce = "🩸".repeat(riga.intensita || 1);
        csvContent += `${riga.dataInizio},${riga.dataFine},${gocce}\n`;
    })
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.href = encodedUri;
    link.download = "cicli_mestruali.csv";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

function esportaBackupCompleto(){
    const backup = {
        impostazioni: JSON.parse(localStorage.getItem("impostazioni")),
        cicli: JSON.parse(localStorage.getItem("cicli"))
    };
    const blob = new Blob([JSON.stringify(backup, null, 2)], {type : 'application/json'});
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "backup_calendario_ciclo.json";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
}

function importaBackupCompleto(fileInput){
    const file = fileInput.files[0];
    if(!file) return;
    const reader = new FileReader();
    reader.onload = function(e){
        try{
            const datiBackup = JSON.parse(e.target.result);
            if(confirm("ATTENZIONE: verranno sovrascritti tutti i dati attuali! Vuoi continuare?")){
                localStorage.setItem("impostazioni", JSON.stringify(datiBackup.impostazioni));
                localStorage.setItem("cicli", JSON.stringify(datiBackup.cicli));
                caricaImpostazioni();
                alert("✅ Backup ripristinato correttamente!");
                renderLista();
            }
        }catch(err){
            alert("❌ File di backup non valido!");
        }
    }
    reader.readAsText(file);
    fileInput.value = "";
}

// ==================== NOTIFICHE ====================
function richiediPermessoNotifiche(){
    if ('Notification' in window && Notification.permission !== 'granted') {
        Notification.requestPermission().then(permesso => {
            if(permesso === 'granted') {
                alert("🔔 Notifiche attivate! Riceverai promemoria sul tuo ciclo.");
                salvaPromemoriaGiornaliero();
            }
        });
    } else if (Notification.permission === 'granted') {
        alert("✅ Le notifiche sono già attive!");
    }
}

function mostraNotifica(titolo, messaggio){
    if ('Notification' in window && Notification.permission === 'granted') {
        new Notification(titolo, {
            body: messaggio,
            icon: "icon.png",
            badge: "icon.png",
            tag: "ciclo-mestruale"
        });
    }
}

function calcolaProssimoPromemoria(){
    const cicli = JSON.parse(localStorage.getItem("cicli")) || [];
    const imp = JSON.parse(localStorage.getItem("impostazioni"));
    if(!imp || cicli.length === 0) return null;
    
    const ultimo = cicli[cicli.length - 1];
    const ultimoInizio = new Date(ultimo.dataInizio);
    
    const prossimoInizio = new Date(ultimoInizio.getTime() + imp.lunghezzaCiclo * 24*60*60*1000);
    const ovulazione = new Date(ultimoInizio.getTime() + (imp.lunghezzaCiclo -14)*24*60*60*1000);
    const fertileInizio = new Date(ovulazione.getTime() - 5 * 24*60*60*1000);
    
    const oggi = new Date();
    const oggiSemplice = new Date(oggi.getFullYear(), oggi.getMonth(), oggi.getDate());
    
    if(oggiSemplice.getTime() === fertileInizio.getTime()){
        return {titolo: "🌱 Inizio periodo fertile", messaggio: "Il tuo periodo fertile è iniziato!"};
    } else if(oggiSemplice.getTime() === ovulazione.getTime()){
        return {titolo: "🥚 Giorno di ovulazione", messaggio: "Oggi è il giorno stimato dell'ovulazione!"};
    } else if(oggiSemplice.getTime() === prossimoInizio.getTime()){
        return {titolo: "🩸 Inizio nuovo ciclo", messaggio: "È previsto l'inizio delle mestruazioni oggi!"};
    }
    return null;
}

function inviaNotificaGiornaliera(){
    const oggi = new Date().toDateString();
    const ultimoInvio = localStorage.getItem("ultimaNotifica");
    
    if(ultimoInvio === oggi) return;
    
    const promemoria = calcolaProssimoPromemoria();
    if(promemoria){
        mostraNotifica(promemoria.titolo, promemoria.messaggio);
        localStorage.setItem("ultimaNotifica", oggi);
    }
}

function salvaPromemoriaGiornaliero(){
    if ('Notification' in window && Notification.permission === 'granted') {
        inviaNotificaGiornaliera();
        setInterval(inviaNotificaGiornaliera, 60 * 60 * 1000);
    }
}

if ('Notification' in window && Notification.permission === 'granted') {
    salvaPromemoriaGiornaliero();
}

mostraAvvisoIniziale();
caricaImpostazioni();
