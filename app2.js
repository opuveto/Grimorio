 const a=dieSides(current.attributes?.[group]),b=dieSides(current.skills?.[group]?.[skill]);
 if(!a||!b){$("rollResult").textContent="Defina o dado-base do atributo e o dado da perícia na ficha antes de rolar.";return;}
 const x=rollOne(a),y=rollOne(b),sum=x+y,dt=Number($("rollDT").value),rolledCharacter={id:current.id,name:current.name};
 const dieA=$("dieA"),dieB=$("dieB");
 $("dieALabel").textContent="Atributo · D"+a;
 $("dieBLabel").textContent="Perícia · D"+b;
 [dieA,dieB].forEach(d=>{d.classList.remove("rolling");void d.offsetWidth;d.classList.add("rolling");d.textContent="✦";});
 $("rollResult").textContent="Os dados estão rolando...";
 setTimeout(()=>{
   dieA.textContent=x;dieB.textContent=y;
   let result="Resultado: "+x+" (D"+a+") + "+y+" (D"+b+") = "+sum+".";
   if(dt>0)result+=" "+(sum>=dt?"Sucesso":"Falha")+" contra DT "+dt+".";
   let crit="";
   if(x===1&&y===1)crit=" Falha crítica!";
   else if(a!==4&&b!==4){
     const maxX=x===a,maxY=y===b;
     const threshold={20:15,12:9,8:6,6:4};
     if(maxX&&b!==4&&y>=threshold[b])crit=" Acerto crítico!";
     else if(maxY&&a!==4&&x>=threshold[a])crit=" Acerto crítico!";
   }
   $("rollResult").textContent=result+crit;
   gm.rolls.unshift({id:gmId('roll'),createdAt:new Date().toISOString(),characterId:rolledCharacter.id,characterName:rolledCharacter.name,attribute:group,skill,dieA:a,dieB:b,rollA:x,rollB:y,total:sum,dt:dt>0?dt:null,outcome:dt>0?(sum>=dt?'Sucesso':'Falha'):'',critical:crit.trim()});gm.rolls=gm.rolls.slice(0,500);gmSave();gmRenderRollHistory();
 },850);
};
function renderKnownRituals(){
 const box=$("knownRituals");if(!box||!current)return;
 const known=current.rituals||[];
 box.innerHTML=known.length?known.map(id=>{const r=rituals.find(x=>x.id===id);return r?'<div class="tag">'+esc(r.name)+'</div>':''}).join(""):"Nenhum ritual adicionado.";
}
function renderRituals(){
 const box=$("ritualList");if(!box)return;
 box.innerHTML=rituals.map(r=>`<div class="panel"><b>${esc(r.name)}</b><div class="muted">Custo de Mental: ${esc(r.cost||"não definido")}</div><p>${esc(r.description||"")}</p><div class="actions"><button class="primary" onclick="assignRitual('${r.id}')">Adicionar à ficha atual</button><button class="danger" onclick="deleteRitual('${r.id}')">Excluir</button></div></div>`).join("")||'<p class="muted">Nenhum ritual cadastrado ainda.</p>';
}
window.assignRitual=id=>{if(!current){alert("Abra uma ficha e use o botão Adicionar ritual.");return;}current.rituals??=[];if(!current.rituals.includes(id))current.rituals.push(id);persist();renderKnownRituals();alert("Ritual adicionado à ficha de "+current.name+".");};
window.deleteRitual=id=>{if(!confirm("Excluir este ritual do catálogo?"))return;rituals=rituals.filter(r=>r.id!==id);characters.forEach(c=>c.rituals=(c.rituals||[]).filter(x=>x!==id));persist();renderRituals();renderKnownRituals();};
$("addRitual").onclick=()=>{const name=$("ritualName").value.trim();if(!name){alert("Dê um nome ao ritual.");return;}rituals.push({id:"ritual"+Date.now(),name,cost:$("ritualCost").value,description:$("ritualDescription").value});$("ritualName").value="";$("ritualCost").value="";$("ritualDescription").value="";persist();renderRituals();};
function renderObjects(){const box=$("objectList");if(!box)return;box.innerHTML=objects.map((o,i)=>'<div class="panel"><b>'+esc(o.name)+'</b> <span class="tag">'+esc(o.category)+'</span><p>'+esc(o.effect||"")+'</p><p class="muted">'+esc(o.notes||"")+'</p><button class="danger" onclick="deleteObject('+i+')">Excluir</button></div>').join("")||'<p class="muted">Nenhum objeto cadastrado.</p>';}
$("addObject").onclick=()=>{const name=$("objectName").value.trim();if(!name){alert("Dê um nome ao objeto.");return;}objects.push({name,category:$("objectCategory").value,effect:$("objectEffect").value,notes:$("objectNotes").value});$("objectName").value="";$("objectEffect").value="";$("objectNotes").value="";persist();renderObjects();};
window.deleteObject=i=>{objects.splice(i,1);persist();renderObjects();};
$("ritualList").addEventListener("click",()=>{});


