const gallery = document.getElementById('gallery');
let allPhotos = [];
let activeFilter = 'all';
let currentGroup = [];
let currentIndex = 0;

function dateLabel(d){
  const map = {'2026-12-12':'12/12 (토)','2026-12-13':'12/13 (일)','2026-12-14':'12/14 (월)','2026-12-15':'12/15 (화)'};
  return map[d] || d;
}
function escapeHtml(s){ return String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }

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
    const cover = g.items[0];
    const card = document.createElement('article');
    card.className = 'card group-card';
    const coverSrc = cover.type === 'video' ? (cover.poster || '') : cover.src;
    card.innerHTML = `
      <div class="cover-wrap">
        <img loading="lazy" src="${escapeHtml(coverSrc)}" alt="${escapeHtml(g.place)}">
        <span class="count-badge">${g.items.length}장</span>
      </div>
      <div class="card-body"><h3>${escapeHtml(g.place)}</h3>
      <p>눌러서 사진 ${g.items.length}장을 넘겨보세요</p>
      <div class="card-meta"><time>${dateLabel(g.date)}</time></div></div>`;
    card.addEventListener('click', () => openGroup(g.items, 0));
    gallery.appendChild(card);
  }
}

function openGroup(items, index){
  currentGroup = items;
  currentIndex = index;
  showCurrent();
  document.getElementById('lightbox').hidden = false;
}
function showCurrent(){
  const p = currentGroup[currentIndex];
  if(!p) return;
  const img = document.getElementById('lightboxImg');
  const video = document.getElementById('lightboxVideo');
  if(p.type === 'video'){
    img.hidden = true;
    video.hidden = false;
    video.poster = p.poster || '';
    if(video.getAttribute('src') !== p.src) video.src = p.src;
  }else{
    video.hidden = true;
    video.pause();
    img.hidden = false;
    img.src = p.src;
    img.alt = p.title || '';
  }
  document.getElementById('lightboxCaption').textContent =
    `${p.place || ''} ${currentIndex + 1} / ${currentGroup.length}, ${p.title || ''}${p.caption ? ', ' + p.caption : ''}`;
  document.getElementById('lightboxPrev').style.visibility = currentGroup.length > 1 ? 'visible' : 'hidden';
  document.getElementById('lightboxNext').style.visibility = currentGroup.length > 1 ? 'visible' : 'hidden';
}
function step(delta){
  if(currentGroup.length < 2) return;
  currentIndex = (currentIndex + delta + currentGroup.length) % currentGroup.length;
  showCurrent();
}
function closeLightbox(){
  document.getElementById('lightboxVideo').pause();
  document.getElementById('lightbox').hidden = true;
}
document.getElementById('lightboxClose').addEventListener('click', closeLightbox);
document.getElementById('lightboxPrev').addEventListener('click', e => { e.stopPropagation(); step(-1); });
document.getElementById('lightboxNext').addEventListener('click', e => { e.stopPropagation(); step(1); });
document.getElementById('lightbox').addEventListener('click', e => { if(e.target.id === 'lightbox') closeLightbox(); });
document.addEventListener('keydown', e => {
  if(document.getElementById('lightbox').hidden) return;
  if(e.key === 'ArrowLeft') step(-1);
  if(e.key === 'ArrowRight') step(1);
  if(e.key === 'Escape') closeLightbox();
});
let touchStartX = null;
const lb = document.getElementById('lightbox');
lb.addEventListener('touchstart', e => { touchStartX = e.changedTouches[0].clientX; }, {passive:true});
lb.addEventListener('touchend', e => {
  if(touchStartX === null) return;
  const dx = e.changedTouches[0].clientX - touchStartX;
  if(Math.abs(dx) > 40) step(dx < 0 ? 1 : -1);
  touchStartX = null;
}, {passive:true});

document.querySelectorAll('.chip').forEach(btn => btn.addEventListener('click', () => {
  document.querySelectorAll('.chip').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  activeFilter = btn.dataset.filter;
  render();
}));

async function init(){
  try{
    const res = await fetch('photos.json?v='+Date.now());
    allPhotos = await res.json();
  }catch{
    allPhotos = [];
  }
  render();
}
init();
