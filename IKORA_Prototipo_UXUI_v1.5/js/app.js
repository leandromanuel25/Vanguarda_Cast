// ÍKORA — catálogo demonstrativo com 12 alojamentos fictícios.
// Fotografias são de destinos reais em Angola e NÃO representam os imóveis anunciados.
// As imagens são carregadas online a partir de fotografias Pexels de uso gratuito.
const photoSources={
 luanda:'https://images.pexels.com/photos/7909269/pexels-photo-7909269.jpeg?auto=compress&cs=tinysrgb&w=1200',
 luandaBay:'https://images.pexels.com/photos/16094813/pexels-photo-16094813.jpeg?auto=compress&cs=tinysrgb&w=1200',
 ilha:'https://images.pexels.com/photos/2291074/pexels-photo-2291074.jpeg?auto=compress&cs=tinysrgb&w=1200',
 costa:'https://images.pexels.com/photos/4564065/pexels-photo-4564065.jpeg?auto=compress&cs=tinysrgb&w=1200'
};
const listings=[
 {name:'Apartamento Baía Serena',type:'Apartamento',category:'Casa turística',city:'Ingombota, Luanda',area:'Luanda',capacity:2,price:42000,photo:'luanda',description:'Exemplo de apartamento urbano para estadias curtas na zona central de Luanda.'},
 {name:'Residência Kinaxixi',type:'Apartamento',category:'Casa turística',city:'Kinaxixi, Luanda',area:'Luanda',capacity:3,price:48000,photo:'luandaBay',description:'Exemplo de alojamento demonstrativo numa zona central da cidade.'},
 {name:'Casa Cidade Alta',type:'Casa',category:'Casa turística',city:'Cidade Alta, Luanda',area:'Luanda',capacity:5,price:68000,photo:'luanda',description:'Exemplo de casa para famílias ou pequenos grupos.'},
 {name:'Estadia Miramar',type:'Apartamento',category:'Casa turística',city:'Miramar, Luanda',area:'Luanda',capacity:2,price:52000,photo:'luandaBay',description:'Exemplo de apartamento demonstrativo na zona de Miramar.'},
 {name:'Refúgio Talatona',type:'Vivenda',category:'Casa turística',city:'Talatona, Luanda',area:'Talatona',capacity:6,price:95000,photo:'luandaBay',description:'Exemplo de vivenda familiar na zona de Talatona.'},
 {name:'Apartamento Luanda Sul',type:'Apartamento',category:'Casa turística',city:'Luanda Sul, Talatona',area:'Talatona',capacity:4,price:62000,photo:'luanda',description:'Exemplo de apartamento para estadias de trabalho ou lazer.'},
 {name:'Casa Jardim de Talatona',type:'Casa',category:'Casa turística',city:'Talatona, Luanda',area:'Talatona',capacity:5,price:78000,photo:'luandaBay',description:'Exemplo de casa demonstrativa com espaço para família.'},
 {name:'Suite Ilha do Cabo',type:'Hotel',category:'Hotel demonstrativo',city:'Ilha do Cabo, Luanda',area:'Ilha do Cabo',capacity:2,price:75000,photo:'costa',description:'Exemplo de unidade hoteleira demonstrativa junto à zona costeira.'},
 {name:'Casa Praia do Cabo',type:'Casa',category:'Casa turística',city:'Ilha do Cabo, Luanda',area:'Ilha do Cabo',capacity:4,price:88000,photo:'costa',description:'Exemplo de casa demonstrativa para estadias de lazer.'},
 {name:'Alojamento Mar & Cidade',type:'Apartamento',category:'Casa turística',city:'Ilha do Cabo, Luanda',area:'Ilha do Cabo',capacity:3,price:59000,photo:'ilha',description:'Exemplo de apartamento para visitantes da zona costeira.'},
 {name:'Casa Areia do Mussulo',type:'Casa',category:'Casa turística',city:'Ilha do Mussulo, Belas',area:'Mussulo',capacity:6,price:105000,photo:'ilha',description:'Exemplo de casa de férias na zona do Mussulo.'},
 {name:'Refúgio da Restinga',type:'Hotel',category:'Hotel demonstrativo',city:'Ilha do Mussulo, Belas',area:'Mussulo',capacity:2,price:92000,photo:'costa',description:'Exemplo de alojamento turístico demonstrativo no Mussulo.'}
];
const properties=listings.filter(p=>p.category==='Casa turística');
const hotels=listings.filter(p=>p.category==='Hotel demonstrativo');
const $=s=>document.querySelector(s);
function toast(msg){const t=$('#toast');t.textContent=msg;t.classList.add('show');setTimeout(()=>t.classList.remove('show'),2600)}
function page(id){document.querySelectorAll('.page').forEach(p=>p.classList.toggle('active',p.id===id));document.querySelectorAll('.main-nav button').forEach(b=>b.classList.toggle('selected',b.dataset.page===id));window.scrollTo({top:0,behavior:'smooth'});$('.main-nav').classList.remove('open')}
document.addEventListener('click',e=>{const b=e.target.closest('[data-page]');if(b){e.preventDefault();page(b.dataset.page)}});
function card(p){const src=photoSources[p.photo]||photoSources.luanda;return `<article class="listing-card"><div class="listing-photo" style="background-image:url('${src}')"><span>${p.category}</span><small class="demo-photo-label">Imagem do destino</small></div><div class="listing-body"><h3>${p.name}</h3><p>⌖ ${p.city} · ${p.capacity} hóspedes</p><div class="listing-meta"><span class="price">${p.price.toLocaleString('pt-PT')} Kz <small>/ noite · fictício</small></span><button class="text-link detail" data-name="${p.name}">Ver detalhes →</button></div></div></article>`}
function render(){ $('#featuredListings').innerHTML=listings.slice(0,3).map(card).join('');$('#allListings').innerHTML=properties.map(card).join('');$('#hotelListings').innerHTML=hotels.map(card).join('');$('#resultCount').textContent=`${properties.length} casas/apartamentos demonstrativos`; }
render();
function modal(title,body){$('#modalContent').innerHTML=`<span class="eyebrow">ÍKORA · DEMONSTRAÇÃO</span><h2>${title}</h2>${body}`;$('#modal').classList.add('show')}
$('#closeModal').onclick=()=>$('#modal').classList.remove('show');$('#modal').addEventListener('click',e=>{if(e.target.id==='modal')$('#modal').classList.remove('show')});
document.addEventListener('click',e=>{const detail=e.target.closest('.detail');if(detail){const p=listings.find(x=>x.name===detail.dataset.name);modal(p.name,`<p>${p.description}</p><p><b>Localização:</b> ${p.city}<br><b>Capacidade:</b> ${p.capacity} hóspedes<br><b>Preço demonstrativo:</b> ${p.price.toLocaleString('pt-PT')} Kz / noite</p><div class="demo-warning">Este alojamento, o preço e a disponibilidade são fictícios. A fotografia mostra o destino/região e não o imóvel. Não é possível efectuar uma reserva real.</div><button class="btn-primary" onclick="toast('Reserva indisponível nesta demonstração')">Consultar disponibilidade</button>`)}
 const req=e.target.closest('.request-service');if(req)modal('Solicitar '+req.dataset.service,`<p>Indique as informações para o pedido de serviço.</p><label>Data<input type="date" style="display:block;padding:10px;margin:8px 0;border:1px solid #ddd;width:100%"></label><label>Local<input placeholder="Local de recolha ou serviço" style="display:block;padding:10px;margin:8px 0;border:1px solid #ddd;width:100%"></label><button class="btn-primary" onclick="toast('Pedido de demonstração registado');document.querySelector('#modal').classList.remove('show')">Enviar pedido (teste)</button>`)});