function renderDashboard(){
 $("dashCharacters").textContent=characters.length;
 $("dashCreatures").textContent=creatures.length;
 $("dashQuests").textContent=quests.filter(q=>q.status!=="Concluída").length;
 $("dashLocations").textContent=places.length;
 const recent=diary.slice().reverse().slice(0,4);
 $("dashRecent").innerHTML=recent.length?recent.map(d=>`<div class="entry"><h3>${esc(d.title)}</h3><div class="muted">${esc(d.date||"Sem data")}</div><div>${esc(d.body||"")}</div></div>`).join(""):'Ainda não há registros no diário.';
 const open=quests.filter(q=>q.status!=="Concluída").slice(0,4);
 $("dashQuestList").innerHTML=open.length?open.map(q=>`<div class="item-row"><div><b>${esc(q.name)}</b><div class="muted">${esc(q.owner||"Sem responsável")}</div></div><span class="status-open">${esc(q.status||"Em andamento")}</span></div>`).join(""):'Nenhuma missão em andamento.';
}
function renderDiary(){
 $("diaryList").innerHTML=diary.slice().reverse().map((d,ri)=>{const i=diary.length-1-ri;return `<div class="entry"><h3>${esc(d.title)}</h3><div class="muted">${esc(d.date||"Sem data")}</div><p>${esc(d.body||"")}</p><button class="danger" onclick="deleteDiary(${i})">Excluir registro</button></div>`}).join("")||'<p class="muted">Nenhum registro ainda.</p>';
}
$("addDiary").onclick=()=>{const title=$("diaryTitle").value.trim(),body=$("diaryBody").value.trim();if(!title||!body){alert("Preencha o título e o acontecimento.");return;}diary.push({id:"diary"+Date.now(),title,date:$("diaryDate").value,body,createdAt:new Date().toISOString()});$("diaryTitle").value="";$("diaryDate").value="";$("diaryBody").value="";persist();renderDiary();renderDashboard();};
window.deleteDiary=i=>{if(!confirm("Excluir este registro?"))return;diary.splice(i,1);persist();renderDiary();renderDashboard();};
function renderQuests(){
 $("questList").innerHTML=quests.map((q,i)=>`<div class="panel"><div class="row"><div><b>${esc(q.name)}</b><div class="muted">${esc(q.owner||"Sem responsável")}</div></div><div><span class="${q.status==="Concluída"?"status-done":"status-open"}">${esc(q.status||"Em andamento")}</span></div></div><p>${esc(q.details||"")}</p><p class="muted">Recompensa: ${esc(q.reward||"Não definida")}</p><div class="actions"><button onclick="toggleQuest(${i})">${q.status==="Concluída"?"Reabrir missão":"Marcar como concluída"}</button><button class="danger" onclick="deleteQuest(${i})">Excluir</button></div></div>`).join("")||'<p class="muted">Nenhuma missão cadastrada.</p>';
}
$("addQuest").onclick=()=>{const name=$("questName").value.trim();if(!name){alert("Dê um nome à missão.");return;}quests.push({id:"quest"+Date.now(),name,owner:$("questOwner").value,reward:$("questReward").value,details:$("questDetails").value,status:"Em andamento"});["questName","questOwner","questReward","questDetails"].forEach(id=>$(id).value="");persist();renderQuests();renderDashboard();};
window.toggleQuest=i=>{quests[i].status=quests[i].status==="Concluída"?"Em andamento":"Concluída";persist();renderQuests();renderDashboard();};
window.deleteQuest=i=>{if(!confirm("Excluir esta missão?"))return;quests.splice(i,1);persist();renderQuests();renderDashboard();};
function renderPlaces(){
 $("placeList").innerHTML=places.map((p,i)=>`<div class="panel"><b>${esc(p.name)}</b> <span class="tag">${esc(p.type)}</span><div class="muted">${esc(p.region||"Região não definida")}</div><p>${esc(p.description||"")}</p><button class="danger" onclick="deletePlace(${i})">Remover local</button></div>`).join("")||'<p class="muted">Nenhum local registrado.</p>';
}
$("addPlace").onclick=()=>{const name=$("placeName").value.trim();if(!name){alert("Informe o nome do local.");return;}places.push({id:"place"+Date.now(),name,type:$("placeType").value,region:$("placeRegion").value,description:$("placeDescription").value});["placeName","placeRegion","placeDescription"].forEach(id=>$(id).value="");persist();renderPlaces();renderDashboard();};
window.deletePlace=i=>{if(!confirm("Remover este local do atlas?"))return;places.splice(i,1);persist();renderPlaces();renderDashboard();};

