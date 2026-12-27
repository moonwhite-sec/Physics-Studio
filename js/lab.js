/* ============================================================
   演示工作台控制器
   ============================================================ */
(function(){
'use strict';
const $=id=>document.getElementById(id);
const M=window.PM;
const isTouchDevice=navigator.maxTouchPoints>0||!!(window.matchMedia&&window.matchMedia('(pointer: coarse)').matches);
if(isTouchDevice)document.body.classList.add('touch-ui');

/* ---------- KaTeX 公式渲染 ---------- */
// 数据属性转义
function eqAttr(s){return String(s).replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;')}
// 把模型里的"可读公式"转成 LaTeX（保留已写成 $...$ 的原样）
function toLatex(eq){
  if(/^\s*\$/.test(eq)) return eq.replace(/^\s*\$|\$\s*$/g,'');
  let s=String(eq);
  // 已写成 LaTeX（含反斜杠命令）：给常见命令补尾随空格，避免粘连
  if(s.indexOf('\\')>=0) return s
    .replace(/\\(cdot|sum|times|div|neq|leq|geq|pi|theta|alpha|beta|gamma|omega|mu|Delta|varepsilon|to|infty|circ|Rightarrow|uparrow|downarrow|approx|mathrm|text|sqrt|frac)(?=[a-zA-Z])/g,'\\$1 ');
  // 中文描述性公式（无数学结构）跳过渲染
  if(/[\u4e00-\u9fa5]/.test(s) && !/[=√²_]/.test(s)) return null;
  // 组合箭头：v⃗合 → \vec{v}_{\text{合}}（原实现映射成未闭合的 \vec{ 会报错）
  s=s.replace(/([a-zA-Z])\u20d7([\u4e00-\u9fa5]*)/g,(m,ch,cn)=>'\\vec{'+ch+'}'+(cn?'_{\\text{'+cn+'}}':''));
  const sub={'₀':'_0','₁':'_1','₂':'_2','₃':'_3','₄':'_4','₅':'_5',
    'ₐ':'_a','ᵦ':'_b','ᶜ':'_c','ₘ':'_m','ₙ':'_n'};
  const sup={'²':'^2','³':'^3','⁰':'^0','⁴':'^4','⁻':'^-'};
  Object.keys(sub).forEach(k=>{s=s.split(k).join(sub[k])});
  Object.keys(sup).forEach(k=>{s=s.split(k).join(sup[k])});
  // 关键：LaTeX 命令本身带一个尾随空格，避免与后续字母粘连成不存在的命令
  // （如 \cdotcos、\sumFx 会被 KaTeX 当成单个命令而报错）。
  const sym={'√':'\\sqrt ','×':'\\times ','·':'\\cdot ','÷':'\\div ','≠':'\\neq ',
    '≤':'\\leq ','≥':'\\geq ','π':'\\pi ','θ':'\\theta ','α':'\\alpha ','β':'\\beta ',
    'γ':'\\gamma ','ω':'\\omega ','μ':'\\mu ','Δ':'\\Delta ','Σ':'\\sum ','ε':'\\varepsilon ',
    '→':'\\to ','∞':'\\infty ','°':'^\\circ ','½':'\\frac{1}{2}','⅓':'\\frac{1}{3}','¼':'\\frac{1}{4}'};
  Object.keys(sym).forEach(k=>{s=s.split(k).join(sym[k])});
  // √ 根号参数加工：√(...)、√(...) 或 √x（√ 映射为 "\sqrt " 带空格）
  s=s.replace(/\\sqrt\s*\(([^)]*)\)/g,'\\sqrt{$1}');
  s=s.replace(/\\sqrt\s*\[([^\]]*)\]\s*\(([^)]*)\)/g,'\\sqrt[$1]{$2}');
  // 去掉 \sqrt 后多余空格（如 \sqrt {GM} → \sqrt{GM}）
  s=s.replace(/\\sqrt\s+/, '\\sqrt');
  // 分数 a/b（简单形式，仅在含斜杠的数学片段）
  s=s.replace(/\b([0-9]+)\/([0-9]+)\b/g,'\\frac{$1}{$2}');
  // 括号规范：方括号用于 √[..] 已处理，其余保留
  // 转义百分号
  s=s.replace(/%/g,'\\%');
  return s;
}
function renderTeX(root){
  if(!window.katex||!root)return;
  root.querySelectorAll('[data-eq]').forEach(el=>{
    if(el.dataset.done)return;
    const tex=toLatex(el.getAttribute('data-eq'));el.dataset.done='1';
    if(tex===null){el.textContent=el.getAttribute('data-eq');return}
    try{katex.render(tex,el,{throwOnError:false,displayMode:false})}catch(e){el.textContent=el.getAttribute('data-eq')}
  });
}

