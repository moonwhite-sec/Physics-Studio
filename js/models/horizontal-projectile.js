/* 必修二 §5.3 平抛运动 */
(function(){
'use strict';
const M=window.PM,H=window.H,C={blue:'#3a7fc4',orange:'#df7f3c',green:'#248f72',red:'#cf5454',yellow:'#b89324',purple:'#8669cb'};
window.MODELS=window.MODELS||{};
function solve(ctx){
  const v0=ctx.p.v0,h=ctx.p.h,g=ctx.p.g;
  const T=Math.sqrt(2*h/g),R=v0*T;
  return {v0,h,g,T,R};
}
window.MODELS['horizontal-projectile']={
  title:'平抛运动',
  presets:[
    {name:'P0 · 标准平抛',params:{v0:20,h:20,g:9.8}},
    {name:'P1 · 大初速度',params:{v0:35,h:20,g:9.8}},
    {name:'P2 · 高处平抛',params:{v0:20,h:45,g:9.8}},
    {name:'P3 · 月球重力',params:{v0:20,h:20,g:1.6}},
  ],
  cases:[
    {id:'single',label:'单轨迹'},
    {id:'compare',label:'不同初速度对比'},
    {id:'compareH',label:'不同高度对比'},
  ],
  params:[
    {key:'v0',label:'初速度 v₀',unit:'m/s',min:5,max:50,step:1,default:20,damping:[20]},
    {key:'h',label:'弹出高度 h',unit:'m',min:5,max:60,step:1,default:20,damping:[20]},
    {key:'g',label:'重力加速度 g',unit:'m/s²',min:1,max:20,step:0.1,default:9.8,damping:[9.8]},
  ],
  toggles:[
    {key:'vec',label:'速度矢量分解（vx / vy）',default:true},
    {key:'trail',label:'运动轨迹',default:true},
    {key:'strobe',label:'频闪等时点',default:true},
    {key:'proj',label:'分运动投影虚线',default:true},
    {key:'grid',label:'网格',default:true},
  ],
  graphTypes:[{id:'pos',label:'位置随时间'},{id:'vel',label:'速度随时间'}],
  graphVars:[
    {key:'x',label:'x 方向',color:C.blue},
    {key:'y',label:'y 方向',color:C.green},
  ],
  duration(ctx){return Math.max(solve(ctx).T,.5)},
  init(ctx){},

  draw(ctx,g){
    const q=solve(ctx),t=Math.min(ctx.t,q.T);
    const R=q.R;
    g.setWorld(-R*.08,R*1.12,-q.h*.12,q.h*1.08,{l:50,r:24,t:22,b:32});
    g.begin('#ffffff');
    if(ctx.v.grid)g.bgGrid(q.h/5,'#eef2f6');
    // 地面与高度
    g.ground(0,-R*.08,R*1.12);
    g.line(0,0,0,q.h,'#b8c8d6',1,[4,4]);
    g.line(0,q.h,R*1.1,q.h,'#b8c8d6',1,[4,4]);
    g.text(1,q.h*1.03,`h = ${M.fmt(q.h,0)} m`,'#6c7e91',11,'left');
    // 比较轨迹
    if(ctx.caseId==='compare'){
      [q.v0*.6,q.v0*1.4].forEach((v,i)=>{
        const pts=[];for(let k=0;k<=60;k++){const tt=q.T*k/60;pts.push([v*tt,q.h-.5*q.g*tt*tt])}
        g.trail(pts,i?'rgba(134,105,203,.5)':'rgba(58,127,196,.5)',1.8);
      });
    }else if(ctx.caseId==='compareH'){
      [q.h*.6,q.h*1.4].forEach((hh,i)=>{
        const TT=Math.sqrt(2*hh/q.g),pts=[];
        for(let k=0;k<=60;k++){const tt=TT*k/60;pts.push([q.v0*tt,hh-.5*q.g*tt*tt])}
        g.trail(pts,i?'rgba(134,105,203,.5)':'rgba(58,127,196,.5)',1.8);
      });
    }
    // 主轨迹
    const pts=[];for(let k=0;k<=80;k++){const tt=q.T*k/80;pts.push([q.v0*tt,q.h-.5*q.g*tt*tt])}
    if(ctx.v.trail)g.curve(pts,C.green,2.4);
    H.savedTrails(ctx,g);
    // 频闪点
    if(ctx.v.strobe){
      const n=Math.max(3,Math.floor(q.T/0.1));
      for(let k=0;k<=n;k++){const tt=q.T*k/n;g.dot(q.v0*tt,q.h-.5*q.g*tt*tt,2.5,'rgba(36,143,114,.55)')}
    }
    // 当前位置
    const x=q.v0*t,y=q.h-.5*q.g*t*t;
    // 投影
    if(ctx.v.proj){
      g.line(x,0,x,y,'#8fa0b0',1,[4,4]);
      g.line(0,y,x,y,'#8fa0b0',1,[4,4]);
    }
    g.dot(x,y,7,C.green,'#ffffff');
    // 速度分解
    if(ctx.v.vec){
      const vy=-q.g*t;
      const sc=Math.min(R,q.h)/Math.max(Math.hypot(q.v0,vy),1)*.28;
      g.arrow(x,y,x+q.v0*sc,y,C.blue,'vx',{width:2.2,head:8});
      g.arrow(x,y,x,y+vy*sc,C.orange,'vy',{width:2.2,head:8});
      g.arrow(x,y,x+q.v0*sc,y+vy*sc,C.red,'v',{width:2.6,head:9});
      g.decompose(x,y,q.v0*sc,vy*sc,'#8fa0b0');
    }
    H.badge(g,12,10,[
      `初速度 v₀ = ${M.fmt(q.v0,1)} m/s   高度 h = ${M.fmt(q.h,0)} m   g = ${M.fmt(q.g,1)} m/s²`,
      `落地时间 T = ${M.fmt(q.T,2)} s   水平射程 R = ${M.fmt(q.R,1)} m`,
      `vx = ${M.fmt(q.v0,1)} m/s（恒定）   vy = −${M.fmt(q.g*t,1)} m/s`,
    ]);
  },

  drawGraph(ctx,g){
    const q=solve(ctx),T=q.T;
    const isPos=ctx.graphType==='pos';
    const ymax=isPos?Math.max(q.h,q.R)*1.1:Math.max(q.v0,q.g*T)*1.15;
    H.graphFrame(g,{xmin:0,xmax:T,ymin:isPos?0:-q.g*T*1.15,ymax,xlabel:'时间 t (s)',
      ylabel:isPos?'位置 (m)':'速度 (m/s)',title:isPos?'位置—时间':'速度—时间',nx:5,ny:4,xDigits:1,yDigits:0});
    if(isPos){
      if(ctx.graphVars.x)H.plot(g,t=>q.v0*t,0,T,C.blue,2);
      if(ctx.graphVars.y)H.plot(g,t=>q.h-.5*q.g*t*t,0,T,C.green,2);
    }else{
      if(ctx.graphVars.x)H.plot(g,t=>q.v0,0,T,C.blue,2);
      if(ctx.graphVars.y)H.plot(g,t=>-q.g*t,0,T,C.orange,2);
      H.plot(g,t=>Math.hypot(q.v0,q.g*t),0,T,C.red,1.5,[5,4]);
    }
    H.cursor(g,ctx.t,0,T);
  },
  graphHover(ctx,g,px,py){const q=solve(ctx);const[wx]=g.U(px,py),t=M.clamp(wx,0,q.T);
    return `t=${M.fmt(t,2)}s  x=${M.fmt(q.v0*t,1)}m  y=${M.fmt(q.h-.5*q.g*t*t,1)}m  vy=${M.fmt(-q.g*t,1)}m/s`},

  readouts(ctx){const q=solve(ctx),t=ctx.t;return [
    {label:'时刻 t',value:t,unit:'s',color:C.yellow},
    {label:'水平位移 x',value:q.v0*t,unit:'m',color:C.blue},
    {label:'竖直位移 y',value:q.h-.5*q.g*t*t,unit:'m',color:C.green},
    {label:'水平速度 vx',value:q.v0,unit:'m/s',color:C.blue},
    {label:'竖直速度 vy',value:-q.g*t,unit:'m/s',color:C.orange},
    {label:'合速度 v',value:Math.hypot(q.v0,q.g*t),unit:'m/s',color:C.red},
  ]},
  features(ctx){const q=solve(ctx);const vf=Math.hypot(q.v0,q.g*q.T);
    return [
      {label:'落地时间 T',value:M.fmt(q.T,2),unit:'s'},
      {label:'水平射程 R',value:M.fmt(q.R,1),unit:'m'},
      {label:'落地竖直速度',value:M.fmt(q.g*q.T,1),unit:'m/s'},
      {label:'落地合速度',value:M.fmt(vf,1),unit:'m/s'},
      {label:'落地速度偏角',value:M.fmt(M.deg(Math.atan(q.g*q.T/q.v0)),1),unit:'°'},
    ]},
  freeBody(ctx,g){g.setWorld(-10,10,-10,10);g.begin('#f6f9fb');g.setAspect(true);
    g.dot(0,0,6,C.green);
    g.arrow(0,0,6,0,C.blue,'vx',{labelOffset:13});
    g.arrow(0,0,0,-6,C.orange,'mg',{labelOffset:13})},
  formulas:[
    {title:'运动的分解',eq:'水平：匀速直线运动    竖直：自由落体',note:'平抛运动可分解为水平方向的匀速直线运动与竖直方向的自由落体运动，二者互不影响。'},
    {title:'位置方程',eq:'x = v₀t，  y = h − ½gt²',note:'以抛出点为原点，水平为 x 轴、竖直向下为 y 轴正方向时：x=v₀t，y=½gt²（若从抛出点计下落距离）。'},
    {title:'速度方程',eq:'v_x = v₀（恒定），  v_y = gt',note:'水平速度不变，竖直速度随时间线性增大。'},
    {title:'落地时间（由高度决定）',eq:'T = √(2h / g)',note:'落地时间只由高度 h 和重力加速度 g 决定，与初速度 v₀ 无关。'},
    {title:'水平射程',eq:'R = v₀·T = v₀·√(2h/g)',note:'射程由初速度与落地时间共同决定。'},
    {title:'轨迹方程（抛物线）',eq:'y = (g / 2v₀²)·x²',note:'消去 t 得抛物线方程，说明平抛轨迹是抛物线。'},
  ],
  lesson:[
    {title:'分解思想',text:'平抛运动是二维曲线运动，但可拆成两个熟悉的一维运动：水平匀速、竖直自由落体。分解与合成是解决曲线运动的基本方法。',formula:'vx=v₀，vy=gt'},
    {title:'水平方向',text:'水平方向不受力（忽略空气阻力），速度始终为 v₀，位移随时间均匀增加。',formula:'x = v₀t'},
    {title:'竖直方向',text:'竖直方向只受重力，初速度为零，是自由落体运动。',formula:'y = ½gt²，vy = gt'},
    {title:'落地时间只由高度决定',text:'改变初速度，落地时间不变；改变高度，落地时间才变。这正是分运动独立性的体现。',formula:'T = √(2h/g)',demo:{h:40}},
    {title:'轨迹是抛物线',text:'消去时间 t 后得到 y 与 x 的二次函数关系，即抛物线。增大初速度，抛物线变得更"平"。',formula:'y = gx²/(2v₀²)'},
  ],
  track(ctx){const q=solve(ctx),pts=[];for(let i=0;i<=80;i++){const t=q.T*i/80;pts.push([q.v0*t,q.h-.5*q.g*t*t])}return pts},
  exportData(ctx){const q=solve(ctx),header=['t','x','y','vx','vy','v'],rows=[];
    for(let i=0;i<=100;i++){const t=q.T*i/100,vy=-q.g*t;rows.push([M.fmt(t,3),M.fmt(q.v0*t,3),M.fmt(q.h-.5*q.g*t*t,3),M.fmt(q.v0,3),M.fmt(vy,3),M.fmt(Math.hypot(q.v0,vy),3)])}
    return {header,rows}},
};
})();
