import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const URL = window.IKORA_SUPABASE_URL;
const KEY = window.IKORA_SUPABASE_KEY;
const configured = URL && KEY && !URL.includes('SEU-PROJECT-REF') && !KEY.includes('SUA-PUBLISHABLE');
const $ = (s) => document.querySelector(s);
const toast = (m) => window.ikoraToast ? window.ikoraToast(m) : alert(m);
const esc = (v='') => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let supabase = null;
let currentUser = null;
let currentProfile = null;
let publicRows = [];

if (!configured) {
  ['#featuredListings','#allListings','#hotelListings'].forEach(s => { const el=$(s); if(el) el.innerHTML='<div class="notice">Para activar os alojamentos reais, configure primeiro a URL e a chave pública do Supabase em <b>js/supabase-config.js</b>.</div>'; });
  if ($('#resultCount')) $('#resultCount').textContent='Configuração Supabase pendente';
  const msg=$('#authMessage'); if(msg) msg.textContent='Configure o Supabase para activar o registo e a autenticação.';
  $('#submitListing').onclick=()=>toast('Configure primeiro a ligação ao Supabase.');
  $('#registerDemo')?.addEventListener('click',()=>toast('Configure primeiro a ligação ao Supabase.'));
  $('#loginForm')?.addEventListener('submit',e=>{e.preventDefault();toast('Configure primeiro a ligação ao Supabase.');});
  document.addEventListener('submit',e=>{if(e.target.id==='propertyForm'){e.preventDefault();e.stopImmediatePropagation();toast('Configure primeiro a ligação ao Supabase.');}},true);
} else {
  supabase = createClient(URL, KEY, { auth: { persistSession:true, autoRefreshToken:true, detectSessionInUrl:true } });
  await start();
}

async function start(){
  $('#loginForm')?.addEventListener('submit', async (e)=>{
    e.preventDefault();
    const fields=e.currentTarget.querySelectorAll('input');
    const email=fields[0]?.value.trim(), password=fields[1]?.value;
    setAuthMessage('A iniciar sessão...');
    const {error}=await supabase.auth.signInWithPassword({email,password});
    if(error){setAuthMessage(error.message);return;}
    toast('Sessão iniciada.');
    window.ikoraPage('home');
  });
  $('#registerDemo')?.addEventListener('click', openRegister);
  $('#logoutButton')?.addEventListener('click', async()=>{const {error}=await supabase.auth.signOut();if(error)toast(error.message);else{toast('Sessão terminada.');window.ikoraPage('home');}});
  $('#submitListing').onclick=()=>openPartnerForm();
  $('#homeSearch').onclick=()=>{ $('#filterDestination').value=$('#homeDestination').value; window.ikoraPage('homes'); $('#applyFilters').click(); };
  document.querySelectorAll('.destination').forEach(b=>b.onclick=()=>{ $('#filterDestination').value=b.dataset.destination; window.ikoraPage('homes'); $('#applyFilters').click(); });
  $('#hotelSearch').onclick=()=>{ const d=$('#hotelDestination').value.toLowerCase(); const f=publicRows.filter(x=>(x.property_type==='Hotel'||x.property_type==='Resort / alojamento turístico') && (!d||`${x.municipality} ${x.neighborhood}`.toLowerCase().includes(d))); $('#hotelListings').innerHTML=f.map(publicCard).join('')||'<div class="notice">Não encontrámos hotéis aprovados para este destino.</div>'; };
  // Capture before the old demo listener: never persist partner submissions in localStorage.
  document.addEventListener('submit', async(e)=>{
    if(e.target.id!=='propertyForm') return;
    e.preventDefault(); e.stopImmediatePropagation();
    await submitProperty(e.target);
  },true);
  document.addEventListener('click', async(e)=>{
    const b=e.target.closest('[data-supa-review]'); if(!b)return;
    await reviewListing(b.dataset.supaReview);
  });
  $('#reviewFilter')?.addEventListener('change',renderAdmin);
  $('#reviewSearch')?.addEventListener('input',renderAdmin);
  // Gate restricted areas at the UI; RLS remains the actual security boundary.
  document.addEventListener('click', async(e)=>{
    const b=e.target.closest('[data-page="partner"],[data-page="admin"]'); if(!b)return;
    const wanted=b.dataset.page;
    if(!currentUser){e.preventDefault();e.stopImmediatePropagation();toast('Inicie sessão para continuar.');window.ikoraPage('account');return;}
    await loadProfile();
    if(wanted==='partner' && !['partner','admin'].includes(currentProfile?.role)){e.preventDefault();e.stopImmediatePropagation();toast('Esta área é exclusiva de parceiros aprovados.');window.ikoraPage('account');}
    if(wanted==='admin' && currentProfile?.role!=='admin'){e.preventDefault();e.stopImmediatePropagation();toast('Acesso reservado à administração ÍKORA.');window.ikoraPage('account');}
  },true);
  supabase.auth.onAuthStateChange(async(_event,session)=>{
    currentUser=session?.user||null;
    await loadProfile();
    updateAccountUI();
    if(currentProfile?.role==='admin') await renderAdmin();
  });
  const {data:{session}}=await supabase.auth.getSession();
  currentUser=session?.user||null;
  await loadProfile();
  updateAccountUI();
  await loadPublicListings();
  if(currentProfile?.role==='admin') await renderAdmin();
}