/* 读取模型 */
const qs=new URLSearchParams(location.search);
const modelId=qs.get('model')||'horizontal-projectile';
let model=null;
function boot(){
  model=(window.MODELS||{})[modelId];
  const meta=window.MODEL_MAP[modelId]||{
    title:modelId,icon:'⚛️',section:'课堂演示'
  };
  $('modelTitle').textContent=model?model.title:meta.title;
  $('modelIcon').textContent=meta.icon||'⚛️';
  $('modelSection').textContent=meta.section||'';
  document.title=(model?model.title:meta.title)+' · 物理演示台';

  if(!model){
    $('canvasHint').innerHTML='<div class="ov-line">该模型尚未实现，请返回模型库选择其他模型。</div>';
    return;
  }
  initModel();
}

/* 运行时上下文 */
let ctx;
function initModel(){
  ctx={
    p:{},targetP:{},t:0,s:{},v:{},caseId:'',
    playing:false,speed:1,graphType:'',graphVars:{},
    graphZoom:1,savedTrails:[],_dirty:true,
  };
  // 参数
  (model.params||[]).forEach(p=>{ctx.p[p.key]=p.default;ctx.targetP[p.key]=p.default});
  // 显示选项
  (model.toggles||[]).forEach(t=>ctx.v[t.key]=!!t.default);
  // 图像变量
  (model.graphVars||[]).forEach(v=>ctx.graphVars[v.key]=v.default!==false);
  // 情形
  if(model.cases&&model.cases.length) ctx.caseId=model.cases[0].id;
  // 图像类型
  if(model.graphTypes&&model.graphTypes.length) ctx.graphType=model.graphTypes[0].id;

  if(model.init) model.init(ctx);
  buildUI();
  bindEvents();
  applyPreset(0,true);
  resetTime();
  requestAnimationFrame(loop);
}

/* ---------- 构建 UI ---------- */
function buildUI(){
  // 预设
  const ps=model.presets||[];
  const sel=$('presetSelect');
  sel.innerHTML=ps.length?ps.map((p,i)=>`<option value="${i}">${p.name}</option>`).join(''):'<option value="">默认</option>';
  sel.style.display=ps.length?'':'none';

  // 情形
  const cases=model.cases||[];
  $('casesSec').style.display=cases.length?'':'none';
  $('caseTabs').innerHTML=cases.map(c=>`<button class="case-tab" data-case="${c.id}">${c.label}</button>`).join('');
  syncCaseTabs();

  // 参数
  $('paramList').innerHTML=(model.params||[]).map(p=>{
    const dampOn=(p.damping&&p.damping.length)?'':'';
    return `<div class="param-row" data-param="${p.key}">
      <div class="param-head"><span class="param-label">${p.label}</span>
        <span class="param-value" id="pv-${p.key}"></span></div>
      <input type="range" class="range" id="pr-${p.key}" min="${p.min}" max="${p.max}" step="${p.step}" value="${p.default}">
      ${dampOn?`<div class="param-damping" id="pd-${p.key}">⌁ 临界值附近已启用阻尼，便于精确调节</div>`:''}
    </div>`;
  }).join('');

  // 显示选项
  $('toggleList').innerHTML=(model.toggles||[]).map(t=>
    `<label class="checkbox"><input type="checkbox" id="tg-${t.key}" ${t.default?'checked':''}><span class="box"></span><span>${t.label}</span></label>`
  ).join('');

  // 图像类型
  const gt=model.graphTypes||[];
  $('graphType').innerHTML=gt.map(g=>`<option value="${g.id}">${g.label}</option>`).join('');
  $('graphType').style.display=gt.length>1?'':'none';

  // 图像曲线勾选
  $('graphToggles').innerHTML=(model.graphVars||[]).map(v=>
    `<label class="checkbox"><input type="checkbox" id="gv-${v.key}" ${v.default!==false?'checked':''}><span class="box"></span><span style="color:${v.color}">${v.label}</span></label>`
  ).join('');

  // 图例
  $('graphLegend').innerHTML=(model.graphVars||[]).filter(v=>ctx.graphVars[v.key]).map(v=>
    `<span class="lg"><i style="background:${v.color}"></i>${v.label}</span>`).join('');

  // 讲解
  const lessons=model.lesson||[];
  $('lessonStep').textContent=`1 / ${Math.max(1,lessons.length)}`;
  renderLesson(0);

  // 公式缩略：KaTeX 标准排版
  $('formulaMini').innerHTML=(model.formulas||[]).map(f=>`<span class="fmini-item" data-eq="${eqAttr(f.eq)}"></span>`).join('');
  renderTeX($('formulaMini'));
  $('formulaModalTitle').textContent=(model.title||'')+' · 公式推演';
  renderFormulaSteps();

  // 特征量容器
  $('featureSec').style.display=(model.features?'':'none');
  // 受力分析容器
  $('fbdSec').style.display=(model.freeBody?'':'none');

  updateParamLabels();
  refreshUI();
}

