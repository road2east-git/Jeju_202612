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
  const groups = [];
  const byPlace = new Map();
  for(const p of list){
    const key = p.date + '|' + (p.place || '제주');
    if(!byPlace.has(key)){ const g = {date:p.date, place:p.place || '제주', items:[]}; byPlace.set(key, g); groups.push(g); }
    byPlace.get(key).items.push(p);
  }
  for(const g of groups){
    const section = document.createElement('section');
    section.className = 'place-group';
    const h = document.createElement('h2');
    h.className = 'place-title';
    h.innerHTML = `${escapeHtml(g.place)} <span class="place-date">${dateLabel(g.date)}</span> <span class="place-count">${g.items.length}장</span>`;
    section.appendChild(h);
    const grid = document.createElement('div');
    grid.className = 'place-gallery';
    for(const p of g.items){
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
      grid.appendChild(card);
    }
    section.appendChild(grid);
    gallery.appendChild(section);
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