function setAuthMessage(text){const el=$('#authMessage');if(el)el.textContent=text;}
async function loadProfile(){
  currentProfile=null;if(!currentUser)return;
  const {data,error}=await supabase.from('profiles').select('id,full_name,role').eq('id',currentUser.id).maybeSingle();
  if(error){console.warn(error);return;} currentProfile=data;
}
function updateAccountUI(){
  const btns=document.querySelectorAll('.top-actions button');
  if(currentUser){if(btns[0])btns[0].textContent=currentProfile?.full_name||'A minha conta';if(btns[1])btns[1].textContent='Terminar sessão';if(btns[1])btns[1].onclick=async()=>{await supabase.auth.signOut();};}
  else {if(btns[0])btns[0].textContent='Entrar';if(btns[1]){btns[1].textContent='Criar conta';btns[1].onclick=()=>window.ikoraPage('account');}}
  const logout=$('#logoutButton');if(logout)logout.hidden=!currentUser;
  setAuthMessage(currentUser?`Sessão: ${currentUser.email} · Perfil: ${currentProfile?.role||'cliente'}`:'Entre na sua conta ou crie um registo.');
}
function openRegister(){
  const body=`<span class="eyebrow">ÁREA DO CLIENTE</span><h2>Criar conta ÍKORA</h2><form id="registerForm" class="property-form"><label>Nome completo<input name="full_name" required minlength="2"></label><label>Email<input name="email" type="email" required></label><label>Palavra-passe<input name="password" type="password" minlength="8" required></label><label>Tipo de conta<select name="account_type"><option value="client">Cliente</option><option value="partner">Quero anunciar alojamentos (parceiro)</option></select></label><p class="form-note">A conta de parceiro permite submeter alojamentos, mas os anúncios continuam sujeitos à aprovação ÍKORA.</p><button class="btn-primary full" type="submit">Criar conta</button></form>`;
  window.ikoraModal('Criar conta ÍKORA',body);
  $('#registerForm').addEventListener('submit',async(e)=>{e.preventDefault();const f=new FormData(e.currentTarget);const {data,error}=await supabase.auth.signUp({email:f.get('email'),password:f.get('password'),options:{data:{full_name:f.get('full_name'),account_type:f.get('account_type')}}});if(error){toast(error.message);return;}$('#modal').classList.remove('show');toast(data.session?'Conta criada com sucesso.':'Verifique o seu email para confirmar a conta.');});
}