function syncCaseTabs(){
  document.querySelectorAll('.case-tab').forEach(b=>b.classList.toggle('active',b.dataset.case===ctx.caseId));
  const c=(model.cases||[]).find(c=>c.id===ctx.caseId);
  $('caseBadge').textContent=c?c.label:'';
}

/* ---------- 小屏分区：演示 / 参数与情形 / 数据与公式 ---------- */
function setPane(name){
  if(!['stage','params','data'].includes(name))return;
  $('labLayout').dataset.pane=name;
  document.querySelectorAll('.pane-tab').forEach(b=>{
    const on=b.dataset.pane===name;
    b.classList.toggle('active',on);
    b.setAttribute('aria-pressed',on?'true':'false');
  });
  if(name==='stage')scheduleCanvasResize();
}

function setModal(id,open){
  const el=$(id);
  if(!el)return;
  el.classList.toggle('show',open);
  el.setAttribute('aria-hidden',open?'false':'true');
}

/* ---------- 事件 ---------- */
function bindEvents(){
  // 预设
  $('presetSelect').addEventListener('change',e=>applyPreset(+e.target.value));
  // 情形
  $('caseTabs').addEventListener('click',e=>{
    const b=e.target.closest('.case-tab');if(!b)return;
    ctx.caseId=b.dataset.case;syncCaseTabs();
    if(model.onCase)model.onCase(ctx);
    ctx._dirty=true;resetTime();
  });
  // 参数滑块
  (model.params||[]).forEach(p=>{
    const el=$('pr-'+p.key);
    el.addEventListener('input',()=>{
      ctx.targetP[p.key]=parseFloat(el.value);
      ctx._dirty=true;
      updateParamLabels();
    });
  });
  // 显示选项
  (model.toggles||[]).forEach(t=>{
    $('tg-'+t.key).addEventListener('change',e=>{ctx.v[t.key]=e.target.checked;ctx._dirty=true});
  });
  // 图像变量
  (model.graphVars||[]).forEach(v=>{
    $('gv-'+v.key).addEventListener('change',e=>{
      ctx.graphVars[v.key]=e.target.checked;
      $('graphLegend').innerHTML=(model.graphVars||[]).filter(x=>ctx.graphVars[x.key]).map(x=>
        `<span class="lg"><i style="background:${x.color}"></i>${x.label}</span>`).join('');
      ctx._dirty=true;
    });
  });
  $('graphType').addEventListener('change',e=>{ctx.graphType=e.target.value;ctx._dirty=true});

  // 播放控制
  $('playBtn').onclick=togglePlay;
  $('stepBtn').onclick=()=>{ctx.playing=false;stepTime(1/60*6);syncPlayIcon()};
  $('stepBackBtn').onclick=()=>{ctx.playing=false;stepTime(-1/60*6);syncPlayIcon()};
  $('restartBtn').onclick=resetTime;
  $('speedSelect').addEventListener('change',e=>ctx.speed=parseFloat(e.target.value));
  $('timeline').addEventListener('input',e=>{
    const d=duration();ctx.t=d*(+e.target.value/1000);ctx.playing=false;syncPlayIcon();ctx._dirty=true;
  });
  $('clearTrailBtn').onclick=()=>{if(model.clearTrail)model.clearTrail(ctx);ctx._dirty=true;toast('轨迹已清除')};

  // 图像工具
  $('graphZoomIn').onclick=()=>{ctx.graphZoom=Math.min(ctx.graphZoom*1.25,4);ctx._dirty=true};
  $('graphZoomOut').onclick=()=>{ctx.graphZoom=Math.max(ctx.graphZoom/1.25,.5);ctx._dirty=true};
  $('graphFit').onclick=()=>{ctx.graphZoom=1;ctx._dirty=true};

  // 讲解步骤
  $('lessonPrev').onclick=()=>renderLesson(lessonIdx-1);
  $('lessonNext').onclick=()=>renderLesson(lessonIdx+1);
  $('lessonDemo').onclick=()=>{demoLesson()};
  $('lessonBtn').onclick=()=>{openLessonModal();if(!ctx.playing)togglePlay()};
  $('closeLesson').onclick=()=>setModal('lessonModal',false);
  $('lessonModal').onclick=e=>{if(e.target===$('lessonModal'))setModal('lessonModal',false)};

  // 公式
  $('formulaBtn').onclick=openFormula;
  $('expandFormulaBtn').onclick=openFormula;
  $('closeFormula').onclick=()=>setModal('formulaModal',false);
  $('formulaModal').onclick=e=>{if(e.target===$('formulaModal'))setModal('formulaModal',false)};
  // 运动学图像已移至左侧栏底部，无需布局切换

  // 小屏底部分区导航
  document.querySelectorAll('.pane-tab').forEach(b=>b.addEventListener('click',()=>setPane(b.dataset.pane)));

  // 全屏 / 横屏演示
  $('fullscreenBtn').onclick=toggleFullscreen;
  $('rotateExitBtn').onclick=toggleFullscreen;
  document.addEventListener('fullscreenchange',onFullscreenChange);
  document.addEventListener('webkitfullscreenchange',onFullscreenChange);
  // 重置
  $('resetAllBtn').onclick=()=>{
    (model.params||[]).forEach(p=>{ctx.targetP[p.key]=p.default;ctx.p[p.key]=p.default;$('pr-'+p.key).value=p.default});
    (model.toggles||[]).forEach(t=>{ctx.v[t.key]=!!t.default;$('tg-'+t.key).checked=!!t.default});
    (model.cases||[]).length&&(ctx.caseId=model.cases[0].id);
    if(model.graphTypes&&model.graphTypes.length)ctx.graphType=model.graphTypes[0].id;
    ctx.graphZoom=1;ctx.savedTrails=[];
    if(model.clearTrail)model.clearTrail(ctx);
    if(model.init)model.init(ctx);
    applyPreset(0,true);syncCaseTabs();resetTime();updateParamLabels();
    renderSavedTracks();toast('已重置全部设置');
  };

  // 轨迹保存（仅保留叠加对比，导出功能已移除）

  // 键盘
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'){setModal('formulaModal',false);setModal('lessonModal',false);return}
    if(['INPUT','SELECT','TEXTAREA'].includes(document.activeElement.tagName))return;
    if(e.code==='Space'){e.preventDefault();togglePlay()}
    if(e.key==='ArrowRight'){ctx.playing=false;stepTime(1/60*6);syncPlayIcon()}
    if(e.key==='ArrowLeft'){ctx.playing=false;stepTime(-1/60*6);syncPlayIcon()}
    if(e.key.toLowerCase()==='f'&&!e.ctrlKey&&!e.metaKey)toggleFullscreen();
  });

  // 悬停读取图像数据
  $('graphCanvas').addEventListener('mousemove',onGraphHover);
  $('graphCanvas').addEventListener('mouseleave',()=>{$('graphTip').textContent='悬停或轻触图表读取数据'});
  $('graphCanvas').addEventListener('pointerdown',onGraphHover);

  // 旋转屏幕、切换全屏时重新测量画布
  window.addEventListener('resize',scheduleCanvasResize,{passive:true});
  window.addEventListener('orientationchange',scheduleCanvasResize,{passive:true});
  if(window.visualViewport)window.visualViewport.addEventListener('resize',scheduleCanvasResize,{passive:true});
}

