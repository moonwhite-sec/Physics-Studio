/* 必修一 §2.5 自由落体与竖直上抛 */
(function(){
'use strict';
const M=window.PM,H=window.H,C={blue:'#3a7fc4',orange:'#df7f3c',green:'#248f72',red:'#cf5454',yellow:'#b89324',purple:'#8669cb'};
window.MODELS=window.MODELS||{};
function solve(ctx){
  const h=ctx.p.h,v0=ctx.p.v0,g=ctx.p.g;
  const mode=ctx.caseId;
  if(mode==='free'){
    const T=Math.sqrt(2*h/g);
    return {mode,T,h,v0:0,g,vmax:g*T,ymax:h};
  }
  // 竖直上抛：从地面以 v0 抛出，可指定最高点参考
  const T=2*v0/g,Hmax=v0*v0/(2*g),Tup=v0/g;
  return {mode,T,h,v0,g,vmax:v0,Hmax,Tup};
}
window.MODELS['free-fall']={
  title:'自由落体与竖直上抛',
  presets:[
    {name:'P0 · 自由落体',params:{h:45,g:9.8,v0:20},case:'free'},
    {name:'P1 · 竖直上抛',params:{v0:30,g:9.8,h:45},case:'up'},
    {name:'P2 · 月球落体',params:{h:45,g:1.6,v0:20},case:'free'},
    {name:'P3 · 上抛与落体对比',params:{v0:30,g:9.8,h:45},case:'compare'},
  ],
  cases:[
    {id:'free',label:'自由落体'},
    {id:'up',label:'竖直上抛'},
    {id:'compare',label:'两者对比'},
  ],
  params:[
    {key:'h',label:'下落高度 h',unit:'m',min:5,max:100,step:1,default:45,damping:[20,45]},
    {key:'v0',label:'上抛初速度 v₀',unit:'m/s',min:5,max:50,step:1,default:30,damping:[20]},
    {key:'g',label:'重力加速度 g',unit:'m/s²',min:1,max:20,step:0.1,default:9.8,damping:[9.8]},
  ],
  toggles:[
    {key:'vec',label:'速度矢量',default:true},
    {key:'trail',label:'运动轨迹',default:true},
    {key:'strobe',label:'频闪等时点',default:true},
  ],
  graphTypes:[{id:'vt',label:'速度—时间 v-t'},{id:'yt',label:'位移—时间 y-t'}],
  graphVars:[{key:'main',label:'物体',color:C.green}],
  duration(ctx){return Math.max(solve(ctx).T,.5)},
  init(ctx){},
  draw(ctx,g){
    const q=solve(ctx),t=ctx.t;
    const yMax=Math.max(q.h,q.Hmax||0,q.vmax*q.T/2||0)*1.15;
    g.setWorld(-6,6,-yMax*.08,yMax*1.05,{l:50,r:24,t:22,b:30});
    g.begin('#ffffff');
    g.ground(0,-6,6);
    g.line(0,0,0,yMax,'#b8c8d6',1,[4,4]);
    g.text(1,yMax*.98,'y ↑','#6c7e91',11,'left');
    const yOf=tt=>{
      if(q.mode==='free')return q.h-.5*q.g*tt*tt;
      return q.v0*tt-.5*q.g*tt*tt;
    };
    const vOf=tt=>q.mode==='free'?-q.g*tt:q.v0-q.g*tt;
    // 对比：自由落体
    if(q.mode==='compare'){
      const Tf=Math.sqrt(2*q.h/q.g),pts=[];
      for(let k=0;k<=60;k++){const tt=Tf*k/60;pts.push([-2.5,q.h-.5*q.g*tt*tt])}
      g.trail(pts,'rgba(58,127,196,.55)',2);
      g.text(-2.5,q.h+2,'自由落体','#3a7fc4',10,'center');
    }
    const pts=[];const x0=q.mode==='free'?2.5:(q.mode==='compare'?2.5:0);
    for(let k=0;k<=70;k++){const tt=q.T*k/70;pts.push([x0,yOf(tt)])}
    if(ctx.v.trail)g.curve(pts,C.green,2.4);
    H.savedTrails(ctx,g);
    if(ctx.v.strobe){
      const n=Math.max(4,Math.floor(q.T/.15));
      for(let k=0;k<=n;k++){const tt=q.T*k/n;g.dot(x0,yOf(tt),2.4,'rgba(36,143,114,.5)')}
    }
    const y=yOf(t),v=vOf(t);
    g.dot(x0,y,7,C.green,'#ffffff');
    if(ctx.v.vec){
      const sc=Math.min(6,yMax)/Math.max(Math.abs(v),1)*.2;
      g.arrow(x0,y,x0,y+v*sc,v>=0?C.green:C.orange,'v',{width:2.6,head:9});
      g.arrow(x0,y,x0,y-1.5,C.red,'g',{width:1.8,head:7});
    }
    // 最高点
    if(q.mode!=='free'&&q.Hmax){g.dot(x0,q.Hmax,4,C.yellow);g.text(x0+1,q.Hmax,'最高点','#b89324',10,'left')}
    const vtxt=q.mode==='free'?'自由落体':q.mode==='up'?'竖直上抛':'两者对比';
    H.badge(g,12,10,[
      `模式：${vtxt}   g = ${M.fmt(q.g,1)} m/s²`,
      `t = ${M.fmt(t,2)} s   y = ${M.fmt(y,2)} m   v = ${M.fmt(v,2)} m/s`,
      q.mode==='free'?`落地时间 T = ${M.fmt(q.T,2)} s   落地速度 = ${M.fmt(q.vmax,1)} m/s`:
        `上升时间 = ${M.fmt(q.Tup,2)} s   最大高度 = ${M.fmt(q.Hmax,1)} m   总时间 = ${M.fmt(q.T,2)} s`,
    ]);
  },
  drawGraph(ctx,g){
    const q=solve(ctx),T=q.T,isV=ctx.graphType==='vt';
    const vmax=q.mode==='free'?q.vmax:q.v0;
    H.graphFrame(g,{xmin:0,xmax:T,ymin:isV?-(vmax*1.1):0,ymax:isV?vmax*1.1:Math.max(q.h,q.Hmax||0)*1.1,
      xlabel:'时间 t (s)',ylabel:isV?'速度 v (m/s)':'位移 y (m)',title:isV?'速度—时间':'位移—时间',nx:5,ny:4,xDigits:1,yDigits:0});
    if(isV){
      H.plot(g,t=>q.mode==='free'?-q.g*t:q.v0-q.g*t,0,T,C.green,2.4);
    }else{
      H.plot(g,t=>q.mode==='free'?q.h-.5*q.g*t*t:q.v0*t-.5*q.g*t*t,0,T,C.green,2.4);
    }
    H.cursor(g,ctx.t,0,T);
  },
  graphHover(ctx,g,px,py){const q=solve(ctx);const[wx]=g.U(px,py),t=M.clamp(wx,0,q.T);
    const y=q.mode==='free'?q.h-.5*q.g*t*t:q.v0*t-.5*q.g*t*t;
    const v=q.mode==='free'?-q.g*t:q.v0-q.g*t;
    return `t=${M.fmt(t,2)}s  y=${M.fmt(y,2)}m  v=${M.fmt(v,2)}m/s`},
  readouts(ctx){const q=solve(ctx),t=ctx.t,v=q.mode==='free'?-q.g*t:q.v0-q.g*t;
    const y=q.mode==='free'?q.h-.5*q.g*t*t:q.v0*t-.5*q.g*t*t;
    return [
      {label:'时刻 t',value:t,unit:'s',color:C.yellow},
      {label:'位置 y',value:y,unit:'m',color:C.green},
      {label:'速度 v',value:v,unit:'m/s',color:C.orange},
      {label:'重力加速度 g',value:q.g,unit:'m/s²',color:C.red},
    ]},
  features(ctx){const q=solve(ctx);return q.mode==='free'?[
    {label:'落地时间 T',value:M.fmt(q.T,2),unit:'s'},
    {label:'落地速度',value:M.fmt(q.vmax,1),unit:'m/s'},
    {label:'高度 h',value:M.fmt(q.h,0),unit:'m'},
  ]:[
    {label:'上升时间',value:M.fmt(q.Tup,2),unit:'s'},
    {label:'最大高度',value:M.fmt(q.Hmax,1),unit:'m'},
    {label:'落地速度',value:M.fmt(q.v0,1),unit:'m/s'},
    {label:'飞行时间',value:M.fmt(q.T,2),unit:'s'},
  ]},
  freeBody(ctx,g){g.setWorld(-10,10,-10,10);g.begin('#f6f9fb');g.setAspect(true);
    g.dot(0,0,6,C.green);
    g.arrow(0,0,0,-6,C.red,'mg',{labelOffset:13})},
  formulas:[
    {title:'自由落体（初速度为零）',eq:'v = gt，  h = ½gt²，  v² = 2gh',note:'自由落体是初速度为零、加速度为 g 的匀加速直线运动。'},
    {title:'竖直上抛（取向上为正）',eq:'v = v₀ − gt，  y = v₀t − ½gt²',note:'加速度恒为 −g，上升阶段减速，下降阶段加速。'},
    {title:'上升时间',eq:'t上 = v₀ / g',note:'最高点处速度为零。'},
    {title:'最大高度',eq:'H = v₀² / (2g)',note:'由 v²−v₀²=2ax 推导。'},
    {title:'对称性',eq:'t上 = t下，  v落 = −v₀',note:'落回抛出点时速度大小相等、方向相反。'},
  ],
  lesson:[
    {title:'自由落体',text:'忽略空气阻力，物体只在重力作用下从静止开始下落，是初速度为零的匀加速运动。',formula:'v=gt，h=½gt²',demo:{h:45}},
    {title:'重力加速度',text:'g 与纬度、高度有关，通常取 9.8 m/s²。月球上 g 约为地球的 1/6。',formula:'g ≈ 9.8 m/s²',demo:{g:1.6}},
    {title:'竖直上抛',text:'竖直上抛全程加速度恒为 −g，最高点速度为零但加速度仍为 −g。',formula:'v=v₀−gt',demo:{v0:30}},
    {title:'对称性',text:'上升与下降时间相等，落回抛出点速度大小等于初速度、方向相反。',formula:'t上=t下=v₀/g'},
  ],
  track(ctx){const q=solve(ctx),pts=[];for(let i=0;i<=70;i++){const t=q.T*i/70;
    pts.push([q.mode==='free'?2.5:0,q.mode==='free'?q.h-.5*q.g*t*t:q.v0*t-.5*q.g*t*t])}return pts},
  exportData(ctx){const q=solve(ctx),header=['t','y','v'],rows=[];
    for(let i=0;i<=100;i++){const t=q.T*i/100,y=q.mode==='free'?q.h-.5*q.g*t*t:q.v0*t-.5*q.g*t*t,v=q.mode==='free'?-q.g*t:q.v0-q.g*t;
      rows.push([M.fmt(t,3),M.fmt(y,3),M.fmt(v,3)])}return {header,rows}},
};
})();