async function loadPublicListings(){
  const {data,error}=await supabase.from('listings').select('id,property_name,property_type,municipality,neighborhood,capacity,price_per_night,description,photo_urls,province').eq('status','approved').order('created_at',{ascending:false});
  if(error){console.error(error);showListingMessage('Não foi possível carregar os alojamentos. Confirme a configuração e as políticas do Supabase.');return;}
  publicRows=data||[];
  const houses=publicRows.filter(x=>x.property_type!=='Hotel'&&x.property_type!=='Resort / alojamento turístico');
  const hotels=publicRows.filter(x=>x.property_type==='Hotel'||x.property_type==='Resort / alojamento turístico');
  $('#featuredListings').innerHTML=publicRows.slice(0,3).map(publicCard).join('')||'<div class="notice">Ainda não existem alojamentos aprovados. Volte em breve.</div>';
  $('#allListings').innerHTML=houses.map(publicCard).join('')||'<div class="notice">Ainda não existem casas aprovadas.</div>';
  $('#hotelListings').innerHTML=hotels.map(publicCard).join('')||'<div class="notice">Ainda não existem hotéis aprovados.</div>';
  if($('#resultCount'))$('#resultCount').textContent=`${houses.length} alojamento(s) disponível(is)`;
  $('#applyFilters').onclick=()=>{
    const d=$('#filterDestination').value.toLowerCase(),t=$('#filterType').value,c=+$('#filterCapacity').value,p=+$('#filterPrice').value;
    const f=houses.filter(x=>(!d||`${x.municipality} ${x.neighborhood}`.toLowerCase().includes(d))&&(!t||x.property_type===t)&&Number(x.capacity)>=c&&Number(x.price_per_night)<=p);
    $('#allListings').innerHTML=f.map(publicCard).join('')||'<p>Não encontrámos alojamentos com estes filtros.</p>';
    $('#resultCount').textContent=`${f.length} alojamento(s)`;
  };
}
function showListingMessage(m){['#featuredListings','#allListings','#hotelListings'].forEach(s=>{if($(s))$(s).innerHTML=`<div class="notice">${esc(m)}</div>`;});}
function publicCard(x){const photo=x.photo_urls?.[0]||'assets/ikora-logo.png';return `<article class="listing-card"><div class="listing-photo" style="background-image:url('${esc(photo)}')"><span>${esc(x.property_type)}</span></div><div class="listing-body"><h3>${esc(x.property_name)}</h3><p>⌖ ${esc(x.neighborhood)}, ${esc(x.municipality)} · ${esc(x.capacity)} hóspedes</p><div class="listing-meta"><span class="price">${Number(x.price_per_night).toLocaleString('pt-PT')} Kz <small>/ noite</small></span><button class="text-link" data-public-detail="${esc(x.id)}">Ver detalhes →</button></div></div></article>`;}
document.addEventListener('click',e=>{const b=e.target.closest('[data-public-detail]');if(!b)return;const x=publicRows.find(r=>r.id===b.dataset.publicDetail);if(!x)return;const photo=(x.photo_urls||[]).map(p=>`<img src="${esc(p)}" alt="Fotografia de ${esc(x.property_name)}" style="width:100%;max-height:220px;object-fit:cover;border-radius:10px;margin:6px 0">`).join('');window.ikoraModal(esc(x.property_name),`${photo}<p>${esc(x.description)}</p><p><b>Localização:</b> ${esc(x.neighborhood)}, ${esc(x.municipality)}, ${esc(x.province)}<br><b>Capacidade:</b> ${esc(x.capacity)} hóspedes<br><b>Preço:</b> ${Number(x.price_per_night).toLocaleString('pt-PT')} Kz / noite</p><p class="form-note">A disponibilidade e as condições finais devem ser confirmadas com o parceiro antes de qualquer pagamento.</p>`);});