function applyPreset(idx,silent){
  const p=(model.presets||[])[idx];if(!p)return;
  if(p.params)Object.keys(p.params).forEach(k=>{
    if(k in ctx.targetP){ctx.targetP[k]=p.params[k];ctx.p[k]=p.params[k];
      const el=$('pr-'+k);if(el)el.value=p.params[k]}
  });
  if(p.case&&(model.cases||[]).some(c=>c.id===p.case)){ctx.caseId=p.case;syncCaseTabs()}
  if(p.toggles)Object.keys(p.toggles).forEach(k=>{
    ctx.v[k]=p.toggles[k];const el=$('tg-'+k);if(el)el.checked=p.toggles[k]
  });
  if(model.init)model.init(ctx);
  ctx._dirty=true;updateParamLabels();resetTime();
  if(!silent)toast('已应用预设：'+p.name);
}

function updateParamLabels(){
  (model.params||[]).forEach(p=>{
    const el=$('pv-'+p.key);if(!el)return;
    const v=ctx.targetP[p.key];
    el.innerHTML=`${M.fmt(v,p.digits!==undefined?p.digits:2)}<small>${p.unit||''}</small>`;
    const dg=$('pd-'+p.key);
    if(dg){
      const near=(p.damping||[]).some(d=>Math.abs(v-d)<(p.max-p.min)*.025);
      dg.classList.toggle('show',near);
    }
  });
}