$('#homeSearch').onclick=()=>{$('#filterDestination').value=$('#homeDestination').value;page('homes');applyFilters()};
document.querySelectorAll('.destination').forEach(b=>b.onclick=()=>{$('#filterDestination').value=b.dataset.destination;page('homes');applyFilters()});
function applyFilters(){const d=$('#filterDestination').value.toLowerCase(),type=$('#filterType').value,cap=+$('#filterCapacity').value,price=+$('#filterPrice').value;const filtered=properties.filter(p=>(!d||p.city.toLowerCase().includes(d)||p.area.toLowerCase().includes(d))&&(!type||p.type===type)&&p.capacity>=cap&&p.price<=price);$('#allListings').innerHTML=filtered.map(card).join('')||'<p>Não encontrámos alojamentos com estes filtros. Experimente alterar a pesquisa.</p>';$('#resultCount').textContent=`${filtered.length} alojamento(s) de demonstração`;}
$('#applyFilters').onclick=applyFilters;
$('#hotelSearch').onclick=()=>{const d=$('#hotelDestination').value.toLowerCase();const f=hotels.filter(h=>!d||h.city.toLowerCase().includes(d)||h.area.toLowerCase().includes(d));$('#hotelListings').innerHTML=f.map(card).join('')||'<p>Não encontrámos hotéis para este destino.</p>'};
$('#loginForm').onsubmit=e=>{e.preventDefault();toast('Autenticação ainda não está activa neste protótipo')};
$('#registerDemo').onclick=()=>modal('Criar conta ÍKORA','<p>O registo será implementado na fase de desenvolvimento funcional.</p><button class="btn-primary" onclick="document.querySelector(\'#modal\').classList.remove(\'show\')">Compreendi</button>');
$('#submitListing').onclick=()=>{
 $('#modal').classList.add('wide-modal');
 modal('Cadastrar alojamento', `
 <p>Preencha os dados do imóvel. A submissão ficará com o estado <b>Em análise</b> até a equipa ÍKORA tomar uma decisão.</p>
 <form id="propertyForm" class="property-form">
  <div class="form-section-title">1. Dados do responsável</div>
  <div class="form-grid"><label>Nome completo *<input name="owner" required placeholder="Nome do proprietário ou representante"></label><label>Email *<input name="email" type="email" required placeholder="email@exemplo.com"></label><label>Telefone / WhatsApp *<input name="phone" required placeholder="+244 9xx xxx xxx"></label><label>Tipo de parceiro *<select name="partner" required><option value="">Seleccionar</option><option>Proprietário</option><option>Hotel / unidade hoteleira</option><option>Gestor autorizado</option></select></label></div>
  <div class="form-section-title">2. Identificação do alojamento</div>
  <div class="form-grid"><label>Nome do alojamento *<input name="property" required placeholder="Ex.: Apartamento Baía"></label><label>Tipo de alojamento *<select name="type" required><option value="">Seleccionar</option><option>Apartamento</option><option>Casa</option><option>Vivenda</option><option>Quarto</option><option>Hotel</option><option>Resort / alojamento turístico</option></select></label><label>Província *<select name="province" required><option value="Luanda">Luanda</option><option>Bengo</option><option>Outra</option></select></label><label>Município *<input name="municipality" required placeholder="Ex.: Ingombota, Belas, Talatona"></label><label class="span-2">Bairro / zona *<input name="neighborhood" required placeholder="Ex.: Ilha do Cabo, Mussulo, Miramar"></label><label class="span-2">Endereço ou ponto de referência *<input name="address" required placeholder="Rua, edifício ou referência próxima"></label></div>
  <div class="form-section-title">3. Características e preço</div>
  <div class="form-grid"><label>Capacidade máxima *<input name="capacity" type="number" min="1" max="100" required placeholder="Ex.: 4"></label><label>Número de quartos<input name="bedrooms" type="number" min="0" max="100" placeholder="Ex.: 2"></label><label>Número de casas de banho<input name="bathrooms" type="number" min="0" max="100" placeholder="Ex.: 1"></label><label>Preço por noite (Kz) *<input name="price" type="number" min="1" required placeholder="Ex.: 45000"></label><label>Modelo de confirmação *<select name="confirmation" required><option value="">Seleccionar</option><option>Automática</option><option>Manual pelo parceiro</option></select></label><label>Disponibilidade inicial<select name="availability"><option>A confirmar</option><option>Disponível</option><option>Indisponível</option></select></label></div>
  <label class="full-label">Descrição do alojamento *<textarea name="description" rows="4" required placeholder="Descreva o espaço, as condições e o que o hóspede deve saber."></textarea></label>
  <div class="form-section-title">4. Comodidades</div><div class="amenity-grid">${['Wi-Fi','Ar condicionado','Cozinha equipada','Estacionamento','Piscina','Pequeno-almoço','Gerador / energia alternativa','Água disponível','Segurança','TV'].map(x=>`<label class="check-label"><input type="checkbox" name="amenities" value="${x}"> ${x}</label>`).join('')}</div>
  <div class="form-section-title">5. Fotografias</div><label class="upload-box"> <b>Adicionar fotografias do imóvel *</b><span>Seleccione imagens reais do alojamento. Máximo 8 fotografias, JPG ou PNG.</span><input id="propertyPhotos" name="photos" type="file" accept="image/jpeg,image/png,image/webp" multiple required></label><div id="photoPreview" class="photo-preview"></div>
  <label class="consent-line"><input type="checkbox" name="authorization" required> Confirmo que tenho autorização para anunciar este imóvel e utilizar as fotografias submetidas.</label>
  <div class="demo-warning">A submissão não publica automaticamente o alojamento. A ÍKORA poderá solicitar documentos ou informações adicionais antes da aprovação. Nesta demonstração, as fotografias são apenas pré-visualizadas e não são enviadas para um servidor.</div>
  <div class="form-actions"><button type="button" class="btn-ghost" id="cancelProperty">Cancelar</button><button type="submit" class="btn-primary">Enviar para aprovação</button></div>
 </form>`);
};
$('#modal').classList.remove('wide-modal');
document.addEventListener('change',e=>{if(e.target.id==='propertyPhotos'){const files=[...e.target.files];const preview=$('#photoPreview');if(files.length>8){toast('Pode seleccionar no máximo 8 fotografias.');e.target.value='';preview.innerHTML='';return;}preview.innerHTML=files.map(f=>`<div class="preview-thumb"><img src="${URL.createObjectURL(f)}" alt="Pré-visualização"><small>${f.name}</small></div>`).join('')}});
document.addEventListener('click',e=>{if(e.target.id==='cancelProperty'){$('#modal').classList.remove('show','wide-modal')}});
document.addEventListener('submit',e=>{if(e.target.id!=='propertyForm')return;e.preventDefault();const form=e.target;const fd=new FormData(form);const data=Object.fromEntries(fd.entries());data.amenities=fd.getAll('amenities');data.id='IK-'+Date.now();data.status='Em análise';data.submittedAt=new Date().toLocaleString('pt-PT');data.photoNames=[...($('#propertyPhotos').files||[])].map(f=>f.name);const saved=JSON.parse(localStorage.getItem('ikora_submissions')||'[]');saved.push(data);localStorage.setItem('ikora_submissions',JSON.stringify(saved));const row=document.createElement('tr');row.innerHTML=`<td>${escapeHTML(data.property)}</td><td>${escapeHTML(data.owner)}</td><td>${escapeHTML(data.neighborhood)}, ${escapeHTML(data.municipality)}</td><td><span class="demo-tag">Em análise</span></td><td><span class="form-note">Nova submissão</span></td>`;$('#approvalRows').prepend(row);$('#modal').classList.remove('show','wide-modal');renderReviews();toast('Submissão guardada neste navegador. Aguarda análise da ÍKORA.');});
function escapeHTML(v){return String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}


