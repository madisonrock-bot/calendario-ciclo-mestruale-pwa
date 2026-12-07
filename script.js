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
    if(!inizio || !fine){
        alert("Inserisci entrambe le date!");
        return;
    }
    const cicli = JSON.parse(localStorage.getItem("cicli")) || [];
    cicli.push({dataInizio:inizio, dataFine:fine});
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
        html += `
            <div style="border:1px solid #ddd; padding:12px; border-radius:8px; margin:10px 0;">
                <p><strong>Ciclo ${idx+1}</strong></p>
                <p>Mestruazioni: dal ${c.dataInizio} al ${c.dataFine}</p>
                <p>Periodo fertile stimato: dal ${fertileInizio.toISOString().split('T')[0]} al ${fertileFine.toISOString().split('T')[0]}</p>
                <p>Ovulazione stimata: ${ovulazione.toISOString().split('T')[0]}</p>
                <p>Prossimo inizio ciclo stimato: ${prossimoInizio.toISOString().split('T')[0]}</p>
                <button onclick="cancellaCiclo(${idx})">Elimina</button>
            </div>
        `;
    })
    document.getElementById("listaCicli").innerHTML = html;
}

function cancellaCiclo(index){
    const cicli = JSON.parse(localStorage.getItem("cicli"));
    cicli.splice(index,1);
    localStorage.setItem("cicli", JSON.stringify(cicli));
    renderLista();
}

function esportaCSV(){
    const cicli = JSON.parse(localStorage.getItem("cicli")) || [];
    let csvContent = "data:text/csv;charset=utf-8,Data Inizio Mestruazioni,Data Fine Mestruazioni\n";
    cicli.forEach(riga=>{
        csvContent += `${riga.dataInizio},${riga.dataFine}\n`;
    })
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download","cicli_mestruali.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

// ✅ FUNZIONI NUOVE: ESPORTA BACKUP COMPLETO E IMPORTA BACKUP
function esportaBackupCompleto(){
    const backup = {
        impostazioni: JSON.parse(localStorage.getItem("impostazioni")),
        cicli: JSON.parse(localStorage.getItem("cicli"))
    };
    const blob = new Blob([JSON.stringify(backup, null, 2)], {type : 'application/json'});
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "backup_calendario_ciclo_mestruale.json";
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
                alert("Backup ripristinato correttamente! Ricarica la pagina!");
            }
        }catch(err){
            alert("File di backup non valido!");
        }
    }
    reader.readAsText(file);
}

mostraAvvisoIniziale();
caricaImpostazioni();