function duration(){return model.duration?model.duration(ctx):(model.tMax||10)}
function resetTime(){ctx.t=0;ctx._dirty=true;$('timeline').value=0;syncPlayIcon()}
function stepTime(dt){
  const d=duration();ctx.t=M.clamp(ctx.t+dt,0,d);
  ctx._dirty=true;$('timeline').value=d?Math.round(ctx.t/d*1000):0;
}
function togglePlay(){ctx.playing=!ctx.playing;syncPlayIcon()}
function syncPlayIcon(){
  $('playIcon').innerHTML=ctx.playing?'<path d="M6 5h4v14H6zM14 5h4v14h-4z"/>':'<path d="M8 5v14l11-7z"/>';
  $('playBtn').title=ctx.playing?'暂停':'播放';
  $('statusText').textContent=ctx.playing?'播放中':'就绪';
  document.querySelector('.live-dot').classList.toggle('off',!ctx.playing);
}

/* ---------- 动画循环 ---------- */
let last=0;
function loop(ts){
  const dt=Math.min(.05,(ts-last)/1000||0);last=ts;
  // 参数阻尼：靠近特殊值时放慢逼近
  (model.params||[]).forEach(p=>{
    const target=ctx.targetP[p.key],cur=ctx.p[p.key];
    const near=(p.damping||[]).some(d=>Math.abs(target-d)<(p.max-p.min)*.025);
    const lambda=near?3.2:16;
    const nv=M.damp(cur,target,lambda,dt);
    if(Math.abs(nv-cur)>1e-6){ctx.p[p.key]=nv;ctx._dirty=true}
    else if(Math.abs(target-cur)>1e-6){ctx.p[p.key]=target;ctx._dirty=true}
  });
  // 时间推进
  if(ctx.playing){
    ctx.t+=dt*ctx.speed;
    const d=duration();
    if(ctx.t>=d){ctx.t=0;if(model.onLoop)model.onLoop(ctx)}
    $('timeline').value=Math.round(ctx.t/d*1000);
    ctx._dirty=true;
  }
  if(model.step)model.step(ctx,dt);
  render();
  requestAnimationFrame(loop);
}

