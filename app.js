const gallery = document.getElementById('gallery');
const statusEl = document.getElementById('uploadStatus');
const STORAGE_KEY = 'jeju202612-photos-v1';
let allPhotos = [];
let activeFilter = 'all';

function dateLabel(d){
  const map = {'2026-12-12':'12/12 (토)','2026-12-13':'12/13 (일)','2026-12-14':'12/14 (월)','2026-12-15':'12/15 (화)'};
  return map[d] || d;
}
function loadLocal(){
  try{ return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]'); }catch{ return []; }
}
function saveLocal(list){
  try{ localStorage.setItem(STORAGE_KEY, JSON.stringify(list)); }catch(e){
    statusEl.textContent = '브라우저 저장 공간이 부족해요. 사진 용량을 줄여서 다시 올려주세요.';
  }
}
function render(){
  const list = allPhotos.filter(p => activeFilter === 'all' || p.date === activeFilter);
  gallery.innerHTML = '';
  if(!list.length){
    gallery.innerHTML = '<p>아직 이 날짜의 사진이 없어요. 위에서 사진을 올려보세요.</p>';
    return;
  }
  for(const p of list){
    const card = document.createElement('article');
    card.className = 'card';
    card.dataset.id = p.id;
    const media = p.type === 'video'
      ? `<video controls loop muted playsinline preload="metadata" poster="${escapeHtml(p.poster || '')}" src="${escapeHtml(p.src)}"></video>`
      : `<img loading="lazy" src="${escapeHtml(p.src)}" alt="${escapeHtml(p.title || '')}">`;
    card.innerHTML = `${media}
      <div class="card-body"><h3>${escapeHtml(p.title || '제주')}</h3><p>${escapeHtml(p.caption || '')}</p>
      <div class="card-meta"><time>${dateLabel(p.date)}</time>${p.local ? '<button type="button" data-action="delete">삭제</button>' : ''}</div></div>`;
    const img = card.querySelector('img');
    if(img) img.addEventListener('click', () => openLightbox(p));
    const del = card.querySelector('[data-action="delete"]');
    if(del) del.addEventListener('click', () => deletePhoto(p.id));
    gallery.appendChild(card);
  }
}
function escapeHtml(s){ return String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
function openLightbox(p){
  const lb = document.getElementById('lightbox');
  document.getElementById('lightboxImg').src = p.src;
  document.getElementById('lightboxImg').alt = p.title || '';
  document.getElementById('lightboxCaption').textContent = `${p.title || ''}, ${dateLabel(p.date)}${p.caption ? ', ' + p.caption : ''}`;
  lb.hidden = false;
}
document.getElementById('lightboxClose').addEventListener('click', () => document.getElementById('lightbox').hidden = true);
document.getElementById('lightbox').addEventListener('click', e => { if(e.target.id === 'lightbox') e.currentTarget.hidden = true; });

document.querySelectorAll('.chip').forEach(btn => btn.addEventListener('click', () => {
  document.querySelectorAll('.chip').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  activeFilter = btn.dataset.filter;
  render();
}));

const dropzone = document.getElementById('dropzone');
const fileInput = document.getElementById('fileInput');
dropzone.addEventListener('click', e => { if(e.target.closest('select,input')) return; fileInput.click(); });
dropzone.addEventListener('keydown', e => { if(e.key === 'Enter' || e.key === ' '){ e.preventDefault(); fileInput.click(); }});
['dragover','dragenter'].forEach(ev => dropzone.addEventListener(ev, e => { e.preventDefault(); dropzone.classList.add('drag'); }));
['dragleave','drop'].forEach(ev => dropzone.addEventListener(ev, e => { e.preventDefault(); dropzone.classList.remove('drag'); }));
dropzone.addEventListener('drop', e => handleFiles(e.dataTransfer.files));
fileInput.addEventListener('change', e => { handleFiles(e.target.files); fileInput.value=''; });

async function handleFiles(files){
  const date = document.getElementById('uploadDate').value;
  const caption = document.getElementById('uploadCaption').value.trim();
  const images = [...files].filter(f => f.type.startsWith('image/'));
  if(!images.length){ statusEl.textContent = '이미지 파일을 선택해주세요.'; return; }
  let added = 0;
  for(const file of images){
    const dataUrl = await readAsDataUrl(file);
    const item = { id: 'local-' + Date.now() + '-' + added, src: dataUrl, title: file.name.replace(/\.[^.]+$/, ''), date, caption, local: true };
    allPhotos.unshift(item);
    added++;
  }
  const locals = allPhotos.filter(p => p.local);
  saveLocal(locals);
  statusEl.textContent = `${added}장을 갤러리에 추가했어요. 이 브라우저에서만 보여요. 모두에게 보이게 하려면 photos/ 폴더에 원본을 올려주세요.`;
  render();
}
function readAsDataUrl(file){
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(r.result);
    r.onerror = reject;
    r.readAsDataURL(file);
  });
}
function deletePhoto(id){
  allPhotos = allPhotos.filter(p => p.id !== id);
  saveLocal(allPhotos.filter(p => p.local));
  render();
}

async function init(){
  try{
    const res = await fetch('photos.json');
    const base = await res.json();
    allPhotos = base.map((p,i) => ({ id: 'base-' + i, ...p }));
  }catch{
    allPhotos = [];
  }
  allPhotos = [...loadLocal(), ...allPhotos];
  render();
}
init();
