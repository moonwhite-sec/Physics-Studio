/* 必修二 §7.4 卫星的追及与对接（含卫星相遇 + 两种对接方案） */
(function(){
'use strict';
const M=window.PM,H=window.H,C={blue:'#3a7fc4',orange:'#df7f3c',green:'#248f72',red:'#cf5454',yellow:'#b89324',purple:'#8669cb'};
window.MODELS=window.MODELS||{};
const GM=40;

function omega(r){return Math.sqrt(GM/(r*r*r))} // 角速度
function solve(ctx){
  const r1=ctx.p.r1, r2=ctx.p.r2, w1=omega(r1), w2=omega(r2);
  const dw=Math.abs(w1-w2);
  const tMeet=dw>1e-6?2*Math.PI/dw:Infinity; // 下次相遇时间
  const phi0=M.rad(ctx.p.phi0); // 初始相位差
  return {r1,r2,w1,w2,dw,tMeet,phi0};
}

window.MODELS['satellite-chase']={
  title:'卫星的追及与对接',
  presets:[
    {name:'P0 · 追及相遇',params:{r1:3,r2:5,phi0:60},case:'encounter'},
    {name:'P1 · 前星升轨等待',params:{r1:4,r2:4,phi0:45},case:'dock-front'},
    {name:'P2 · 后星降轨追赶',params:{r1:4,r2:4,phi0:45},case:'dock-rear'},
  ],
  cases:[
    {id:'encounter',label:'① 卫星相遇（不同轨道）'},
    {id:'dock-front',label:'② 对接·前星升轨等待'},
    {id:'dock-rear',label:'③ 对接·后星降轨追赶'},
  ],
  params:[
    {key:'r1',label:'前星轨道半径 r₁',unit:'',min:2.5,max:8,step:0.1,default:3,damping:[4]},
    {key:'r2',label:'后星轨道半径 r₂',unit:'',min:2.5,max:8,step:0.1,default:5,damping:[4]},
    {key:'phi0',label:'初始相位差 φ₀',unit:'°',min:0,max:180,step:5,default:60},
  ],
  toggles:[
    {key:'vec',label:'速度矢量',default:true},
    {key:'label',label:'卫星标注',default:true},
    {key:'stars',label:'星空背景',default:true},
  ],
  graphTypes:[{id:'phase',label:'相位—时间图'}],
  graphVars:[{key:'a',label:'前星相位',color:C.blue},{key:'b',label:'后星相位',color:C.orange}],
  duration(ctx){return ctx.caseId==='encounter'?Math.min(30,solve(ctx).tMeet*1.15||16):16},
  init(ctx){ctx.s={dockPhase:'idle'}},
  onCase(ctx){ctx.s={dockPhase:'idle'}},
  onLoop(ctx){ctx.s={dockPhase:'idle'}},

  /* 对接状态机：由时间 t 直接决定，平滑无跳变 */
  dockState(ctx){
    const q=solve(ctx),r=ctx.p.r1;
    const t=ctx.t;
    const strategy=ctx.caseId==='dock-rear'?'rear':'front'; // front=前星升轨等待, rear=后星降轨追赶
    // 阶段：0 接近 → 1 变轨分离 → 2 等待相位对齐 → 3 回轨 → 4 对接完成
    const tOut=2, tWait=8, tBack=12, tDone=14;
    let phase, rA=r, rB=r, angA, angB, docking=false, flameA=null, flameB=null;
    const w=omega(r);
    if(t<tOut){
      phase='接近中';
      angA=w*t; angB=w*t-q.phi0;
    }else if(t<tWait){
      phase=strategy==='front'?'前星升轨等待':'后星降轨追赶';
      const k=M.clamp((t-tOut)/1.2,0,1); // 平滑变轨
      if(strategy==='front'){
        rA=r+1.8*k; rB=r;
        // 升轨：半径增大、角速度减小
        angA=this._integrateOmega(w,rA,r,tOut,t,true);
        angB=w*t-q.phi0;
        flameA=[-1,0]; // 加速喷焰（与速度反向）
      }else{
        rA=r; rB=r-1.2*k;
        angA=w*t;
        angB=this._integrateOmega(w,rB,r,tOut,t,false)-q.phi0;
        flameB=[1,0];
      }
    }else if(t<tBack){
      phase='相位对齐 · 追赶中';
      if(strategy==='front'){rA=r+1.8;rB=r;
        angA=this._integrateOmega(w,rA,r,tOut,t,true);
        angB=w*t-q.phi0;
      }else{rA=r;rB=r-1.2;
        angA=w*t;
        angB=this._integrateOmega(w,rB,r,tOut,t,false)-q.phi0;
      }
    }else if(t<tDone){
      phase='回原轨 · 对接';
      const k=M.clamp((t-tBack)/1.2,0,1);
      if(strategy==='front'){
        rA=r+1.8*(1-k);rB=r;
        angA=this._integrateOmega(w,rA,r,tOut,t,true);
        angB=w*t-q.phi0;
        flameA=[1,0];
      }else{
        rA=r;rB=r-1.2*(1-k);
        angA=w*t;
        angB=this._integrateOmega(w,rB,r,tOut,t,false)-q.phi0;
        flameB=[-1,0];
      }
    }else{
      phase='对接完成 ✓';docking=true;
      angA=w*t;angB=w*t;rA=r;rB=r;
    }
    return {phase,rA,rB,angA,angB,docking,flameA,flameB,strategy};
  },
  /* 变轨期间角速度随半径连续变化：用梯形积分近似 ∫ω(r(t))dt */
  _integrateOmega(wBase,rNow,rBase,t0,t,rising){
    // 简化：以目标半径角速度为主，从 t0 开始累计
    const rTarget=rising?rBase+1.8:rBase-1.2;
    const wTarget=omega(rTarget);
    const k=M.clamp((t-t0)/1.2,0,1);
    const kPrev=M.clamp((t-t0-0.05)/1.2,0,1);
    // 用中值近似平均角速度
    const wAvg=(wBase+wTarget)/2;
    return wBase*t0 + wAvg*(t-t0);
  },

  draw(ctx,g){
    const q=solve(ctx);
    const rmax=Math.max(q.r1,q.r2,ctx.p.r1+2)*1.3;
    g.setWorld(-rmax,rmax,-rmax,rmax,{l:24,r:24,t:24,b:24});
    g.setAspect(true); // 等比坐标：轨道圆与卫星位置严格对齐
    g.begin('#ffffff');
    const compact=g.w<520;
    if(ctx.v.stars){
      const c=g.ctx;c.save();
      for(let i=0;i<44;i++){
        const a=i*2.4,rr=((i*47)%100)/100;
        const px=(Math.cos(a)*rr+1)/2*g.w,py=(Math.sin(a)*rr+1)/2*g.h;
        c.fillStyle=i%3===0?'rgba(58,127,196,.16)':'rgba(134,105,203,.12)';
        c.beginPath();c.arc(px,py,i%5===0?1.8:1.1,0,Math.PI*2);c.fill();
      }
      c.restore();
    }
    g.circle(0,0,q.r1,'rgba(58,127,196,.45)',1.6,[5,4]);
    g.earth(0,0,0.8,{label:'地球'});
    let A,B,flameA=null,flameB=null,phaseTxt='';
    if(ctx.caseId==='encounter'){
      g.circle(0,0,q.r2,'rgba(134,105,203,.45)',1.6,[5,4]);
      const a1=q.w1*ctx.t - q.phi0; // 内星（前星）
      const a2=q.w2*ctx.t;          // 外星（后星）
      A={r:q.r1,a:a1,col:C.blue,lab:'前星'};
      B={r:q.r2,a:a2,col:C.purple,lab:'后星'};
      const gap=Math.abs(((a2-a1)%(2*Math.PI)+Math.PI)%(2*Math.PI)-Math.PI);
      phaseTxt=`相位差 ${M.fmt(M.deg(gap),1)}°  ·  距下次相遇 ${isFinite(q.tMeet)?M.fmt(Math.max(0,q.tMeet-(ctx.t%(q.tMeet||1))),1):'∞'} s`;
    }else{
      const st=this.dockState(ctx);
      A={r:st.rA,a:st.angA,col:C.blue,lab:'前星'};
      B={r:st.rB,a:st.angB,col:C.orange,lab:'后星'};
      flameA=st.flameA;flameB=st.flameB;phaseTxt=st.phase;
      // 变轨轨道：方案①前星升轨至 r+1.8；方案②后星降轨至 r−1.2
      if(st.strategy==='front'){
        const rUp=ctx.p.r1+1.8;
        g.circle(0,0,rUp,'rgba(58,127,196,.42)',1.6,[5,4]);
        g.text(-rUp*0.72,rUp*0.72,'前星转移轨道','rgba(58,127,196,.85)',11,'center');
      }else{
        const rDn=ctx.p.r1-1.2;
        g.circle(0,0,rDn,'rgba(223,127,60,.46)',1.6,[5,4]);
        g.text(0,-rDn-0.42,'后星转移轨道','rgba(223,127,60,.9)',11,'center');
      }
      if(st.docking){g.circle(0,0,ctx.p.r1+0.6,'rgba(36,143,114,.35)',2);}
    }
    [A,B].forEach((s,idx)=>{
      const sx=s.r*Math.cos(s.a),sy=s.r*Math.sin(s.a);
      const vx=-Math.sin(s.a),vy=Math.cos(s.a);
      if(ctx.v.vec){const len=Math.hypot(vx,vy)||1;g.arrow(sx,sy,sx+vx/len*1.2,sy+vy/len*1.2,s.col,'v',{width:2,head:7,labelOffset:11})}
      g.satellite(sx,sy,0.32,s.col,Math.atan2(-vy,vx),{label:''});
      if(ctx.v.label){
        // 名称沿半径向外摆放，与切向速度箭头错开，运行时不会互相遮挡。
        const [px,py]=g.P(sx,sy),ux=Math.cos(s.a),uy=Math.sin(s.a);
        g.textPx(px+ux*24,py-uy*24,s.lab,s.col,11,'center','middle','600');
      }
      const fl=idx===0?flameA:flameB;
      if(fl)g.flame(sx,sy,fl[0]*vx,fl[0]*vy,C.orange);
    });
    g.textPx(g.w-14,20,phaseTxt,C.green,12,'right','middle','600');
  },
  drawGraph(ctx,g){
    const q=solve(ctx),T=this.duration(ctx);
    H.graphFrame(g,{xmin:0,xmax:T,ymin:0,ymax:Math.ceil(M.deg(T*Math.max(q.w1,q.w2))/360+1)*360,
      xlabel:'时间 t (s)',title:'相位 θ 随时间变化（°）',nx:6,ny:4,xDigits:0,yDigits:0});
    if(ctx.graphVars.a)H.plot(g,t=>M.deg(q.w1*t)%360,0,T,C.blue,2.2);
    if(ctx.graphVars.b)H.plot(g,t=>M.deg(q.w2*t)%360,0,T,C.orange,2.2);
    H.cursor(g,ctx.t,0,T,C.yellow||C.yellow);
  },
  graphHover(ctx,g,px,py){const[wx]=g.U(px,py);const q=solve(ctx);
    return `t=${M.fmt(wx,2)}s  前星 ${M.fmt(M.deg(q.w1*wx),0)}°  后星 ${M.fmt(M.deg(q.w2*wx),0)}°`},
  readouts(ctx){const q=solve(ctx);
    if(ctx.caseId==='encounter')return [
      {label:'前星角速度 ω₁',value:q.w1,unit:'',color:C.blue,digits:3},
      {label:'后星角速度 ω₂',value:q.w2,unit:'',color:C.orange,digits:3},
      {label:'角速度差 Δω',value:q.dw,unit:'',color:C.green,digits:3},
      {label:'下次相遇时间',value:isFinite(q.tMeet)?q.tMeet:0,unit:'s',color:C.yellow,digits:1},
    ];
    const st=this.dockState(ctx);return [
      {label:'对接状态',value:st.phase,color:C.green},
      {label:'前星半径',value:st.rA,unit:'',color:C.blue,digits:2},
      {label:'后星半径',value:st.rB,unit:'',color:C.orange,digits:2},
      {label:'方案',value:st.strategy==='front'?'① 前星升轨':'② 后星降轨',color:C.purple},
    ];
  },
  features(ctx){const q=solve(ctx);
    if(ctx.caseId==='encounter')return [
      {label:'相遇条件',value:'相位差 = 2π 的整数倍',unit:''},
      {label:'下次相遇 Δt',value:isFinite(q.tMeet)?M.fmt(q.tMeet,2):'∞',unit:'s'},
      {label:'内星更快',value:q.w1>q.w2?'是':'否',unit:''},
    ];
    return [
      {label:'方案①',value:'前星升轨等待',unit:''},
      {label:'方案②',value:'后星降轨追赶',unit:''},
      {label:'对接关键',value:'同轨同速同相位',unit:''},
    ];
  },
  freeBody(ctx,g){g.setWorld(-8,8,-8,8);g.begin('#f6f9fb');g.setAspect(true);
    g.earth(0,0,1.6);
    g.satellite(5.5,0,0.42,C.blue,Math.PI/2,{label:'卫星'});
    g.arrow(5.5,0,2.5,0,C.red,'F引',{labelOffset:14});
    g.arrow(5.5,0,5.5,2.2,C.green,'v',{labelOffset:14})},
  formulas:[
    {title:'圆周运动角速度',eq:'\\omega = \\sqrt{\\frac{GM}{r^3}}',note:'轨道半径越小，角速度越大，转得越快。'},
    {title:'追及相遇条件',eq:'\\Delta t_{\\text{相遇}} = \\frac{2\\pi}{\\omega_1-\\omega_2}',note:'两星再次相遇时，相位差恰好累积到 2π。'},
    {title:'对接方案①',eq:'v \\uparrow \\Rightarrow r \\uparrow \\Rightarrow \\omega \\downarrow \\Rightarrow \\text{等待}',note:'前星加速入高轨，角速度变小，让后星追上后再减速回原轨对接。'},
    {title:'对接方案②',eq:'v \\downarrow \\Rightarrow r \\downarrow \\Rightarrow \\omega \\uparrow \\Rightarrow \\text{追赶}',note:'后星减速入低轨，角速度变大，追上后再加速回原轨对接。'},
    {title:'对接本质',eq:'同轨道\\cdot同速\\cdot同位置',note:'完成对接要求两星位置、速度完全一致。'},
  ],
  lesson:[
    {title:'为什么内星会追上外星',text:'由 ω=√(GM/r³)，内轨道半径小、角速度大，转得更快，所以会从后面追上外轨道的卫星。',formula:'\\omega=\\sqrt{\\frac{GM}{r^3}}'},
    {title:'相遇时间怎么算',text:'两星相对转动的角速度为 ω₁−ω₂，相位差累积到 2π 时再次相遇。',formula:'\\Delta t=\\frac{2\\pi}{\\omega_1-\\omega_2}'},
    {title:'对接方案① 前星升轨等待',text:'前星加速进入高轨，角速度减小，后星得以追上；追上后前星减速回原轨完成对接。',formula:'v \\uparrow \\Rightarrow r \\uparrow \\Rightarrow \\omega \\downarrow'},
    {title:'对接方案② 后星降轨追赶',text:'后星减速进入低轨，角速度增大，快速追上前星；追上后加速回原轨完成对接。',formula:'v \\downarrow \\Rightarrow r \\downarrow \\Rightarrow \\omega \\uparrow'},
  ],
  track(ctx){const q=solve(ctx),pts=[];
    for(let i=0;i<=120;i++){const th=2*Math.PI*i/120;pts.push([q.r1*Math.cos(th),q.r1*Math.sin(th)])}return pts},
};
})();