renderCards();renderCreatures();renderObjects();renderRituals();
renderDiary();renderQuests();renderPlaces();renderDashboard();showPage("painel");

// ===== MÓDULOS V6: persistência local explícita, sem simular backend online =====
const gm={messages:[],notifications:[],encounters:[],calendar:[],documents:[],maps:[],tokens:[],playerJournals:[],rolls:[],activeEncounter:0,mapHistory:[],mapDrawing:false,mapLast:null,mapGrid:false};
const gmKeys={messages:'gm6_messages',notifications:'gm6_notifications',encounters:'gm6_encounters',calendar:'gm6_calendar',documents:'gm6_documents',maps:'gm6_maps',tokens:'gm6_tokens',playerJournals:'gm6_player_journals',rolls:'gm6_rolls'};
for(const [k,key] of Object.entries(gmKeys)){try{gm[k]=JSON.parse(localStorage.getItem(key)||'[]')}catch{gm[k]=[]}}
function gmSave(){for(const [k,key] of Object.entries(gmKeys)){try{localStorage.setItem(key,JSON.stringify(gm[k]))}catch(e){console.warn('Falha ao salvar módulo',k,e)}}}
function gmRenderRollHistory(){const box=$('rollHistory');if(!box)return;box.innerHTML=gm.rolls.slice(0,80).map(r=>`<div class="card"><div class="row" style="justify-content:space-between"><b>${gmEsc(r.characterName)} · ${gmEsc(r.skill)}</b><span class="muted">${new Date(r.createdAt).toLocaleString()}</span></div><div>${r.rollA} (D${r.dieA}) + ${r.rollB} (D${r.dieB}) = <b>${r.total}</b>${r.dt?` · DT ${r.dt} · ${gmEsc(r.outcome)}`:''}</div><div class="muted">${gmEsc(r.critical||'')}</div></div>`).join('')||'<p class="muted">Nenhuma rolagem registrada.</p>'}
$('clearRollHistory').onclick=()=>{if(!confirm('Limpar todo o histórico de rolagens deste navegador?'))return;gm.rolls=[];gmSave();gmRenderRollHistory()};

