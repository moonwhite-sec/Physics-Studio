/* 首页：模型目录渲染、搜索、教材筛选 */
(function(){
  const catalog = document.getElementById('catalogList');
  const searchInput = document.getElementById('search');
  const countEl = document.getElementById('filterCount');
  let activeBook = 'all';

  function esc(s){return String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]))}

  function render(){
    const q = searchInput.value.trim().toLowerCase();
    const matches = window.MODEL_META.filter(m=>{
      const bookOk = activeBook==='all' || m.book===activeBook;
      const hay = [m.title,m.desc,m.section,m.tags.join(' '),m.icon].join(' ').toLowerCase();
      return bookOk && (!q || hay.indexOf(q)>=0);
    });
    countEl.textContent = `共 ${matches.length} 个模型`;
    document.getElementById('statModels').textContent = window.MODEL_META.filter(m=>m.ready).length;

    catalog.innerHTML = '';
    let totalBlocks = 0;
    let displayNo = 0; // 展示序号：从 01 开始连续编号
    window.CHAPTERS.forEach(group=>{
      if(activeBook!=='all' && group.key!==activeBook) return;
      const chList = group.chapters.map(ch=>{
        const models = matches.filter(m=>m.chapter===ch.id);
        if(!models.length) return '';
        totalBlocks++;
        displayNo++;
        const noLabel = String(displayNo).padStart(2,'0');
        const cards = models.map(m=>{
          const cls = m.ready ? 'model-card fade-up' : 'model-card coming';
          const inner = `
            <div class="mc-top">
              <div class="mc-icon">${m.icon}</div>
              <div class="mc-sec">${esc(m.section)}</div>
            </div>
            <div class="mc-title">${esc(m.title)}</div>
            <div class="mc-desc">${esc(m.desc)}</div>
            <div class="mc-tags">${m.tags.map(t=>`<span class="mc-tag">${esc(t)}</span>`).join('')}</div>
            ${m.ready?'<div class="mc-go">→</div>':'<div class="mc-go" style="opacity:.5">◌</div>'}`;
          return m.ready
            ? `<a class="${cls}" href="lab.html?model=${m.id}" style="animation-delay:${(totalBlocks*0.04)}s">${inner}</a>`
            : `<div class="${cls}" title="该模型正在建设中">${inner}</div>`;
        }).join('');
        return `<section class="chapter-block">
          <div class="chapter-head">
            <span class="chapter-no">${noLabel} /</span>
            <span class="chapter-name">${esc(ch.name)}</span>
            <span class="chapter-en">${esc(ch.en)}</span>
          </div>
          <div class="card-grid">${cards}</div>
        </section>`;
      }).join('');
      catalog.insertAdjacentHTML('beforeend', chList);
    });
    if(!totalBlocks){
      catalog.innerHTML = '<div class="empty">没有找到匹配的模型，换个关键词试试。</div>';
    }
  }

  document.getElementById('bookTabs').addEventListener('click',e=>{
    const btn = e.target.closest('.book-tab');
    if(!btn) return;
    document.querySelectorAll('.book-tab').forEach(b=>b.classList.remove('active'));
    btn.classList.add('active');
    activeBook = btn.dataset.book;
    render();
  });
  searchInput.addEventListener('input',render);

  const helpModal = document.getElementById('helpModal');
  const openHelp = ()=>{
    helpModal.classList.add('show');
    helpModal.setAttribute('aria-hidden','false');
    document.body.classList.add('modal-open');
  };
  const closeHelp = ()=>{
    helpModal.classList.remove('show');
    helpModal.setAttribute('aria-hidden','true');
    document.body.classList.remove('modal-open');
  };
  document.getElementById('helpBtn').onclick = (e)=>{e.preventDefault();openHelp()};
  document.getElementById('heroHelp').onclick = openHelp;
  document.getElementById('closeHelp').onclick = closeHelp;
  helpModal.onclick = e=>{ if(e.target===helpModal) closeHelp() };
  document.addEventListener('keydown',e=>{ if(e.key==='Escape'&&helpModal.classList.contains('show')) closeHelp() });

  render();
})();