function openPartnerForm(){
  if(!currentUser){toast('Crie uma conta ou inicie sessão primeiro.');window.ikoraPage('account');return;}
  if(!['partner','admin'].includes(currentProfile?.role)){toast('A sua conta ainda não tem perfil de parceiro. Crie uma conta de parceiro ou contacte a ÍKORA.');return;}
  window.ikoraModal('Cadastrar alojamento',`<p>Preencha os dados do imóvel. A candidatura ficará <b>Em análise</b> até a equipa ÍKORA decidir.</p><form id="propertyForm" class="property-form">
  <div class="form-section-title">1. Dados do responsável</div><div class="form-grid"><label>Nome completo *<input name="owner" required value="${esc(currentProfile.full_name||'')}"></label><label>Email *<input name="email" type="email" required value="${esc(currentUser.email)}"></label><label>Telefone / WhatsApp *<input name="phone" required placeholder="+244 9xx xxx xxx"></label><label>Tipo de parceiro *<select name="partner" required><option>Proprietário</option><option>Hotel / unidade hoteleira</option><option>Gestor autorizado</option></select></label></div>
  <div class="form-section-title">2. Identificação do alojamento</div><div class="form-grid"><label>Nome do alojamento *<input name="property" required></label><label>Tipo de alojamento *<select name="type" required><option>Apartamento</option><option>Casa</option><option>Vivenda</option><option>Quarto</option><option>Hotel</option><option>Resort / alojamento turístico</option></select></label><label>Província *<select name="province"><option>Luanda</option><option>Bengo</option><option>Outra</option></select></label><label>Município *<input name="municipality" required></label><label class="span-2">Bairro / zona *<input name="neighborhood" required></label><label class="span-2">Endereço ou ponto de referência *<input name="address" required></label></div>
  <div class="form-section-title">3. Características e preço</div><div class="form-grid"><label>Capacidade máxima *<input name="capacity" type="number" min="1" max="100" required></label><label>Número de quartos<input name="bedrooms" type="number" min="0"></label><label>Número de casas de banho<input name="bathrooms" type="number" min="0"></label><label>Preço por noite (Kz) *<input name="price" type="number" min="1" required></label><label>Modelo de confirmação *<select name="confirmation"><option>Automática</option><option>Manual pelo parceiro</option></select></label><label>Disponibilidade inicial<select name="availability"><option>A confirmar</option><option>Disponível</option><option>Indisponível</option></select></label></div>
  <label class="full-label">Descrição do alojamento *<textarea name="description" rows="4" required></textarea></label><div class="form-section-title">4. Comodidades</div><div class="amenity-grid">${['Wi-Fi','Ar condicionado','Cozinha equipada','Estacionamento','Piscina','Pequeno-almoço','Gerador / energia alternativa','Água disponível','Segurança','TV'].map(x=>`<label class="check-label"><input type="checkbox" name="amenities" value="${x}"> ${x}</label>`).join('')}</div>
  <div class="form-section-title">5. Fotografias</div><label class="upload-box"><b>Adicionar fotografias reais do imóvel *</b><span>Máximo 8 fotografias JPG, PNG ou WEBP.</span><input id="propertyPhotos" name="photos" type="file" accept="image/jpeg,image/png,image/webp" multiple required></label><div id="photoPreview" class="photo-preview"></div><label class="consent-line"><input type="checkbox" name="authorization" required> Confirmo que tenho autorização para anunciar este imóvel e utilizar as fotografias.</label><div class="demo-warning">O alojamento só será publicado após análise e aprovação da ÍKORA.</div><div class="form-actions"><button type="button" class="btn-ghost" id="cancelProperty">Cancelar</button><button type="submit" class="btn-primary">Enviar para aprovação</button></div></form>`);
  $('#modal').classList.add('wide-modal');
}

async function submitProperty(form){
  if(!currentUser){toast('A sua sessão expirou. Entre novamente.');return;}
  const fd=new FormData(form), files=[...($('#propertyPhotos').files||[])];
  if(files.length<1||files.length>8){toast('Seleccione entre 1 e 8 fotografias.');return;}
  if(files.some(f=>!['image/jpeg','image/png','image/webp'].includes(f.type)||f.size>6*1024*1024)){toast('Cada fotografia deve ser JPG, PNG ou WEBP e ter no máximo 6 MB.');return;}
  const submit=form.querySelector('[type="submit"]');submit.disabled=true;submit.textContent='A enviar...';
  try{
    const id=crypto.randomUUID(), urls=[];
    for(let i=0;i<files.length;i++){
      const f=files[i], ext=f.name.split('.').pop().toLowerCase(), path=`${currentUser.id}/${id}/${i+1}.${ext}`;
      const {error:upErr}=await supabase.storage.from('ikora-listing-photos').upload(path,f,{upsert:false,contentType:f.type});
      if(upErr)throw upErr;
      const {data}=supabase.storage.from('ikora-listing-photos').getPublicUrl(path);urls.push(data.publicUrl);
    }
    const payload={id,partner_id:currentUser.id,property_name:fd.get('property'),owner_name:fd.get('owner'),contact_email:fd.get('email'),phone:fd.get('phone'),partner_type:fd.get('partner'),property_type:fd.get('type'),province:fd.get('province'),municipality:fd.get('municipality'),neighborhood:fd.get('neighborhood'),address:fd.get('address'),capacity:Number(fd.get('capacity')),bedrooms:Number(fd.get('bedrooms')||0),bathrooms:Number(fd.get('bathrooms')||0),price_per_night:Number(fd.get('price')),confirmation_mode:fd.get('confirmation'),availability_note:fd.get('availability'),description:fd.get('description'),amenities:fd.getAll('amenities'),photo_urls:urls,status:'pending'};
    const {error}=await supabase.from('listings').insert(payload);if(error)throw error;
    $('#modal').classList.remove('show','wide-modal');toast('Candidatura enviada. Aguarda aprovação da ÍKORA.');
  }catch(err){console.error(err);toast(`Não foi possível enviar: ${err.message||'erro de ligação'}`);submit.disabled=false;submit.textContent='Enviar para aprovação';}
}

