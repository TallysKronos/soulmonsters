(() => {
  const mons = window.SOULDEX;
  const byId = new Map(mons.map(mon => [mon.id, mon]));
  const labels = {bebe:'Bebê',crianca:'Criança',jovem:'Jovem',adulto:'Adulto',especial:'Especial'};
  const stageOrder = ['bebe','crianca','jovem','adulto','especial'];
  const esc = text => String(text).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
  const normalize = text => text.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
  const dex = document.getElementById('dex');
  const search = document.getElementById('dex-search');
  const stage = document.getElementById('dex-stage');
  const family = document.getElementById('dex-family');
  const count = document.getElementById('dex-count');
  const more = document.getElementById('expand-dex');
  const dialog = document.getElementById('soul-file');
  const file = document.getElementById('file-content');
  let element = 'todos';
  let limit = 6;
  stage.value = 'todos';
  [...new Set(mons.map(mon => mon.family))].sort((a,b)=>a.localeCompare(b,'pt-BR')).forEach(name => {
    family.add(new Option(name,name));
  });
  function render() {
    const query = normalize(search.value.trim());
    const filtered = mons.filter(mon => (element === 'todos' || mon.elementId === element) &&
      (stage.value === 'todos' || mon.stage === stage.value) &&
      (family.value === 'todos' || mon.family === family.value) &&
      (!query || normalize(`${mon.name} ${mon.family} ${mon.groups.map(g=>g.name).join(' ')}`).includes(query)));
    dex.classList.add('expanded');
    dex.innerHTML = filtered.slice(0,limit).map(mon => `<button type="button" class="card" data-mon="${esc(mon.id)}" style="--c:var(--el-${mon.elementId})" aria-label="Abrir ficha de ${esc(mon.name)}"><span class="face"><span class="top-row"><span>#${String(mon.number).padStart(3,'0')}</span><span>${labels[mon.stage]||esc(mon.stage)}</span></span><img src="${esc(mon.image)}" alt="" width="480" height="480" loading="lazy"><b>${esc(mon.name)}</b><small>${esc(mon.element)} <span aria-hidden="true">↗</span></small></span></button>`).join('');
    const visible = Math.min(limit,filtered.length);
    const families = new Set(filtered.map(mon=>mon.family)).size;
    count.textContent = `${visible} de ${filtered.length} ${filtered.length===1?'forma':'formas'} · ${families} ${families===1?'família':'famílias'}`;
    more.hidden = visible === filtered.length;
    more.textContent = 'Ver mais formas ＋';
    more.setAttribute('aria-expanded',String(limit>6));
    document.getElementById('dex-empty').hidden = filtered.length > 0;
  }
  function resetLimit() { limit=6; render(); }
  search.addEventListener('input',resetLimit);
  stage.addEventListener('change',resetLimit);
  family.addEventListener('change',resetLimit);
  document.querySelectorAll('.filters button').forEach(button => button.addEventListener('click',()=>{
    element=button.dataset.el;
    document.querySelectorAll('.filters button').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
    resetLimit();
  }));
  document.getElementById('dex-reset').addEventListener('click',()=>{
    search.value='';stage.value='todos';family.value='todos';element='todos';
    document.querySelectorAll('.filters button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.el==='todos')));
    resetLimit();
  });
  more.addEventListener('click',()=>{limit+=24;render();});
  const relatedButton = mon => `<button type="button" data-mon="${esc(mon.id)}">${esc(mon.name)} <span aria-hidden="true">↗</span></button>`;
  function showFile(id) {
    const mon=byId.get(id);
    if(!mon)return;
    const relatives=mons.filter(other=>other.family===mon.family);
    const parents=mon.from.map(id=>byId.get(id)).filter(Boolean);
    const next=relatives.filter(other=>other.from.includes(mon.id));
    file.innerHTML=`<div class="file-layout" style="--c:var(--el-${mon.elementId})"><div class="file-portrait"><span class="file-number">SOULDEX / #${String(mon.number).padStart(3,'0')}</span><img src="${esc(mon.image)}" alt="${esc(mon.name)}" width="480" height="480"><span class="file-element">${esc(mon.element)}</span></div><div class="file-info"><p class="eyebrow">Família ${esc(mon.family)}</p><h2 id="file-name" tabindex="-1">${esc(mon.name)}</h2><dl class="file-facts"><div><dt>Estágio</dt><dd>${labels[mon.stage]||esc(mon.stage)}</dd></div><div><dt>Elemento</dt><dd>${esc(mon.element)}</dd></div><div><dt>Família</dt><dd>${esc(mon.family)}</dd></div></dl>${mon.story?`<div class="file-story">${mon.story.split('\n\n').map(p=>`<p>${esc(p)}</p>`).join('')}</div>`:''}${mon.groups.length?`<div class="file-groups"><span>Grupos no catálogo</span>${mon.groups.map(g=>`<b>${esc(g.name)}</b>`).join('')}</div>`:''}${parents.length?`<div class="file-relations"><h3>Evolui de</h3>${parents.map(relatedButton).join('')}</div>`:''}${next.length?`<div class="file-relations"><h3>Pode evoluir para</h3>${next.map(relatedButton).join('')}</div>`:''}</div></div><div class="family-chart"><div class="family-title"><div><p class="eyebrow">Explore a linhagem</p><h3>Família ${esc(mon.family)}</h3></div><span>${relatives.length} formas</span></div>${stageOrder.filter(s=>relatives.some(r=>r.stage===s)).map(s=>`<div class="family-row"><h4>${labels[s]}</h4><div>${relatives.filter(r=>r.stage===s).map(r=>`<button type="button" class="family-node${r.id===id?' current':''}" data-mon="${esc(r.id)}"${r.id===id?' aria-current="true"':''}><img src="${esc(r.image)}" alt="" width="80" height="80" loading="lazy"><span>${esc(r.name)}</span></button>`).join('')}</div></div>`).join('')}</div>`;
    if(!dialog.open) {dialog.showModal();document.body.classList.add('file-open');}
    else {dialog.scrollTop=0;document.getElementById('file-name').focus({preventScroll:true});}
  }
  dex.addEventListener('click',event=>{const button=event.target.closest('[data-mon]');if(button)showFile(button.dataset.mon);});
  file.addEventListener('click',event=>{const button=event.target.closest('[data-mon]');if(button)showFile(button.dataset.mon);});
  document.querySelector('.file-close').addEventListener('click',()=>dialog.close());
  dialog.addEventListener('close',()=>document.body.classList.remove('file-open'));
  dialog.addEventListener('click',event=>{if(event.target===dialog){const box=dialog.getBoundingClientRect();if(event.clientX<box.left||event.clientX>box.right||event.clientY<box.top||event.clientY>box.bottom)dialog.close();}});
  render();

  const shorts={
    universo:{src:'video/trailer.mp4',poster:'video/capa-trailer-tech.jpg',title:'Soulmonsters em movimento',kind:'Short do universo'},
    mormaco:{src:'video/shorts/mormaco.mp4',poster:'video/shorts/mormaco.webp',title:'Mormaço · O despertar no lago',kind:'Cinematic · Animação 2D'},
    retalho:{src:'video/shorts/retalho.mp4',poster:'video/shorts/retalho.webp',title:'Retalho · Rosnado de ameaça',kind:'Cinematic · Animação 2D'}
  };
  const video=document.getElementById('trailer-video');
  const play=document.querySelector('.big-play');
  const duration=document.querySelector('.film-duration');
  let selected='universo';
  const format=seconds=>`${Math.floor(seconds/60)}:${String(Math.floor(seconds%60)).padStart(2,'0')}`;
  video.addEventListener('loadedmetadata',()=>{
    const item=shorts[selected];
    duration.textContent=`${item.title} · ${format(video.duration)} · ${item.kind}`;
    const time=document.querySelector(`[data-short="${selected}"] .short-time`);
    if(time)time.textContent=format(video.duration);
  });
  document.querySelectorAll('.short-card').forEach(button=>button.addEventListener('click',()=>{
    selected=button.dataset.short;
    const item=shorts[selected];
    video.pause();video.src=item.src;video.poster=item.poster;video.setAttribute('aria-label',item.title);video.load();
    duration.textContent=`${item.title} · ${item.kind}`;
    document.querySelectorAll('.short-card').forEach(b=>{const active=b===button;b.classList.toggle('selected',active);b.setAttribute('aria-pressed',String(active));b.querySelector('.short-action').textContent=active?'Em destaque ↑':'Assistir ao short ↗';});
    play.hidden=true;
    video.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:'center'});
    video.focus({preventScroll:true});
    video.play().catch(()=>{play.hidden=false;});
  }));
})();
