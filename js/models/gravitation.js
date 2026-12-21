/* 必修二 §7 万有引力与宇宙速度（牛顿大炮） */
(function(){
'use strict';
const M=window.PM,H=window.H,C={blue:'#3a7fc4',orange:'#df7f3c',green:'#248f72',red:'#cf5454',yellow:'#b89324',purple:'#8669cb'};
window.MODELS=window.MODELS||{};
/* 地球半径按图缩放，GM 取 1 单位制：gR²=GM */
function solve(ctx){
  const R=2,GM=40; // 缩放单位：第一宇宙速度 = sqrt(GM/R)=sqrt(20)≈4.47
  const v1=Math.sqrt(GM/R),v2=Math.sqrt(2)*v1;
  const v=ctx.p.v;
  // 从地表 R 处水平发射，能量决定轨道
  const eps=v*v/2-GM/R;
  const type=eps>=0?'逃逸/抛物线':(v>=v1?'椭圆轨道':'落回地面');
  // 椭圆轨道参数：半长轴 a=-GM/(2eps)
  const a=eps<0?-GM/(2*eps):Infinity;
  return {R,GM,v1,v2,v,type,a,eps};
}
/* 数值积分轨道（极坐标） */
function trajectory(ctx){
  const q=solve(ctx),GM=q.GM,R=q.R;
  const pts=[];let x=R,y=0,vx=0,vy=q.v;
  const dt=0.01;const maxSteps=4000;
  for(let i=0;i<maxSteps;i++){
    const r=Math.hypot(x,y);
    if(i>10&&r<R*0.98)break; // 撞地
    if(r>R*6)break;
    const ax=-GM*x/(r*r*r),ay=-GM*y/(r*r*r);
    vx+=ax*dt;vy+=ay*dt;x+=vx*dt;y+=vy*dt;
    if(i%3===0)pts.push([x,y]);
  }
  return {pts,q};
}
window.MODELS['gravitation']={
  title:'万有引力与宇宙速度',
  presets:[
    {name:'P0 · 第一宇宙速度',params:{v:4.47}},
    {name:'P1 · 近地圆轨道',params:{v:4.5}},
    {name:'P2 · 椭圆轨道',params:{v:5.5}},
    {name:'P3 · 第二宇宙速度',params:{v:6.32}},
  ],
  cases:[
    {id:'cannon',label:'牛顿大炮'},
    {id:'compare',label:'不同发射速度对比'},
  ],
  params:[
    {key:'v',label:'发射速度 v',unit:'（缩放单位）',min:1,max:8,step:0.01,default:4.47,damping:[4.47,6.32],digits:2},
  ],
  toggles:[
    {key:'vec',label:'速度 / 引力矢量',default:true},
    {key:'trail',label:'飞行轨迹',default:true},
    {key:'orbit',label:'轨道参考线',default:true},
  ],
  graphTypes:[{id:'scan',label:'轨道类型扫描'}],
  graphVars:[{key:'v',label:'发射速度',color:C.green}],
  duration(ctx){return Math.max(6,ctx.p.T||8)},
  init(ctx){ctx.s.traj=null;ctx.s.cacheV=null},
  draw(ctx,g){
    const q=solve(ctx);
    if(ctx.s.cacheV!==q.v){ctx.s.traj=trajectory(ctx);ctx.s.cacheV=q.v}
    const {pts}=ctx.s.traj;
    const span=q.R*3.4;
    g.setWorld(-span*.4,span*1.15,-span*.7,span*.7,{l:40,r:24,t:24,b:30});
    g.setAspect(true); // 等比坐标：地球圆与卫星轨迹严格对齐
    g.begin('#ffffff');
    // 地球
    g.circle(0,0,q.R,'#3a7fc4',2,null,{fill:'#1a3450'});
    g.circle(0,0,q.R*.7,'#2a5878',1,null,{fill:'#214567'});
    g.dot(0,0,3,'#3a7fc4');
    g.text(0,-q.R*.3,'地球','#7aa8cf',12,'center');
    // 大气
    g.circle(0,0,q.R*1.06,'rgba(58,127,196,.2)',6);
    // 发射点
    g.dot(q.R,0,4,'#1b2c3b');
    // 对比轨迹
    if(ctx.caseId==='compare'){
      [q.v1*.85,q.v1,q.v2].forEach((vv,i)=>{
        const old=ctx.p.v;ctx.p.v=vv;const tr=trajectory(ctx);ctx.p.v=old;
        if(tr.pts.length)g.trail(tr.pts,[C.blue,C.green,C.orange][i],1.6);
      });
    }
    // 主轨迹
    if(ctx.v.trail&&pts.length>1)g.curve(pts,C.green,2.2);
    // 当前位置（按时间取点）
    const idx=Math.min(pts.length-1,Math.floor(ctx.t/(ctx.p.T||8)*pts.length));
    if(pts.length){
      const[x,y]=pts[idx];g.dot(x,y,6,C.green,'#ffffff');
      if(ctx.v.vec){
        const th=M.rad(ctx.p.angV||0);
        const vx=-Math.sin(th)*q.v,vy=Math.cos(th)*q.v;
        const sc=.35;
        g.arrow(x,y,x+vx*sc,y+vy*sc,C.blue,'v',{width:2.4,head:8});
        // 引力指向地心
        const r=Math.hypot(x,y)||1;
        g.arrow(x,y,x-x/r*1.2,y-y/r*1.2,C.red,'F引',{width:2.2,head:8});
      }
    }
    H.badge(g,12,10,[
      `发射速度 v = ${M.fmt(q.v,2)}   第一宇宙速度 v₁ = ${M.fmt(q.v1,2)}   第二宇宙速度 v₂ = ${M.fmt(q.v2,2)}`,
      `轨道类型：${q.type}`,
      `机械能 ε = v²/2 − GM/R = ${M.fmt(q.eps,2)}`,
    ]);
  },
  drawGraph(ctx,g){
    const q=solve(ctx);
    const vmax=8;
    H.graphFrame(g,{xmin:0,xmax:vmax,ymin:0,ymax:q.v2*1.3,xlabel:'发射速度 v',ylabel:'速度值',title:'三大宇宙速度',nx:8,ny:4,xDigits:0,yDigits:0});
    // 三条参考线
    g.linePx(g.world.pad.l,g.P(0,q.v1)[1],g.w-g.world.pad.r,g.P(0,q.v1)[1],C.green,1.5,[5,4]);
    g.linePx(g.world.pad.l,g.P(0,q.v2)[1],g.w-g.world.pad.r,g.P(0,q.v2)[1],C.orange,1.5,[5,4]);
    g.textPx(g.w-g.world.pad.r-4,g.P(0,q.v1)[1]-6,'v₁ 第一宇宙速度',C.green,10,'right');
    g.textPx(g.w-g.world.pad.r-4,g.P(0,q.v2)[1]-6,'v₂ 第二宇宙速度',C.orange,10,'right');
    const[px]=g.P(q.v,0);g.linePx(px,g.world.pad.t,px,g.h-g.world.pad.b,C.yellow,1.4,[4,4]);
    g.dotPx(px,g.P(0,q.v)[1],4,C.yellow);
  },
  graphHover(ctx,g,px,py){const[wx]=g.U(px,py);const q=solve(ctx);
    const type=wx<q.v1?'落回地面':wx<q.v2?'椭圆轨道':'逃逸轨道';
    return `v=${M.fmt(wx,2)}  ${type}`},
  readouts(ctx){const q=solve(ctx);return [
    {label:'发射速度 v',value:q.v,unit:'',color:C.yellow,digits:2},
    {label:'第一宇宙速度',value:q.v1,unit:'',color:C.green,digits:2},
    {label:'第二宇宙速度',value:q.v2,unit:'',color:C.orange,digits:2},
    {label:'机械能 ε',value:q.eps,unit:'',color:C.purple,digits:2},
    {label:'轨道类型',value:q.type,unit:'',color:C.red},
  ]},
  features(ctx){const q=solve(ctx);return [
    {label:'轨道类型',value:q.type,unit:''},
    {label:'v₁（环绕）',value:M.fmt(q.v1,2),unit:''},
    {label:'v₂（逃逸）',value:M.fmt(q.v2,2),unit:''},
    {label:'v₂/v₁',value:'√2 ≈ 1.41',unit:''},
  ]},
  freeBody(ctx,g){g.setWorld(-10,10,-10,10);g.begin('#f6f9fb');g.setAspect(true);
    g.earth(-4,0,1.6);
    g.satellite(4,0,0.5,C.green,Math.PI/2);
    g.arrow(4,0,-1,0,C.red,'F引',{labelOffset:13});
    g.arrow(4,0,4,3,C.blue,'v',{labelOffset:13})},
  formulas:[
    {title:'万有引力定律',eq:'F = GMm / r²',note:'两物体间的引力与质量乘积成正比、与距离平方成反比。'},
    {title:'第一宇宙速度（环绕速度）',eq:'v₁ = √(GM/R) ≈ 7.9 km/s',note:'近地圆轨道的环绕速度，也是最大环绕速度、最小发射速度。'},
    {title:'第二宇宙速度（逃逸速度）',eq:'v₂ = √(2GM/R) = √2·v₁ ≈ 11.2 km/s',note:'挣脱地球引力束缚所需的最小发射速度。'},
    {title:'能量判据',eq:'ε = v²/2 − GM/R',note:'ε<0 为椭圆轨道，ε=0 为抛物线，ε>0 为双曲线逃逸。'},
    {title:'向心力来源',eq:'GMm/r² = mv²/r',note:'万有引力提供圆周运动的向心力。'},
  ],
  lesson:[
    {title:'牛顿大炮',text:'在足够高的山上水平发射炮弹，速度越大落地点越远；当速度足够大时，炮弹将绕地球做圆周运动。',formula:'v₁ = √(GM/R)',demo:{v:4.47}},
    {title:'第一宇宙速度',text:'近地圆轨道的环绕速度约 7.9 km/s。它是发射卫星的最小速度，也是圆轨道的最大速度。',formula:'v₁ ≈ 7.9 km/s'},
    {title:'椭圆轨道',text:'发射速度介于 v₁ 与 v₂ 之间时，卫星沿椭圆轨道绕地球运动，地球位于椭圆的一个焦点。',formula:'v₁ < v < v₂',demo:{v:5.5}},
    {title:'第二宇宙速度',text:'速度达到约 11.2 km/s 时，卫星能挣脱地球引力，沿抛物线/双曲线飞离地球。',formula:'v₂ ≈ 11.2 km/s',demo:{v:6.32}},
  ],
  duration(ctx){return Math.max(6,ctx.p.T||8)},
  track(ctx){return (ctx.s.traj&&ctx.s.traj.pts)||[]},
  exportData(ctx){const q=solve(ctx),pts=(ctx.s.traj&&ctx.s.traj.pts)||[],header=['x','y'],rows=[];
    pts.forEach(p=>rows.push([M.fmt(p[0],3),M.fmt(p[1],3)]));return {header,rows}},
};
})();