async function renderAdmin(){
  if(currentProfile?.role!=='admin')return;
  const status=$('#reviewFilter')?.value||'Todos', q=($('#reviewSearch')?.value||'').toLowerCase();
  const statusValues={'Em análise':'pending','Aprovado':'approved','Rejeitado':'rejected','Correcções solicitadas':'corrections_requested'};
  let query=supabase.from('listings').select('*').order('created_at',{ascending:false});if(status!=='Todos')query=query.eq('status',statusValues[status]||status);
  const {data,error}=await query;if(error){console.error(error);$('#reviewRows').innerHTML='<tr><td colspan="6">Erro ao carregar candidaturas. Verifique as políticas RLS.</td></tr>';return;}
  const rows=(data||[]).filter(x=>[x.property_name,x.owner_name,x.neighborhood,x.municipality].join(' ').toLowerCase().includes(q));
  $('#reviewRows').innerHTML=rows.map(x=>`<tr><td><b>${esc(x.property_name)}</b><small class="table-sub">${esc(x.id.slice(0,8))}</small></td><td>${esc(x.owner_name)}<small class="table-sub">${esc(x.partner_type)}</small></td><td>${esc(x.neighborhood)}, ${esc(x.municipality)}</td><td>${new Date(x.created_at).toLocaleDateString('pt-PT')}</td><td><span class="review-status ${x.status==='approved'?'status-approved':x.status==='rejected'?'status-rejected':'status-pending'}">${statusLabel(x.status)}</span></td><td><button class="btn-review" data-supa-review="${esc(x.id)}">Analisar</button></td></tr>`).join('')||'<tr><td colspan="6">Não existem candidaturas para este filtro.</td></tr>';
  const counts=$('#admin .dashboard-grid .metric strong');if(counts.length>=4){counts[0].textContent=data?.filter(x=>x.status==='approved').length||0;counts[1].textContent=data?.filter(x=>x.status==='pending').length||0;counts[2].textContent='—';counts[3].textContent='—';}
}
function statusLabel(s){return ({pending:'Em análise',approved:'Aprovado',rejected:'Rejeitado',corrections_requested:'Correcções solicitadas'})[s]||s;}
async function reviewListing(id){
  const {data:x,error}=await supabase.from('listings').select('*').eq('id',id).single();if(error){toast(error.message);return;}
  const photos=(x.photo_urls||[]).map(p=>`<img src="${esc(p)}" alt="Fotografia do imóvel" style="width:110px;height:85px;object-fit:cover;border-radius:8px">`).join('');
  const fields=[['Alojamento',x.property_name],['Responsável',x.owner_name],['Email',x.contact_email],['Telefone',x.phone],['Tipo',x.property_type],['Localização',`${x.neighborhood}, ${x.municipality}, ${x.province}`],['Endereço',x.address],['Capacidade',x.capacity],['Quartos / WC',`${x.bedrooms} / ${x.bathrooms}`],['Preço por noite',`${Number(x.price_per_night).toLocaleString('pt-PT')} Kz`],['Confirmação',x.confirmation_mode],['Comodidades',(x.amenities||[]).join(', ')],['Descrição',x.description]];
  window.ikoraModal('Análise de candidatura',`<div class="review-detail-grid">${fields.map(([k,v])=>`<div><small>${esc(k)}</small><b>${esc(v)}</b></div>`).join('')}</div><div style="display:flex;gap:8px;flex-wrap:wrap">${photos}</div><label class="review-comment-label">Nota interna / motivo<textarea id="supaReviewNote" rows="3">${esc(x.review_note||'')}</textarea></label><div class="review-actions"><button class="btn-ghost" data-supa-decision="corrections_requested" data-id="${x.id}">Solicitar correcções</button><button class="reject" data-supa-decision="rejected" data-id="${x.id}">Rejeitar</button><button class="approve" data-supa-decision="approved" data-id="${x.id}">Aprovar e publicar</button></div>`);
  $('#modal').classList.add('wide-modal');
  document.querySelectorAll('[data-supa-decision]').forEach(b=>b.addEventListener('click',async()=>{
    const decision=b.dataset.supaDecision,note=$('#supaReviewNote').value.trim();
    if(decision!=='approved'&&!note){toast('Indique o motivo ou as correcções.');return;}
    const {error:updateError}=await supabase.from('listings').update({status:decision,review_note:note,reviewed_by:currentUser.id,reviewed_at:new Date().toISOString()}).eq('id',id);
    if(updateError){toast(updateError.message);return;}
    $('#modal').classList.remove('show','wide-modal');toast(`Estado actualizado: ${statusLabel(decision)}.`);await renderAdmin();await loadPublicListings();
  }));
}
