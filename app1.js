const baseSkills={
"Força":["Atletismo","Luta","Armas pesadas","Intimidação física","Resistência","Escalada","Arrombamento","Levantamento","Aperto","Mordida"],
"Furtividade":["Furtar","Esconder-se","Camuflagem","Silêncio","Infiltração","Prestidigitação","Armadilhas","Evasão","Rastreamento","Agilidade"],
"Inteligência":["Investigação","História","Medicina","Ciência","Estratégia","Sobrevivência","Religião","Natureza","Percepção","Decifração"],
"Carisma":["Persuasão","Enganação","Intimidação","Liderança","Atuação","Negociação","Sedução","Etiqueta","Eloquência","Empatia"],
"Manunciar":["Conjuração","Encantamento","Alquimia","Ritualística","Ilusionismo","Pintura","Escultura","Música","Artesanato","Improvisação"]};
const makeSkills=(groups)=>Object.fromEntries(Object.entries(groups).map(([k,v])=>[k,Object.fromEntries(v.map(x=>[x[0],x[1]]))]));
const characters=[];

// New campaign records. Legacy characters remain unclassified until the Master decides.
characters.forEach(c=>{if(!c.recordType)c.recordType="unclassified";});

let current=null,creatures=JSON.parse(localStorage.getItem("gm_creatures")||"[]");
let objects=JSON.parse(localStorage.getItem("gm_objects")||"[]");
let rituals=JSON.parse(localStorage.getItem("gm_rituals")||"[]");
let diary=JSON.parse(localStorage.getItem("gm_diary")||"[]");
let quests=JSON.parse(localStorage.getItem("gm_quests")||"[]");
let places=JSON.parse(localStorage.getItem("gm_places")||"[]");
const $=id=>document.getElementById(id);
function persist(){
  try {
    localStorage.setItem("gm_chars",JSON.stringify(characters));
    localStorage.setItem("gm_creatures",JSON.stringify(creatures));
    localStorage.setItem("gm_objects",JSON.stringify(objects));
    localStorage.setItem("gm_rituals",JSON.stringify(rituals));
    localStorage.setItem("gm_diary",JSON.stringify(diary));
    localStorage.setItem("gm_quests",JSON.stringify(quests));
    localStorage.setItem("gm_places",JSON.stringify(places));
    localStorage.setItem("gm_session_notes",$("sessionNotes")?.value ?? localStorage.getItem("gm_session_notes") ?? "");
    const status=$("saveStatus");
    if(status) status.textContent="✓ Salvamento automático concluído.";
    return true;
  } catch(err) {
    const status=$("saveStatus");
    if(status) status.textContent="Não foi possível salvar. Exporte um backup e reduza o tamanho das imagens.";
    return false;
  }
}
function collectCurrent(){
  if(!current) return;
  ["name","age","race","class","job","hp","mental","appearance","story","notes","mark","rupture","ruptureConsequences","relationships","secrets"].forEach(k=>current[k]=$(k).value);
  current.recordType=$("recordType")?.value||current.recordType||"unclassified";
  current.attributes={};
  document.querySelectorAll("[data-attr]").forEach(i=>current.attributes[i.dataset.attr]=i.value);
  current.skills={};
  document.querySelectorAll("[data-skill]").forEach(i=>{
    let g=i.dataset.skillGroup;
    current.skills[g]??={};
    current.skills[g][i.dataset.skill]=i.value;
  });
}
function exportBackup(){
  collectCurrent();
  persist();
  const data={app:"Grimório do Mestre",version:6.2,exportedAt:new Date().toISOString(),characters,creatures,objects,rituals,diary,quests,places,sessionNotes:$("sessionNotes").value,
messages:gm.messages,notifications:gm.notifications,encounters:gm.encounters,calendar:gm.calendar,documents:gm.documents,maps:gm.maps,tokens:gm.tokens,playerJournals:gm.playerJournals};
  const blob=new Blob([JSON.stringify(data,null,2)],{type:"application/json"});
  const url=URL.createObjectURL(blob);
  const a=document.createElement("a");a.href=url;a.download="backup-grimorio-do-mestre.json";a.click();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
}
function importBackup(file){
  const reader=new FileReader();
  reader.onload=()=>{
    try{
      const data=JSON.parse(reader.result);
      if(!Array.isArray(data.characters)||!Array.isArray(data.creatures)) throw new Error("Arquivo inválido");
      if(!confirm("Importar este backup substituirá os dados atuais do Grimório. Continuar?")) return;
      characters.splice(0,characters.length,...data.characters);
      creatures.splice(0,creatures.length,...data.creatures); objects.splice(0,objects.length,...(data.objects||[])); rituals.splice(0,rituals.length,...(data.rituals||[]));
      diary.splice(0,diary.length,...(data.diary||[])); quests.splice(0,quests.length,...(data.quests||[])); places.splice(0,places.length,...(data.places||[]));
      $("sessionNotes").value=data.sessionNotes||"";
      current=null;
      localStorage.setItem("gm_chars",JSON.stringify(characters));
      localStorage.setItem("gm_creatures",JSON.stringify(creatures)); localStorage.setItem("gm_objects",JSON.stringify(objects)); localStorage.setItem("gm_rituals",JSON.stringify(rituals));
      localStorage.setItem("gm_session_notes",$("sessionNotes").value);
      localStorage.setItem("gm_diary",JSON.stringify(diary)); localStorage.setItem("gm_quests",JSON.stringify(quests)); localStorage.setItem("gm_places",JSON.stringify(places));
      renderCards();renderCreatures();showPage("personagens");
      $("saveStatus").textContent="✓ Backup restaurado com sucesso.";
    }catch(e){alert("Não consegui ler esse backup. Escolha um arquivo JSON exportado pelo Grimório.");}
  };
  reader.readAsText(file);
}
function renderCards(){let q=$("search").value.toLowerCase();$("cards").innerHTML="";characters.filter(c=>(c.name+" "+c.job+" "+c.class).toLowerCase().includes(q)).forEach(c=>{let d=document.createElement("div");d.className="card";d.innerHTML=`${c.photo?`<img class="avatar" src="${c.photo}" alt="">`:``}<h3>${esc(c.name)}</h3><div class="muted">${esc(c.age)} anos · ${esc(c.job||"")}</div><span class="tag">${esc(c.class||"Sem classe")}</span><span class="tag">HP ${esc(c.hp||"—")}</span>`;d.onclick=()=>openSheet(c.id);$("cards").appendChild(d)});}
function esc(s){return String(s??"").replace(/[&<>"']/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[m]));}
function openSheet(id){current=characters.find(c=>c.id===id);$("personagens").classList.add("hidden");$("ficha").classList.remove("hidden");$("sheetTitle").textContent=current.name;
if($("recordType"))$("recordType").value=current.recordType||"unclassified";
updatePhotoPreview();$("photoInput").value="";
["name","age","race","class","job","hp","mental","appearance","story","notes","mark","rupture","ruptureConsequences","relationships","secrets"].forEach(k=>$(k).value=current[k]||"");
$("attributes").innerHTML="";Object.keys(baseSkills).forEach(a=>{let f=document.createElement("div");f.className="field";f.innerHTML=`<label>${a}</label><input data-attr="${a}" value="${esc(current.attributes?.[a]||"")}">`;$("attributes").appendChild(f)});
$("skills").innerHTML="";Object.entries(baseSkills).forEach(([group,names])=>{let h=document.createElement("h3");h.textContent=group;$("skills").appendChild(h);let grid=document.createElement("div");grid.className="skillgrid";names.forEach(n=>{let f=document.createElement("div");f.className="skill";f.innerHTML=`<label>${esc(n)}</label><input data-skill-group="${esc(group)}" data-skill="${esc(n)}" value="${esc(current.skills?.[group]?.[n]||"")}" placeholder="Ex.: D12">`;grid.appendChild(f)});$("skills").appendChild(grid)}); renderRollOptions(); renderKnownRituals(); renderInventory();}
function updatePhotoPreview(){const has=!!(current&&current.photo);$("photoPreview").src=has?current.photo:"";$("photoPreview").style.display=has?"block":"none";$("photoPlaceholder").style.display=has?"none":"grid";}
function saveSheet(){if(!current)return;["name","age","race","class","job","hp","mental","appearance","story","notes","mark","rupture","ruptureConsequences","relationships","secrets"].forEach(k=>current[k]=$(k).value);current.recordType=$("recordType")?.value||current.recordType||"unclassified";current.attributes={};document.querySelectorAll("[data-attr]").forEach(i=>current.attributes[i.dataset.attr]=i.value);current.skills={};document.querySelectorAll("[data-skill]").forEach(i=>{let g=i.dataset.skillGroup;current.skills[g]??={};current.skills[g][i.dataset.skill]=i.value});persist();renderCards();$("sheetTitle").textContent=current.name;gmUpdateVitalsBanner?.();alert("Ficha salva neste tablet!");}
function showPage(p){["painel","personagens","ficha","regras","objetos","rituais","bestario","notas","diario","missoes","locais"].forEach(x=>$(x).classList.toggle("hidden",x!==p));document.querySelectorAll("nav button").forEach(b=>b.classList.toggle("active",b.dataset.page===p));if(p==="painel")renderDashboard();}
document.querySelectorAll("nav button").forEach(b=>b.onclick=()=>showPage(b.dataset.page));
$("search").oninput=renderCards;$("back").onclick=()=>{saveQuiet();showPage("personagens")};$("save").onclick=saveSheet;
$("exportData").onclick=exportBackup;
$("importData").onclick=()=>$("importFile").click();
$("importFile").onchange=e=>{if(e.target.files&&e.target.files[0])importBackup(e.target.files[0]);e.target.value="";};
document.addEventListener("input",e=>{
  if(e.target.closest("#ficha") && current){collectCurrent();persist();}
  if(e.target.id==="sessionNotes"){localStorage.setItem("gm_session_notes",e.target.value);persist();}
  if(e.target.matches("[data-ci]")){
    creatures[+e.target.dataset.ci][e.target.dataset.k]=e.target.value;
    try{localStorage.setItem("gm_creatures",JSON.stringify(creatures));}catch(err){$("saveStatus").textContent="Armazenamento cheio. Exporte um backup.";}
  }
});
$("photoInput").onchange=async e=>{if(!current||!e.target.files||!e.target.files[0])return;const file=e.target.files[0];if(!file.type.startsWith("image/")){alert("Escolha um arquivo de imagem.");return;}try{const data=await new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=reject;reader.readAsDataURL(file)});const img=new Image();img.onload=()=>{const max=640,scale=Math.min(1,max/Math.max(img.width,img.height));const canvas=document.createElement("canvas");canvas.width=Math.max(1,Math.round(img.width*scale));canvas.height=Math.max(1,Math.round(img.height*scale));canvas.getContext("2d").drawImage(img,0,0,canvas.width,canvas.height);current.photo=canvas.toDataURL("image/jpeg",.78);updatePhotoPreview();persist();};img.onerror=()=>alert("Não foi possível abrir essa imagem.");img.src=data;}catch(err){alert("Não foi possível carregar a imagem.");}};
$("removePhoto").onclick=()=>{if(!current)return;current.photo="";$("photoInput").value="";updatePhotoPreview();persist();};
function saveQuiet(){if(current){["name","age","race","class","job","hp","mental","appearance","story","notes","mark","rupture","ruptureConsequences","relationships","secrets"].forEach(k=>current[k]=$(k).value);current.recordType=$("recordType")?.value||current.recordType||"unclassified";current.attributes={};document.querySelectorAll("[data-attr]").forEach(i=>current.attributes[i.dataset.attr]=i.value);current.skills={};document.querySelectorAll("[data-skill]").forEach(i=>{let g=i.dataset.skillGroup;current.skills[g]??={};current.skills[g][i.dataset.skill]=i.value});persist();renderCards();gmUpdateVitalsBanner?.()}}
$("delete").onclick=()=>{if(current&&confirm("Excluir esta ficha?")){characters.splice(characters.indexOf(current),1);persist();current=null;renderCards();showPage("personagens")}};
$("newNpc").onclick=()=>{let name=prompt("Nome do novo NPC:");if(!name)return;let c={id:"npc"+Date.now(),name,recordType:"npc",age:"",race:"Humana",class:"",job:"",hp:"",mental:"",appearance:"",story:"",attributes:{},skills:{}};characters.push(c);persist();renderCards();openSheet(c.id)};
$("addCreature").onclick=()=>{let n=prompt("Nome da criatura:");if(!n)return;creatures.push({name:n,hp:"",mental:"",notes:""});localStorage.setItem("gm_creatures",JSON.stringify(creatures));renderCreatures()};
function renderCreatures(){$("creatures").innerHTML=creatures.map((c,i)=>`<div class="panel"><b>${esc(c.name)}</b><div class="row"><input placeholder="HP" value="${esc(c.hp)}" data-ci="${i}" data-k="hp"><input placeholder="Mental" value="${esc(c.mental)}" data-ci="${i}" data-k="mental"><input placeholder="Ataques / observações" value="${esc(c.notes)}" data-ci="${i}" data-k="notes"></div><button class="danger" onclick="removeCreature(${i})">Remover</button></div>`).join("");document.querySelectorAll("[data-ci]").forEach(i=>i.onchange=()=>{creatures[+i.dataset.ci][i.dataset.k]=i.value;localStorage.setItem("gm_creatures",JSON.stringify(creatures))})}
window.removeCreature=i=>{creatures.splice(i,1);localStorage.setItem("gm_creatures",JSON.stringify(creatures));renderCreatures()};
$("saveNotes").onclick=()=>{localStorage.setItem("gm_session_notes",$("sessionNotes").value);alert("Anotações salvas!")};
$("sessionNotes").value=localStorage.getItem("gm_session_notes")||"";
let saved=localStorage.getItem("gm_chars");
if(saved){
  try{
    let parsed=JSON.parse(saved);
    if(Array.isArray(parsed)&&parsed.length){
      const defaults=characters.slice();
      const merged=parsed.map(oldChar=>{
        const base=defaults.find(c=>c.id===oldChar.id);
        if(!base) return oldChar;
        const mergedChar={...base,...oldChar};
        const oldSkills=oldChar.skills||{};
        const hasAnySkill=Object.values(oldSkills).some(group=>group && Object.values(group).some(v=>String(v||"").trim()!==""));
        if(!hasAnySkill) mergedChar.skills=base.skills||{};
        else {
          mergedChar.skills={...(base.skills||{}),...oldSkills};
          for(const [group, names] of Object.entries(base.skills||{})){
            mergedChar.skills[group]={...(names||{}),...(oldSkills[group]||{})};
            for(const [skill,value] of Object.entries(names||{})){
              if(!String(mergedChar.skills[group][skill]||"").trim()) mergedChar.skills[group][skill]=value;
            }
          }
        }
        if(!oldChar.attributes || !Object.keys(oldChar.attributes).length) mergedChar.attributes=base.attributes||{};
        return mergedChar;
      });
      characters.splice(0,characters.length,...merged);
      const eira=characters.find(c=>c.id==="eira");
      if(eira){eira.class="Artista";eira.job="Cuida das flores / jardineira";eira.hp="22/22";eira.mental="92/92";eira.attributes={...(eira.attributes||{}),Força:"D4",Furtividade:"D6",Inteligência:"D8",Carisma:"D12",Manunciar:"D20"};}
      localStorage.setItem("gm_chars",JSON.stringify(characters));
    }
  }catch(e){}
}

function parseResource(value){const m=String(value||"").match(/^\s*(-?\d+)\s*\/\s*(\d+)\s*$/);return m?{now:Number(m[1]),max:Number(m[2])}:null;}
function changeResource(key,amount,sign){
  if(!current||!Number.isFinite(amount)||amount<0)return;
  const parsed=parseResource($(key).value);
  if(!parsed){alert("Preencha no formato atual/máximo, por exemplo 22/30.");return;}
  parsed.now=Math.max(0,Math.min(parsed.max,parsed.now+sign*amount));
  $(key).value=parsed.now+"/"+parsed.max;current[key]=$(key).value;persist();renderCards();
}
$("hpDamage").onclick=()=>changeResource("hp",Number($("hpChange").value),-1);
$("hpHeal").onclick=()=>changeResource("hp",Number($("hpChange").value),1);
$("mentalSpend").onclick=()=>changeResource("mental",Number($("mentalChange").value),-1);
$("mentalRecover").onclick=()=>changeResource("mental",Number($("mentalChange").value),1);
$("goRituals").onclick=()=>{saveQuiet();showPage("rituais");renderRituals();};
function renderInventory(){
 const box=$("inventoryList"); if(!box||!current)return;
 const items=current.inventory||[];
 box.innerHTML=items.length?items.map((it,i)=>`<div class="item-row"><div><b>${esc(it.name)}</b> <span class="tag">x${esc(it.qty||1)}</span><div class="muted">${esc(it.note||"")}</div></div><button class="danger" onclick="removeInventory(${i})">Remover</button></div>`).join(""):'<p class="muted">Inventário vazio.</p>';
}
$("addInventory").onclick=()=>{
 if(!current)return;
 const name=$("inventoryName").value.trim(); if(!name){alert("Informe o nome do item.");return;}
 current.inventory??=[]; current.inventory.push({name,qty:Math.max(1,Number($("inventoryQty").value)||1),note:$("inventoryNote").value});
 $("inventoryName").value="";$("inventoryQty").value="1";$("inventoryNote").value="";
 persist();renderInventory();
};
window.removeInventory=i=>{if(!current)return;current.inventory.splice(i,1);persist();renderInventory();};
function renderRollOptions(){
 const sel=$("rollSkill");if(!sel)return;sel.innerHTML="";
 Object.entries(baseSkills).forEach(([group,names])=>names.forEach(name=>{const o=document.createElement("option");o.value=group+"|"+name;o.textContent=group+" — "+name;sel.appendChild(o)}));
 updateRollInfo();
}
function updateRollInfo(){
 if(!current)return;const [group,skill]=($("rollSkill").value||"").split("|");
 const attr=current.attributes?.[group]||"",skillDie=current.skills?.[group]?.[skill]||"";
 $("rollDiceInfo").textContent=skill+" · Atributo: "+(attr||"não definido")+" + Perícia: "+(skillDie||"não definida")+".";
}
$("rollSkill").onchange=updateRollInfo;
function dieSides(v){const m=String(v||"").toUpperCase().match(/^D(4|6|8|12|20)$/);return m?Number(m[1]):0;}
function rollOne(sides){return Math.floor(Math.random()*sides)+1;}
$("rollNow").onclick=()=>{
 if(!current)return;const [group,skill]=($("rollSkill").value||"").split("|");