/* ---------- 渲染 ---------- */
let simKit,graphKit,fbdKit;
let readoutCells=[],featureCells=[];
/* 读数：首帧建结构，之后只更新变化的文本节点，避免每帧重建 DOM */
function updateReadouts(data){
  const grid=$('readoutGrid');
  if(readoutCells.length!==data.length){
    grid.innerHTML=data.map((d,i)=>{
      const isStr=typeof d.value==='string';
      return `<div class="readout"><div class="rk"><i style="--c:${d.color||'#4ed8a6'}"></i>${d.label}</div>
        <div class="rv"${isStr?' style="font-family:var(--font);font-size:13px"':''}><span class="rvv" id="rvv-${i}"></span><small>${d.unit||''}</small></div></div>`;
    }).join('');
    readoutCells=data.map((_,i)=>document.getElementById('rvv-'+i));
  }
  data.forEach((d,i)=>{
    const val=(typeof d.value==='string')?d.value:M.fmt(d.value,d.digits!==undefined?d.digits:2);
    const el=readoutCells[i];if(el&&el.textContent!==val)el.textContent=val;
  });
}
function updateFeatures(f){
  const box=$('featureList');
  if(featureCells.length!==f.length){
    box.innerHTML=f.map((x,i)=>`<div class="feature-row"><span>${x.label}</span><b id="fv-${i}"></b></div>`).join('');
    featureCells=f.map((_,i)=>document.getElementById('fv-'+i));
  }
  f.forEach((x,i)=>{
    const val=`${x.value}${x.unit||''}`;
    const el=featureCells[i];if(el&&el.textContent!==val)el.textContent=val;
  });
}
function render(){
  if(!simKit)simKit=new CanvasKit($('simCanvas'));
  if(!graphKit)graphKit=new CanvasKit($('graphCanvas'));
  const g1=simKit.begin('#ffffff');
  g1.setAspect(false); // 每帧重置，由模型自行决定是否启用等比坐标
  if(model.draw)model.draw(ctx,g1);

  const g2=graphKit.begin('#f6f9fb');
  if(model.drawGraph)model.drawGraph(ctx,g2);

  if(model.freeBody){
    if(!fbdKit)fbdKit=new CanvasKit($('fbdCanvas'));
    const g3=fbdKit.begin('#f6f9fb');
    g3.setAspect(true); // 等比缩放：受力图不被拉伸变形
    model.freeBody(ctx,g3);
  }
  // 实时数据（优化：只更新变化的文本节点）
  if(model.readouts)updateReadouts(model.readouts(ctx));
  // 特征量
  if(model.features)updateFeatures(model.features(ctx));
  $('timeVal').textContent=M.fmt(ctx.t,2);
  ctx._dirty=false;
}

/* ---------- 讲解 ---------- */
let lessonIdx=0;
function renderLesson(i){
  const L=model.lesson||[];
  if(!L.length)return;
  lessonIdx=M.clamp(i,0,L.length-1);
  const s=L[lessonIdx];
  $('lessonTitle').textContent=s.title;
  $('lessonText').textContent=s.text||'';
  if(s.formula){$('lessonFormula').innerHTML=`<span data-eq="${eqAttr(s.formula)}"></span>`;renderTeX($('lessonFormula'))}
  else $('lessonFormula').textContent='';
  $('lessonStep').textContent=`${lessonIdx+1} / ${L.length}`;
}
function demoLesson(){
  const s=(model.lesson||[])[lessonIdx];
  if(s&&s.demo){Object.keys(s.demo).forEach(k=>{if(k in ctx.targetP){ctx.targetP[k]=s.demo[k];ctx.p[k]=s.demo[k];const el=$('pr-'+k);if(el)el.value=s.demo[k]}});
    updateParamLabels();toast('已切换到本步演示参数')}
  if(!ctx.playing)togglePlay();
}
function openLessonModal(){
  const L=model.lesson||[];
  $('lessonModalTitle').textContent=model.title+' · 课堂讲解';
  $('lessonModalBody').innerHTML=L.map((s,i)=>
    `<div class="lm-step"><h3>${i+1}. ${s.title}</h3><p>${s.text||''}</p>${s.formula?`<div class="mono" data-eq="${eqAttr(s.formula)}"></div>`:''}</div>`).join('');
  renderTeX($('lessonModalBody'));
  setModal('lessonModal',true);
}

/* ---------- 公式 ---------- */
function renderFormulaSteps(){
  const box=$('formulaSteps');
  box.innerHTML=(model.formulas||[]).map((f,i)=>
    `<div class="fstep"><div class="fstep-no">${i+1}</div><div class="fstep-body">
      <h4>${f.title}</h4><div class="fstep-eq" data-eq="${eqAttr(f.eq)}"></div>
      ${f.note?`<div class="fstep-note">${f.note}</div>`:''}
    </div></div>`).join('');
  renderTeX(box);
}
function openFormula(){renderTeX($('formulaSteps'));setModal('formulaModal',true)}