const demoApprovals=[
 {id:'DEMO-001',property:'Vivenda Sol Nascente',owner:'Proprietário A',partner:'Proprietário',email:'parceiro1@exemplo.ao',phone:'+244 900 000 001',municipality:'Talatona',neighborhood:'Talatona',address:'Referência demonstrativa',type:'Vivenda',capacity:'6',bedrooms:'3',bathrooms:'2',price:'95000',confirmation:'Manual pelo parceiro',availability:'A confirmar',description:'Candidatura fictícia para demonstração do processo de revisão.',amenities:['Estacionamento','Segurança'],photoNames:[],status:'Em análise',submittedAt:'Demonstração'},
 {id:'DEMO-002',property:'Apartamento Central',owner:'Proprietário B',partner:'Proprietário',email:'parceiro2@exemplo.ao',phone:'+244 900 000 002',municipality:'Luanda',neighborhood:'Maianga',address:'Referência demonstrativa',type:'Apartamento',capacity:'3',bedrooms:'2',bathrooms:'1',price:'52000',confirmation:'Automática',availability:'A confirmar',description:'Candidatura fictícia para demonstração do processo de revisão.',amenities:['Wi-Fi','Ar condicionado'],photoNames:[],status:'Em análise',submittedAt:'Demonstração'},
 {id:'DEMO-003',property:'Hotel Vista Mar',owner:'Hotel parceiro',partner:'Hotel / unidade hoteleira',email:'hotel@exemplo.ao',phone:'+244 900 000 003',municipality:'Luanda',neighborhood:'Baixa',address:'Referência demonstrativa',type:'Hotel',capacity:'2',bedrooms:'1',bathrooms:'1',price:'85000',confirmation:'Automática',availability:'A confirmar',description:'Candidatura fictícia para demonstração do processo de revisão.',amenities:['Pequeno-almoço','Piscina'],photoNames:[],status:'Em análise',submittedAt:'Demonstração'},
 {id:'DEMO-004',property:'Casa do Miradouro',owner:'Proprietário C',partner:'Proprietário',email:'parceiro3@exemplo.ao',phone:'+244 900 000 004',municipality:'Luanda',neighborhood:'Miramar',address:'Referência demonstrativa',type:'Casa',capacity:'5',bedrooms:'3',bathrooms:'2',price:'78000',confirmation:'Manual pelo parceiro',availability:'A confirmar',description:'Candidatura fictícia para demonstração do processo de revisão.',amenities:['Cozinha equipada','Água disponível'],photoNames:[],status:'Em análise',submittedAt:'Demonstração'}
];
const STORE_KEY='ikora_submissions';
function getSubmissions(){try{return JSON.parse(localStorage.getItem(STORE_KEY)||'[]')}catch(_){return []}}
function setSubmissions(rows){localStorage.setItem(STORE_KEY,JSON.stringify(rows))}
function allReviews(){return [...getSubmissions(),...demoApprovals]}
function statusClass(s){return s==='Aprovado'?'status-approved':s==='Rejeitado'?'status-rejected':s==='Correcções solicitadas'?'status-changes':'status-pending'}
function renderReviews(){
 const filter=$('#reviewFilter')?.value||'Todos', q=($('#reviewSearch')?.value||'').toLowerCase();
 const rows=allReviews().filter(x=>(filter==='Todos'||x.status===filter)&&[x.property,x.owner,x.neighborhood,x.municipality].join(' ').toLowerCase().includes(q));
 $('#reviewRows').innerHTML=rows.map(x=>`<tr><td><b>${escapeHTML(x.property)}</b><small class="table-sub">${escapeHTML(x.id)}</small></td><td>${escapeHTML(x.owner)}<small class="table-sub">${escapeHTML(x.partner||'Parceiro')}</small></td><td>${escapeHTML(x.neighborhood)}, ${escapeHTML(x.municipality)}</td><td>${escapeHTML(x.submittedAt||'—')}</td><td><span class="review-status ${statusClass(x.status)}">${escapeHTML(x.status)}</span></td><td><button class="btn-review" data-review="${escapeHTML(x.id)}">Analisar</button></td></tr>`).join('')||'<tr><td colspan="6">Não existem candidaturas para este filtro.</td></tr>';
 const pending=allReviews().filter(x=>x.status==='Em análise').length;
 const metrics=$('#admin .dashboard-grid');
 if(metrics){const vals=metrics.querySelectorAll('.metric strong');if(vals[1])vals[1].textContent=pending;if(vals[0])vals[0].textContent=allReviews().length;}
}
function getReview(id){return allReviews().find(x=>x.id===id)}
function saveReview(id,patch){const rows=getSubmissions();const i=rows.findIndex(x=>x.id===id);if(i>=0){rows[i]={...rows[i],...patch,updatedAt:new Date().toLocaleString('pt-PT')};setSubmissions(rows)}else{const d=demoApprovals.find(x=>x.id===id);if(d)Object.assign(d,patch)}renderReviews()}
if(!window.IKORA_SUPABASE_MODE)$('#reviewFilter')?.addEventListener('change',renderReviews);
if(!window.IKORA_SUPABASE_MODE)$('#reviewSearch')?.addEventListener('input',renderReviews);
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-review]');if(!b)return;
 const x=getReview(b.dataset.review);if(!x)return;
 const details=[['Identificação',x.property],['Código',x.id],['Responsável',x.owner],['Tipo de parceiro',x.partner],['Email',x.email],['Telefone',x.phone],['Tipo de alojamento',x.type],['Localização',`${x.neighborhood}, ${x.municipality}`],['Endereço / referência',x.address],['Capacidade',x.capacity],['Quartos / casas de banho',`${x.bedrooms||'—'} / ${x.bathrooms||'—'}`],['Preço por noite',`${x.price||'—'} Kz`],['Confirmação',x.confirmation],['Disponibilidade',x.availability],['Comodidades',(x.amenities||[]).join(', ')||'Não indicadas'],['Fotografias',(x.photoNames||[]).join(', ')||'Nenhum ficheiro persistido nesta demonstração'],['Descrição',x.description],['Data de submissão',x.submittedAt]];
 modal('Análise de candidatura',`<div class="review-detail-grid">${details.map(([k,v])=>`<div><small>${escapeHTML(k)}</small><b>${escapeHTML(v||'—')}</b></div>`).join('')}</div><label class="review-comment-label">Nota interna / motivo da decisão<textarea id="reviewNote" rows="3" placeholder="Registe o motivo da aprovação, rejeição ou correcção...">${escapeHTML(x.reviewNote||'')}</textarea></label><div class="review-actions"><button class="btn-ghost" data-decision="Correcções solicitadas" data-id="${escapeHTML(x.id)}">Solicitar correcções</button><button class="reject" data-decision="Rejeitado" data-id="${escapeHTML(x.id)}">Rejeitar</button><button class="approve" data-decision="Aprovado" data-id="${escapeHTML(x.id)}">Aprovar</button></div><p class="demo-warning">A aprovação nesta versão é apenas um registo de demonstração. Não publica o alojamento no site nem valida documentos.</p>`);
 $('#modal').classList.add('wide-modal');
});
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-decision]');if(!b)return;
 const note=$('#reviewNote')?.value.trim()||'';
 if((b.dataset.decision==='Rejeitado'||b.dataset.decision==='Correcções solicitadas')&&!note){toast('Registe o motivo ou as correcções antes de continuar.');return}
 saveReview(b.dataset.id,{status:b.dataset.decision,reviewNote:note});
 $('#modal').classList.remove('show','wide-modal');toast(`Estado actualizado: ${b.dataset.decision}.`);
});
if(!window.IKORA_SUPABASE_MODE)renderReviews();
window.ikoraPage=page;window.ikoraToast=toast;window.ikoraModal=modal;
$('#mobileMenu').onclick=()=>$('.main-nav').classList.toggle('open');
