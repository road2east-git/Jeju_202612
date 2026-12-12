const gallery = document.getElementById('gallery');
let allPhotos = [];
let activeFilter = 'all';

function dateLabel(d){
  const map = {'2026-12-12':'12/12 (토)','2026-12-13':'12/13 (일)','2026-12-14':'12/14 (월)','2026-12-15':'12/15 (화)'};
  return map[d] || d;
}
function render(){
  const list = allPhotos.filter(p => activeFilter === 'all' || p.date === activeFilter);
  gallery.innerHTML = '';
  if(!list.length){
    gallery.innerHTML = '<p>아직 이 날짜의 사진이 없어요.</p>';
    return;
  }
  for(const p of list){
    const card = document.createElement('article');
    card.className = 'card';
    const media = p.type === 'video'
      ? `<video controls loop muted playsinline preload="metadata" poster="${escapeHtml(p.poster || '')}" src="${escapeHtml(p.src)}"></video>`
      : `<img loading="lazy" src="${escapeHtml(p.src)}" alt="${escapeHtml(p.title || '')}">`;
    card.innerHTML = `${media}
      <div class="card-body"><h3>${escapeHtml(p.title || '제주')}</h3><p>${escapeHtml(p.caption || '')}</p>
      <div class="card-meta"><time>${dateLabel(p.date)}</time></div></div>`;
    const img = card.querySelector('img');
    if(img) img.addEventListener('click', () => openLightbox(p));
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

async function init(){
  try{
    const res = await fetch('photos.json');
    allPhotos = await res.json();
  }catch{
    allPhotos = [];
  }
  render();
}
init();