/* ---------- 全屏 / 横屏演示 ---------- */
let resizeRaf=0;
function scheduleCanvasResize(){
  cancelAnimationFrame(resizeRaf);
  resizeRaf=requestAnimationFrame(()=>{
    if(simKit)simKit.resize();
    if(graphKit)graphKit.resize();
    if(fbdKit)fbdKit.resize();
    if(ctx)ctx._dirty=true;
  });
}
function syncFullscreenUI(){
  const focus=document.body.classList.contains('focus');
  $('fsLabel').textContent=focus?'退出全屏':'全屏';
  $('fullscreenBtn').title=focus?'退出全屏':'全屏演示';
  $('fullscreenBtn').setAttribute('aria-label',focus?'退出全屏':'全屏演示');
  $('fullscreenBtn').setAttribute('aria-pressed',focus?'true':'false');
}
function releaseOrientation(){
  try{
    const o=screen.orientation;
    if(o&&typeof o.unlock==='function')o.unlock();
  }catch(e){}
}
function onFullscreenChange(){
  if(document.fullscreenElement||document.webkitFullscreenElement)return;
  if(document.body.classList.contains('focus')){
    document.body.classList.remove('focus');
    releaseOrientation();
    syncFullscreenUI();
    scheduleCanvasResize();
  }
}
function toggleFullscreen(){
  const focus=!document.body.classList.contains('focus');
  document.body.classList.toggle('focus',focus);
  syncFullscreenUI();
  if(focus){
    const el=document.documentElement;
    const request=el.requestFullscreen||el.webkitRequestFullscreen;
    let entered=null;
    try{
      if(request)entered=request.call(el,{navigationUI:'hide'});
    }catch(e){}
    Promise.resolve(entered).then(()=>{
      // 手机/平板竖屏进入全屏时，尝试自动锁定横屏；不支持时由旋转提示接替。
      if(isTouchDevice&&window.innerWidth<=1024&&screen.orientation&&typeof screen.orientation.lock==='function'){
        return screen.orientation.lock('landscape');
      }
    }).catch(()=>{});
  }else{
    releaseOrientation();
    const exit=document.exitFullscreen||document.webkitExitFullscreen;
    try{
      if((document.fullscreenElement||document.webkitFullscreenElement)&&exit){
        const done=exit.call(document);
        if(done&&done.catch)done.catch(()=>{});
      }
    }catch(e){}
  }
  scheduleCanvasResize();
  setTimeout(scheduleCanvasResize,160);
}

/* ---------- 轨迹 ---------- */
function saveTrack(){
  if(!model.track||!ctx.savedTrails)return;
  const pts=model.track(ctx);
  if(!pts||pts.length<2){toast('当前没有可保存的轨迹');return}
  const colors=['#ff9f5a','#b78cff','#4fd1e0','#f2d45c','#ff6b7a'];
  ctx.savedTrails.push({pts,color:colors[ctx.savedTrails.length%colors.length],
    label:`轨迹 ${ctx.savedTrails.length+1}`,caseLabel:$('caseBadge').textContent});
  if(ctx.savedTrails.length>6)ctx.savedTrails.shift();
  renderSavedTracks();toast('已保存轨迹，可在画布中叠加对比');
}
function renderSavedTracks(){
  const box=$('savedTracks');
  if(!box)return; // 轨迹面板已移除，做空值保护
  box.innerHTML=ctx.savedTrails.map((t,i)=>
    `<div class="saved-track"><i style="background:${t.color}"></i>${t.label}${t.caseLabel?' · '+t.caseLabel:''}
     <button data-i="${i}" title="删除">✕</button></div>`).join('');
  box.querySelectorAll('button').forEach(b=>b.onclick=()=>{
    ctx.savedTrails.splice(+b.dataset.i,1);renderSavedTracks()
  });
}
/* 图像悬停 */
function onGraphHover(e){
  if(!model.graphHover||!graphKit)return;
  const r=$('graphCanvas').getBoundingClientRect();
  const info=model.graphHover(ctx,graphKit,e.clientX-r.left,e.clientY-r.top);
  if(info)$('graphTip').textContent=info;
}

function refreshUI(){renderSavedTracks();syncPlayIcon()}
function toast(msg){
  const t=$('toast');t.textContent=msg;t.classList.add('show');
  clearTimeout(toast._t);toast._t=setTimeout(()=>t.classList.remove('show'),1900);
}

/* 暴露给模型使用 */
window.LabAPI={toast,ctx:()=>ctx,getModel:()=>model};

setPane('stage');
syncFullscreenUI();
boot();
})();
