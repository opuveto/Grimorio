(()=>{
const SB_URL='https://zkpovbidirhrcjxfznnm.supabase.co',SB_KEY='sb_publishable_wJ_COFiCsb1bRXtFwFJaHA_iR_3tFkj';
const sb=supabase.createClient(SB_URL,SB_KEY);
const ON={user:null,cid:null,role:null,name:'',members:[]};
const KN=new Set(JSON.parse(localStorage.gm_known||'[]'));const know=(...a)=>{a.flat().forEach(i=>i&&KN.add(i));try{localStorage.gm_known=JSON.stringify([...KN])}catch(e){}};
const $$=id=>document.getElementById(id),uuid=()=>crypto.randomUUID(),now=()=>new Date().toISOString();
const PLAYER_PAGES=['personagens','regras','mensagens','atlas','documentos','grupo','diariopessoal'];
const stat=t=>{const e=$$('onlineStatus');if(e)e.textContent=t};
const wipe=()=>{Object.keys(localStorage).filter(k=>/^gm6?_/.test(k)).forEach(k=>localStorage.removeItem(k));sessionStorage.removeItem('gm_synced')};
/* ---------- tela de login ---------- */
const gate=document.createElement('div');gate.id='gate';document.body.appendChild(gate);
function showGate(msg,step){
  const inv=new URLSearchParams(location.search).get('convite')||'';
  gate.style.display='flex';
  gate.innerHTML=`<div class="gbox"><h2>✦ Grimório do Mestre</h2><p class="muted">${msg||'Entre para acessar a campanha.'}</p>`+
  (step==='campanha'?`<div class="field"><label>Código de convite (jogador)</label><input id="gInv" value="${esc(inv)}" autocomplete="off"></div>
   <div class="field"><label>Seu nome na mesa</label><input id="gName"></div><button class="primary" id="gJoin">Entrar na campanha</button>
   <hr><div class="field"><label>Sou o Mestre: nome da nova campanha</label><input id="gCamp" value="Vila Hassens"></div><button id="gCreate">Criar campanha</button><button id="gOut">Sair</button>`
  :`<div class="field"><label>E-mail</label><input id="gEmail" type="email" autocomplete="email"></div>
   <div class="field"><label>Senha (mín. 6 caracteres)</label><input id="gPass" type="password" autocomplete="current-password"></div>
   <button class="primary" id="gIn">Entrar</button><button id="gUp">Criar conta</button>`)+`<p id="gErr" class="muted"></p></div>`;
  const err=t=>$$('gErr').textContent=t;
  if(step==='campanha'){
    $$('gOut').onclick=async()=>{await sb.auth.signOut();wipe();location.search='';};
    $$('gJoin').onclick=async()=>{const c=$$('gInv').value.trim();if(!c)return err('Digite o código de convite.');
      const {error}=await sb.rpc('accept_player_invite',{invite_token:c,player_display_name:$$('gName').value.trim()||null});
      if(error)return err('Convite inválido, expirado ou já usado.');history.replaceState(null,'',location.pathname);afterLogin(ON.user)};
    $$('gCreate').onclick=async()=>{const {error}=await sb.from('campaigns').insert({id:uuid(),name:$$('gCamp').value.trim()||'Campanha',owner_id:ON.user.id});
      if(error)return err('Não foi possível criar: '+error.message);afterLogin(ON.user)};
  }else{
    const go=async up=>{const email=$$('gEmail').value.trim(),password=$$('gPass').value;if(!email||password.length<6)return err('Informe e-mail e senha (mín. 6).');
      const r=up?await sb.auth.signUp({email,password}):await sb.auth.signInWithPassword({email,password});
      if(r.error)return err(r.error.message);
      if(!r.data.session)return err('Conta criada. Confirme o e-mail enviado e depois entre.');afterLogin(r.data.session.user)};
    $$('gIn').onclick=()=>go(false);$$('gUp').onclick=()=>go(true);
  }
}
/* ---------- após login ---------- */
async function afterLogin(user){
  ON.user=user;
  if(localStorage.gm_uid&&localStorage.gm_uid!==user.id){wipe();localStorage.gm_uid=user.id;location.reload();return}
  localStorage.gm_uid=user.id;
  const {data:mem,error}=await sb.from('campaign_members').select('campaign_id,role,display_name').eq('user_id',user.id).limit(1);
  if(error)return showGate('Erro ao carregar: '+error.message);
  if(!mem.length)return showGate('Você ainda não está em uma campanha.','campanha');
  ON.cid=mem[0].campaign_id;ON.role=mem[0].role;ON.name=mem[0].display_name||'';
  gate.style.display='none';document.body.classList.add(ON.role);
  stat((ON.role==='master'?'Mestre':'Jogador')+' · '+user.email);
  setupUI();
  if(!sessionStorage.gm_synced){await pull(true);sessionStorage.gm_synced='1';
    if(ON.changed){location.reload();return}}
  setInterval(()=>pull(false),25000);
  if(ON.role==='master')loadMembers();
}
function setupUI(){
  const st=document.createElement('style');st.textContent='body.player #exportData,body.player #importData,body.player #secrets,body.player #recordType{display:none!important}';document.head.appendChild(st);
  const hs=$$('onlineStatus');const out=document.createElement('button');out.textContent='Sair';out.style.marginLeft='10px';
  out.onclick=async()=>{if(ON.role==='master'){stat('Salvando…');await push()}await sb.auth.signOut();wipe();location.reload()};hs.after(out);
  const rf=document.createElement('button');rf.textContent='Atualizar';rf.onclick=()=>{sessionStorage.removeItem('gm_synced');location.reload()};hs.after(rf);
  if(ON.role==='player'){document.querySelectorAll('nav button').forEach(b=>{if(!PLAYER_PAGES.includes(b.dataset.page))b.style.display='none'});
    const f=$$('msgSender');if(f&&ON.name)f.value=ON.name;document.querySelector('nav button[data-page=personagens]').click();
    const nb=$$('newNpc');nb.textContent='+ Criar meu personagem';nb.onclick=()=>{const name=prompt('Nome do seu personagem:');if(!name||!name.trim())return;
      const c={id:'pc'+Date.now(),name:name.trim(),recordType:'player',ownerId:ON.user.id,age:'',race:'Humana',class:'',job:'',hp:'',mental:'',appearance:'',story:'',attributes:{},skills:{}};characters.push(c);persist();renderCards();openSheet(c.id)}}
  else{const g=$$('grupo');const p=document.createElement('div');p.className='panel';p.id='onlinePanel';g.prepend(p);renderPanel()}
}
/* ---------- painel do Mestre: convites e jogadores ---------- */
async function loadMembers(){const {data}=await sb.from('campaign_members').select('user_id,role,display_name').eq('campaign_id',ON.cid);ON.members=(data||[]).filter(m=>m.role==='player');renderPanel()}
function renderPanel(){const p=$$('onlinePanel');if(!p)return;
  const opts=o=>'<option value="">— sem personagem —</option>'+characters.filter(c=>c.recordType!=='npc').map(c=>`<option value="${esc(c.id)}"${c.ownerId===o?' selected':''}>${esc(c.name)}</option>`).join('');
  p.innerHTML=`<span class="eyebrow">ONLINE</span><h2>Jogadores e convites</h2><div class="row"><div class="field"><label>Nome do jogador (opcional)</label><input id="invName"></div><button class="primary" id="invBtn">Gerar convite</button></div><div id="invOut" class="muted"></div>
  <h3>Jogadores na campanha</h3>`+(ON.members.length?ON.members.map(m=>`<div class="row"><b>${esc(m.display_name||'Jogador')}</b><select data-owner="${m.user_id}">${opts(m.user_id)}</select></div>`).join(''):'<p class="muted">Nenhum jogador entrou ainda.</p>')+'<button id="syncNow">Sincronizar agora</button> <button id="restoreCloud" class="danger">Restaurar da nuvem</button>';
  $$('invBtn').onclick=async()=>{const {data,error}=await sb.rpc('create_player_invite',{cid:ON.cid,player_display_name:$$('invName').value.trim()||null,lifetime_hours:168,uses_allowed:1});
    if(error)return $$('invOut').textContent='Erro: '+error.message;const link=location.origin+location.pathname+'?convite='+data;
    $$('invOut').innerHTML='Link (vale 7 dias, 1 uso):<br><input readonly value="'+link+'" onclick="this.select()"> <button id="cpy">Copiar</button>';
    $$('cpy').onclick=()=>{(navigator.share?navigator.share({url:link}):navigator.clipboard.writeText(link)).catch(()=>{})}};
  p.querySelectorAll('select[data-owner]').forEach(s=>s.onchange=()=>{const o=s.dataset.owner;characters.forEach(c=>{if(c.ownerId===o)delete c.ownerId});
    const c=characters.find(x=>x.id===s.value);if(c){c.ownerId=o;c.recordType='player'}persist();renderPanel()});
  $$('syncNow').onclick=async()=>{stat('Sincronizando…');await push();stat('Sincronizado '+new Date().toLocaleTimeString())};
  $$('restoreCloud').onclick=()=>{if(confirm('Substituir os dados deste aparelho pelos da nuvem?')){wipe();localStorage.gm_uid=ON.user.id;location.reload()}}}
const rerender=()=>['renderCards','gmRenderPeople','gmRenderMessages','gmRenderDocuments','gmRenderMaps'].forEach(f=>{try{window[f]()}catch(e){}});
function applyState(s){const set=(k,v)=>localStorage.setItem(k,JSON.stringify(v));['creatures','objects','rituals','diary','quests','places'].forEach(k=>set('gm_'+k,s[k]||[]));localStorage.gm_session_notes=s.sessionNotes||'';set('gm6_calendar',s.calendar||[]);set('gm6_encounters',s.encounters||[]);set('gm6_tokens',s.tokens||[]);set('gm6_playerJournals',s.playerJournals||[])}
async function stateId(){if(localStorage.gm_state_id)return;const {data}=await sb.from('campaign_content').select('id').eq('campaign_id',ON.cid).eq('kind','notification').eq('content->>_type','master_state').order('updated_at',{ascending:false}).limit(1);localStorage.gm_state_id=data?.[0]?.id||uuid()}
/* ---------- envio ---------- */
let busy=false,timer;const sched=()=>{if(!ON.cid)return;clearTimeout(timer);timer=setTimeout(push,2500)};
const _persist=persist;persist=function(){const r=_persist.apply(this,arguments);sched();return r};
const _gmSave=gmSave;gmSave=function(){const r=_gmSave.apply(this,arguments);sched();return r};
const recipientOf=r=>{if(r==='todos')return{visibility:'players'};if(r==='Mestre')return{visibility:'private'};
  const c=characters.find(x=>x.name===r);return c&&c.ownerId?{visibility:'private',recipient_id:c.ownerId}:{visibility:'private'}};
async function push(){
  if(busy||!ON.cid)return;busy=true;const cid=ON.cid,me=ON.user.id,M=ON.role==='master';
  try{
    let rmap={};if(M){const {data:rm}=await sb.from('characters').select('id,updated_at').eq('campaign_id',cid);(rm||[]).forEach(r=>rmap[r.id]=r.updated_at)}
    const mine=characters.filter(c=>M?!(c.sbId&&rmap[c.sbId]>(c.syncedAt||'')):c.ownerId===me);
    const crow=[],srow=[];
    for(const c of mine){c.sbId=c.sbId||uuid();const {secrets,sbId,ownerId,syncedAt,...pub}=c;pub.id=c.id;
      crow.push({id:sbId,campaign_id:cid,owner_id:c.recordType==='player'?(M?(ownerId||me):me):null,record_type:c.recordType==='player'?'player':'npc',name:c.name||'',public_data:pub,
        is_released:c.recordType==='player',visible_to_party:c.recordType==='player'});
      if(M)srow.push({character_id:sbId,campaign_id:cid,secret_data:{secrets:secrets||''},updated_at:now()})}
    if(crow.length){const {data,error}=await sb.from('characters').upsert(crow).select('id,updated_at');if(error)throw error;
      (data||[]).forEach(r=>{const c=characters.find(x=>x.sbId===r.id);if(c)c.syncedAt=r.updated_at;know(r.id)})}
    if(srow.length){const {error}=await sb.from('character_secrets').upsert(srow);if(error)throw error}
    const rows=[];
    for(const m of gm.messages){if(m.ownerId&&m.ownerId!==me)continue;m.sbId=m.sbId||uuid();m.ownerId=me;const {sbId,ownerId,...ct}=m;
      rows.push({id:sbId,campaign_id:cid,owner_id:me,kind:'message',content:ct,...recipientOf(m.recipient)})}
    if(M){for(const d of gm.documents){d.sbId=d.sbId||uuid();const {sbId,...ct}=d;rows.push({id:sbId,campaign_id:cid,owner_id:me,kind:'document',visibility:d.visibility==='master'?'master':'players',content:ct})}
      await stateId();
      rows.push({id:localStorage.gm_state_id,campaign_id:cid,owner_id:me,kind:'notification',visibility:'master',
        content:{_type:'master_state',creatures,objects,rituals,diary,quests,places,sessionNotes:$$('sessionNotes')?.value||'',calendar:gm.calendar,encounters:gm.encounters,tokens:gm.tokens,playerJournals:gm.playerJournals,activeEncounter:gm.activeEncounter}})}
    if(rows.length){const {data,error}=await sb.from('campaign_content').upsert(rows).select('id,updated_at');if(error)throw error;know(rows.map(r=>r.id));const sr=(data||[]).find(r=>r.id===localStorage.gm_state_id);if(sr)localStorage.gm_state_at=sr.updated_at}
    if(M){await pushMaps();await recon()}
    stat((M?'Mestre':'Jogador')+' · sincronizado '+new Date().toLocaleTimeString());
  }catch(e){console.error(e);stat('Erro ao sincronizar: '+(e.message||e))}finally{busy=false}}
async function pushMaps(){
  for(const m of gm.maps){m.sbId=m.sbId||uuid();
    if(!m.assetId&&m.image&&m.image.startsWith('data:')){const id=uuid(),path=ON.cid+'/'+id+'.png';
      let r=await sb.from('campaign_assets').insert({id,campaign_id:ON.cid,owner_id:ON.user.id,bucket_id:'campaign-assets',object_name:path,visibility:'private',category:'map'});if(r.error)throw r.error;
      const blob=await (await fetch(m.image)).blob();r=await sb.storage.from('campaign-assets').upload(path,blob,{contentType:'image/png',upsert:true});if(r.error)throw r.error;m.assetId=id}
    if(m.assetId){const {error}=await sb.from('maps').upsert({id:m.sbId,campaign_id:ON.cid,name:m.name,map_type:m.type||'',background_asset_id:m.assetId,published_to_players:!!m.published});if(error)throw error;know(m.sbId)}}
  _gmSave.call(window)}
async function recon(){
  const del=async(t,q,keep)=>{const {data}=await q;const ids=(data||[]).map(r=>r.id).filter(i=>!keep.includes(i)&&KN.has(i));if(ids.length)await sb.from(t).delete().in('id',ids)};
  await del('maps',sb.from('maps').select('id').eq('campaign_id',ON.cid),gm.maps.map(m=>m.sbId));
  await del('characters',sb.from('characters').select('id').eq('campaign_id',ON.cid).or('owner_id.eq.'+ON.user.id+',owner_id.is.null'),characters.map(c=>c.sbId));
  const keepC=[...gm.messages,...gm.documents].map(x=>x.sbId);
  await del('campaign_content',sb.from('campaign_content').select('id').eq('campaign_id',ON.cid).eq('owner_id',ON.user.id).in('kind',['message','document']),keepC)}
/* ---------- recebimento ---------- */
async function pullMapsM(){
  const mp=await sb.from('maps').select('id,name,map_type,background_asset_id,published_to_players,created_at').eq('campaign_id',ON.cid);let ch=false;
  for(const r of mp.data||[]){const m=gm.maps.find(x=>x.sbId===r.id);if(!m&&KN.has(r.id))continue;
    if(m&&(!m.image||m.image.startsWith('data:')))continue;
    const a=await sb.from('campaign_assets').select('object_name').eq('id',r.background_asset_id).maybeSingle();
    const u=a.data?await sb.storage.from('campaign-assets').createSignedUrl(a.data.object_name,3600):null,url=u?.data?.signedUrl;if(!url)continue;
    if(m)m.image=url;else{gm.maps.unshift({id:r.id,sbId:r.id,name:r.name,type:r.map_type,image:url,assetId:r.background_asset_id,published:r.published_to_players,createdAt:r.created_at});ch=true}}
  know((mp.data||[]).map(r=>r.id));return ch}
async function pull(first){
  const cid=ON.cid,M=ON.role==='master';ON.changed=false;
  try{
    const ch=await sb.from('characters').select('id,owner_id,record_type,public_data,updated_at').eq('campaign_id',cid);if(ch.error)throw ch.error;
    const sec=M?await sb.from('character_secrets').select('character_id,secret_data').eq('campaign_id',cid):{data:[]};
    const sm=Object.fromEntries((sec.data||[]).map(s=>[s.character_id,s.secret_data?.secrets||'']));
    const rem=ch.data.map(r=>({...r.public_data,sbId:r.id,ownerId:r.owner_id,recordType:(r.public_data?.recordType==='unclassified'&&r.record_type==='npc')?'unclassified':r.record_type,syncedAt:r.updated_at,...(M?{secrets:sm[r.id]||''}:{})}));
    const co=await sb.from('campaign_content').select('id,owner_id,kind,content,updated_at').eq('campaign_id',cid).in('kind',M?['message','document','notification']:['message','document']);if(co.error)throw co.error;
    const msgs=co.data.filter(r=>r.kind==='message').map(r=>({...r.content,sbId:r.id,ownerId:r.owner_id}));
    const docs=co.data.filter(r=>r.kind==='document').map(r=>({...r.content,sbId:r.id}));
    if(M){
      const st=co.data.filter(r=>r.kind==='notification'&&r.content?._type==='master_state').sort((x,y)=>x.updated_at<y.updated_at?1:-1)[0];if(st)localStorage.gm_state_id=st.id;
      if(first&&!characters.length){if(rem.length||st){const set=(k,v)=>localStorage.setItem(k,JSON.stringify(v));
        set('gm_chars',rem);applyState(st?.content||{});set('gm6_documents',docs);set('gm6_messages',msgs);
        if(st)localStorage.gm_state_at=st.updated_at;know(rem.map(r=>r.sbId),docs.map(d=>d.sbId),msgs.map(m=>m.sbId));ON.changed=true}}
      else{let c2=false;
        for(const r of rem){const c=characters.find(x=>x.sbId===r.sbId);
          if(!c){if(!KN.has(r.sbId)){characters.push(r);c2=true}}else if(r.syncedAt>(c.syncedAt||'')){Object.assign(c,r);c2=true}}
        know(rem.map(r=>r.sbId));
        const hm=new Set(gm.messages.map(m=>m.sbId)),hd=new Set(gm.documents.map(d=>d.sbId));
        const am=msgs.filter(m=>!hm.has(m.sbId)&&!KN.has(m.sbId)),ad=docs.filter(d=>!hd.has(d.sbId)&&!KN.has(d.sbId));
        if(am.length){gm.messages.unshift(...am);c2=true}if(ad.length){gm.documents.push(...ad);c2=true}
        know(msgs.map(m=>m.sbId),docs.map(d=>d.sbId));
        if(await pullMapsM())c2=true;
        if(first&&st&&st.updated_at>(localStorage.gm_state_at||'')){applyState(st.content||{});localStorage.gm_state_at=st.updated_at;c2=true}
        if(c2){_persist();_gmSave.call(window);if(first)ON.changed=true;else{rerender();stat('Atualizado de outro aparelho')}}}}
    else{const mp=await sb.from('maps').select('id,name,map_type,background_asset_id,created_at').eq('campaign_id',cid);const maps=[];
      for(const m of mp.data||[]){const a=await sb.from('campaign_assets').select('object_name').eq('id',m.background_asset_id).maybeSingle();
        const u=a.data?await sb.storage.from('campaign-assets').createSignedUrl(a.data.object_name,3600):null;
        if(u?.data)maps.push({id:m.id,sbId:m.id,name:m.name,type:m.map_type,image:u.data.signedUrl,createdAt:m.created_at})}
      const docs=co.data.filter(r=>r.kind==='document').map(r=>({...r.content,sbId:r.id}));
      const mineC=characters.filter(c=>c.ownerId===ON.user.id&&(!c.sbId||c.syncedAt>(rem.find(r=>r.sbId===c.sbId)?.syncedAt||'')));
      const keep=mineC.map(c=>c.sbId),next=[...mineC,...rem.filter(r=>!keep.includes(r.sbId))];
      const oldKey=JSON.stringify(characters.map(c=>[c.sbId,c.syncedAt]));
      characters.splice(0,characters.length,...next);if(first&&oldKey!==JSON.stringify(characters.map(c=>[c.sbId,c.syncedAt])))ON.changed=true;
      gm.maps=maps;gm.documents=docs;const own=gm.messages.filter(m=>m.ownerId===ON.user.id||!m.ownerId);
      gm.messages=[...own,...msgs.filter(m=>!own.some(o=>o.sbId===m.sbId))];_persist();_gmSave.call(window);
      if(!first)rerender()}
  }catch(e){console.error(e);stat('Erro ao receber: '+(e.message||e))}}
/* ---------- publicar mapa ---------- */
const _rm=gmRenderMaps;gmRenderMaps=function(){_rm.apply(this,arguments);if(ON.role!=='master')return;
  document.querySelectorAll('#savedMaps .card').forEach((c,i)=>{const m=gm.maps[i];if(!m)return;const b=document.createElement('button');b.className=m.published?'primary':'';
    b.textContent=m.published?'✓ Publicado aos jogadores (ocultar)':'Publicar aos jogadores';b.onclick=()=>{m.published=!m.published;gmSave();gmRenderMaps()};c.appendChild(b)})};
/* ---------- início ---------- */
sb.auth.getSession().then(({data:{session}})=>session?afterLogin(session.user):showGate()).catch(()=>showGate('Falha ao conectar ao servidor.'));
})();