function gmEsc(v){return String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function gmId(prefix){return prefix+'_'+Date.now()+'_'+Math.random().toString(36).slice(2,7)}
function gmNotice(text){gm.notifications.unshift({id:gmId('n'),text,at:new Date().toISOString(),read:false});gmSave()}
function gmRenderMessages(){const el=$('messageList');if(!el)return;el.innerHTML=gm.messages.map(m=>`<div class="entry"><div class="row"><b>${gmEsc(m.sender)} → ${gmEsc(m.recipient)}</b><span class="muted">${new Date(m.at).toLocaleString('pt-BR')}</span></div><p>${gmEsc(m.body)}</p></div>`).join('')||'<p class="empty">Nenhuma mensagem registrada.</p>'}
$('sendMessage').onclick=()=>{const body=$('msgBody').value.trim();if(!body)return alert('Escreva a mensagem.');const m={id:gmId('msg'),sender:$('msgSender').value.trim()||'Mestre',recipient:$('msgRecipient').value,body,at:new Date().toISOString()};gm.messages.unshift(m);gmNotice('Nova mensagem de '+m.sender);$('msgBody').value='';gmSave();gmRenderMessages();};
$('markMessagesRead').onclick=()=>{gm.notifications.forEach(n=>n.read=true);gmSave();alert('Notificações locais marcadas como lidas.')};
function gmRenderPeople(){const np=characters.filter(c=>c.recordType==='npc'),pl=characters.filter(c=>c.recordType==='player'),un=characters.filter(c=>!c.recordType||c.recordType==='unclassified');const card=c=>`<div class="card"><h3>${gmEsc(c.name)}</h3><div class="muted">${gmEsc(c.class||'Classe não definida')} · ${gmEsc(c.age||'Idade não definida')}</div><span class="tag">${c.recordType==='player'?'Jogador':c.recordType==='npc'?'NPC':'Sem classificação'}</span><div class="actions"><button onclick="gmClassify('${c.id}','player')">Marcar jogador</button><button onclick="gmClassify('${c.id}','npc')">Marcar NPC</button><button onclick="openSheet('${c.id}')">Abrir ficha</button></div></div>`; $('npcGallery').innerHTML=np.map(card).join('')||'<p class="empty">Nenhum NPC classificado.</p>'; $('playerGallery').innerHTML=pl.map(card).join('')||'<p class="empty">Nenhum personagem de jogador classificado.</p>'; $('groupList').innerHTML=pl.map(c=>`<div class="card"><h3>${gmEsc(c.name)}</h3><div>${gmEsc(c.class||'Classe não definida')}</div><div class="muted">HP ${gmEsc(c.hp||'não definido')} · Mental ${gmEsc(c.mental||'não definido')}</div></div>`).join('')||'<p class="empty">Nenhum jogador classificado.</p>'; $('unclassifiedList').innerHTML=un.map(c=>`<div class="item-row"><b>${gmEsc(c.name)}</b><span class="muted">Classificação pendente</span><div class="actions"><button onclick="gmClassify('${c.id}','player')">Jogador</button><button onclick="gmClassify('${c.id}','npc')">NPC</button></div></div>`).join('')||'<p class="muted">Todos os registros possuem classificação.</p>'}
window.gmClassify=(id,type)=>{const c=characters.find(x=>x.id===id);if(!c)return;c.recordType=type;persist();gmRenderPeople();renderCards();};
$('gmNewNpc').onclick=()=>{const name=prompt('Nome do novo NPC:');if(!name||!name.trim())return;characters.push({id:gmId('npc'),name:name.trim(),recordType:'npc',age:'',race:'',class:'',job:'',hp:'',mental:'',appearance:'',story:'',attributes:{},skills:{}});persist();gmRenderPeople();renderCards();};
function gmRenderEncounter(){const e=gm.encounters[gm.activeEncounter];const el=$('encounterBoard');if(!e){el.innerHTML='<p class="empty">Nenhum encontro ativo.</p>';$('turnStatus').textContent='';return}el.innerHTML=`<h3>${gmEsc(e.name)}</h3>`+e.participants.map((p,i)=>`<div class="item-row"><div><b>${gmEsc(p.name)}</b><div class="muted">Iniciativa ${gmEsc(p.initiative)} · HP ${gmEsc(p.hp||'não definido')} · ${gmEsc(p.condition||'Sem condição')}</div></div><span class="tag">${i===e.turn?'Turno atual':''}</span><button onclick="gmRemoveParticipant(${i})">Remover</button></div>`).join('');$('turnStatus').textContent=e.participants.length?'Turno '+(e.turn+1)+' de '+e.participants.length:''}
$('addEncounterParticipant').onclick=()=>{let e=gm.encounters[gm.activeEncounter];if(!e){e={id:gmId('enc'),name:$('encName').value.trim()||'Encontro sem nome',participants:[],turn:0,createdAt:new Date().toISOString()};gm.encounters.unshift(e);gm.activeEncounter=0}const name=$('encParticipant').value.trim();if(!name)return alert('Informe o participante.');e.participants.push({name,initiative:Number($('encInit').value)||0,hp:$('encHp').value.trim(),condition:''});$('encParticipant').value='';$('encInit').value='';$('encHp').value='';gmSave();gmRenderEncounter()};
$('sortEncounter').onclick=()=>{const e=gm.encounters[gm.activeEncounter];if(!e)return;e.participants.sort((a,b)=>b.initiative-a.initiative);e.turn=0;gmSave();gmRenderEncounter()};
$('nextTurn').onclick=()=>{const e=gm.encounters[gm.activeEncounter];if(!e||!e.participants.length)return;e.turn=(e.turn+1)%e.participants.length;gmSave();gmRenderEncounter()};
$('clearEncounter').onclick=()=>{if(!confirm('Encerrar e remover o encontro ativo?'))return;gm.encounters.splice(gm.activeEncounter,1);gm.activeEncounter=0;gmSave();gmRenderEncounter()};
window.gmRemoveParticipant=i=>{const e=gm.encounters[gm.activeEncounter];if(!e)return;e.participants.splice(i,1);e.turn=Math.min(e.turn,Math.max(0,e.participants.length-1));gmSave();gmRenderEncounter()};
function gmRenderCalendar(){ $('calendarList').innerHTML=gm.calendar.map((e,i)=>`<div class="entry"><b>${gmEsc(e.date)} — ${gmEsc(e.title)}</b><p>${gmEsc(e.body)}</p><button class="danger" onclick="gmDeleteCalendar(${i})">Excluir</button></div>`).join('')||'<p class="empty">Nenhum evento registrado.</p>' }
$('addCalendarEvent').onclick=()=>{const title=$('calTitle').value.trim();if(!title)return alert('Informe o evento.');gm.calendar.unshift({date:$('calDate').value.trim()||'Data não definida',title,body:$('calBody').value.trim()});['calDate','calTitle','calBody'].forEach(id=>$(id).value='');gmSave();gmRenderCalendar()};window.gmDeleteCalendar=i=>{gm.calendar.splice(i,1);gmSave();gmRenderCalendar()};
$('addDocument').onclick=()=>{const title=$('docTitle').value.trim();if(!title)return alert('Informe o título.');gm.documents.unshift({title,category:$('docCategory').value,visibility:$('docVisibility').value,body:$('docBody').value,at:new Date().toISOString()});['docTitle','docBody'].forEach(id=>$(id).value='');gmSave();gmRenderDocuments()};
function gmRenderDocuments(){$('documentList').innerHTML=gm.documents.map((d,i)=>`<div class="entry"><div class="row"><b>${gmEsc(d.title)}</b><span class="tag">${gmEsc(d.category)} · ${d.visibility==='master'?'Mestre':'Jogadores'}</span></div><p>${gmEsc(d.body)}</p><button class="danger" onclick="gmDeleteDocument(${i})">Excluir</button></div>`).join('')||'<p class="empty">Nenhum documento guardado.</p>'}window.gmDeleteDocument=i=>{gm.documents.splice(i,1);gmSave();gmRenderDocuments()};
// Canvas map editor: freehand drawing and persisted snapshots. Pointer events support touch and mouse.
const mapCanvas=$('mapCanvas'),mapCtx=mapCanvas.getContext('2d');let mapDown=false,mapPrev=null,mapUndoStack=[];function mapSnapshot(){try{mapUndoStack.push(mapCtx.getImageData(0,0,mapCanvas.width,mapCanvas.height));if(mapUndoStack.length>30)mapUndoStack.shift()}catch{}}
function mapPoint(ev){const r=mapCanvas.getBoundingClientRect();return{x:(ev.clientX-r.left)*mapCanvas.width/r.width,y:(ev.clientY-r.top)*mapCanvas.height/r.height}}
