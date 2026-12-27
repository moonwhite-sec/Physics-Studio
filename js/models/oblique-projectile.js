/* 必修二 §5.4 斜抛运动 */
(function(){
'use strict';
const M=window.PM,H=window.H,C={blue:'#3a7fc4',orange:'#df7f3c',green:'#248f72',red:'#cf5454',yellow:'#b89324',purple:'#8669cb'};
window.MODELS=window.MODELS||{};
function solve(ctx){
  const v=ctx.p.v,ang=ctx.p.ang,g=ctx.p.g;
  const th=M.rad(ang),vx=v*Math.cos(th),vy=v*Math.sin(th);
  const T=2*vy/g,R=vx*T,Hmax=vy*vy/(2*g);
  return {v,ang,g,th,vx,vy,T,R,Hmax};
}
window.MODELS['oblique-projectile']={
  title:'斜抛运动',
  presets:[
    {name:'P0 · 45° 最大射程',params:{v:20,ang:45,g:9.8}},
    {name:'P1 · 高抛（大仰角）',params:{v:20,ang:65,g:9.8}},
    {name:'P2 · 低抛（小仰角）',params:{v:20,ang:25,g:9.8}},
    {name:'P3 · 互余角对比',params:{v:20,ang:30,g:9.8}},
  ],
  cases:[
    {id:'single',label:'单轨迹'},
    {id:'angles',label:'多角度叠加'},
    {id:'complement',label:'互余角射程相同'},
  ],
  params:[
    {key:'v',label:'初速度 v',unit:'m/s',min:5,max:50,step:1,default:20,damping:[20]},
    {key:'ang',label:'抛射角 θ',unit:'°',min:5,max:85,step:1,default:45,damping:[45]},
    {key:'g',label:'重力加速度 g',unit:'m/s²',min:1,max:20,step:0.1,default:9.8,damping:[9.8]},
  ],
  toggles:[
    {key:'vec',label:'速度矢量分解',default:true},
    {key:'trail',label:'运动轨迹',default:true},
    {key:'proj',label:'分运动投影',default:true},
    {key:'apex',label:'最高点标注',default:true},
  ],
  graphTypes:[{id:'pos',label:'位置随时间'},{id:'vel',label:'速度随时间'}],
  graphVars:[{key:'x',label:'x 方向',color:C.blue},{key:'y',label:'y 方向',color:C.green}],
  duration(ctx){return Math.max(solve(ctx).T,.5)},
  init(ctx){},
  draw(ctx,g){
    const q=solve(ctx),t=Math.min(ctx.t,q.T);
    const R=q.R,Hmax=q.Hmax;
    g.setWorld(-R*.05,R*1.1,-Hmax*.12,Hmax*1.2,{l:50,r:24,t:22,b:32});
    g.begin('#ffffff');
    const compact=g.w<520;
    g.bgGrid(Hmax/4,'#eef2f6');
    g.ground(0,-R*.05,R*1.1);
    function traj(v,ang){const th=M.rad(ang),vx=v*Math.cos(th),vy=v*Math.sin(th),TT=2*vy/g;
      const pts=[];for(let k=0;k<=60;k++){const tt=TT*k/60;pts.push([vx*tt,vy*tt-.5*g*tt*tt])}return pts}
    if(ctx.caseId==='angles'){
      [15,30,45,60,75].forEach(a=>g.trail(traj(q.v,a),'rgba(58,127,196,.4)',1.6));
    }else if(ctx.caseId==='complement'){
      g.trail(traj(q.v,q.ang),C.green,2.2);
      g.trail(traj(q.v,90-q.ang),C.purple,2.2,[5,4]);
      g.text(R*.3,Hmax*1.1,'互余角射程相同','#8669cb',11,'center');
    }
    const pts=[];for(let k=0;k<=80;k++){const tt=q.T*k/80;pts.push([q.vx*tt,q.vy*tt-.5*q.g*tt*tt])}
    if(ctx.v.trail)g.curve(pts,C.green,2.4);
    H.savedTrails(ctx,g);
    // 最高点
    if(ctx.v.apex){g.dot(q.R/2,Hmax,4,C.yellow);g.text(q.R/2,Hmax+2,'最高点','#b89324',10,'center')}
    // 当前
    const x=q.vx*t,y=q.vy*t-.5*q.g*t*t,curvy=q.vy-q.g*t;
    if(ctx.v.proj){g.line(x,0,x,y,'#8fa0b0',1,[4,4]);g.line(0,y,x,y,'#8fa0b0',1,[4,4])}
    g.dot(x,y,7,C.green,'#ffffff');
    if(ctx.v.vec){
      const sc=Math.min(R,Hmax)/Math.max(Math.hypot(q.vx,curvy),1)*.25;
      g.arrow(x,y,x+q.vx*sc,y,C.blue,'vx',{width:2.2,head:8});
      g.arrow(x,y,x,y+curvy*sc,C.orange,'vy',{width:2.2,head:8});
      g.arrow(x,y,x+q.vx*sc,y+curvy*sc,C.red,'v',{width:2.6,head:9,labelOffset:compact?(curvy>=0?28:-16):14});
      g.decompose(x,y,q.vx*sc,curvy*sc,'#8fa0b0');
    }
    H.badge(g,12,10,[
      `v = ${M.fmt(q.v,1)} m/s   θ = ${M.fmt(q.ang,0)}°   g = ${M.fmt(q.g,1)} m/s²`,
      `射程 R = ${M.fmt(q.R,1)} m   最大高度 H = ${M.fmt(q.Hmax,1)} m   飞行时间 T = ${M.fmt(q.T,2)} s`,
      `vx = ${M.fmt(q.vx,1)}（恒定）   vy = ${M.fmt(q.vy,1)} − ${M.fmt(q.g,1)}t`,
    ]);
  },
  drawGraph(ctx,g){
    const q=solve(ctx),T=q.T,isPos=ctx.graphType==='pos';
    const ymax=isPos?Math.max(q.Hmax,q.R)*1.1:Math.max(q.v,q.vy)*1.15;
    H.graphFrame(g,{xmin:0,xmax:T,ymin:isPos?0:-q.vy*1.15,ymax,xlabel:'时间 t (s)',
      ylabel:isPos?'位置 (m)':'速度 (m/s)',title:isPos?'位置—时间':'速度—时间',nx:5,ny:4,xDigits:1,yDigits:0});
    if(isPos){
      if(ctx.graphVars.x)H.plot(g,t=>q.vx*t,0,T,C.blue,2);
      if(ctx.graphVars.y)H.plot(g,t=>q.vy*t-.5*q.g*t*t,0,T,C.green,2);
    }else{
      if(ctx.graphVars.x)H.plot(g,t=>q.vx,0,T,C.blue,2);
      if(ctx.graphVars.y)H.plot(g,t=>q.vy-q.g*t,0,T,C.orange,2);
      H.plot(g,t=>Math.hypot(q.vx,q.vy-q.g*t),0,T,C.red,1.5,[5,4]);
    }
    H.cursor(g,ctx.t,0,T);
  },
  graphHover(ctx,g,px,py){const q=solve(ctx);const[wx]=g.U(px,py),t=M.clamp(wx,0,q.T);
    return `t=${M.fmt(t,2)}s  x=${M.fmt(q.vx*t,1)}m  y=${M.fmt(q.vy*t-.5*q.g*t*t,1)}m`},
  readouts(ctx){const q=solve(ctx),t=ctx.t,vy=q.vy-q.g*t;return [
    {label:'时刻 t',value:t,unit:'s',color:C.yellow},
    {label:'水平位移 x',value:q.vx*t,unit:'m',color:C.blue},
    {label:'竖直位移 y',value:q.vy*t-.5*q.g*t*t,unit:'m',color:C.green},
    {label:'水平速度 vx',value:q.vx,unit:'m/s',color:C.blue},
    {label:'竖直速度 vy',value:vy,unit:'m/s',color:C.orange},
    {label:'合速度 v',value:Math.hypot(q.vx,vy),unit:'m/s',color:C.red},
  ]},
  features(ctx){const q=solve(ctx);return [
    {label:'射程 R',value:M.fmt(q.R,1),unit:'m'},
    {label:'最大高度 H',value:M.fmt(q.Hmax,1),unit:'m'},
    {label:'飞行时间 T',value:M.fmt(q.T,2),unit:'s'},
    {label:'落回同高速度',value:M.fmt(q.v,1),unit:'m/s'},
    {label:'45°最大射程',value:M.fmt(q.v*q.v/q.g,1),unit:'m'},
  ]},
  freeBody(ctx,g){g.setWorld(-10,10,-10,10);g.begin('#f6f9fb');g.setAspect(true);
    g.dot(0,0,6,C.green);
    const th=M.rad(ctx.p.ang);
    g.arrow(0,0,6*Math.cos(th),6*Math.sin(th),C.green,'v₀',{labelOffset:13});
    g.arrow(0,0,0,-6,C.red,'mg',{labelOffset:13})},
  formulas:[
    {title:'初速度分解',eq:'v_x = v·cosθ，  v_y = v·sinθ',note:'斜抛初速度分解为水平与竖直两个分量。'},
    {title:'位置方程',eq:'x = v_x·t，  y = v_y·t − ½gt²',note:'水平匀速、竖直上抛的合成。'},
    {title:'速度方程',eq:'v_x = v·cosθ（恒定），  v_y = v·sinθ − gt',note:'竖直方向速度随时间均匀减小。'},
    {title:'飞行时间',eq:'T = 2v·sinθ / g',note:'落回同一高度所需时间。'},
    {title:'射程',eq:'R = v²·sin2θ / g',note:'θ=45° 时 sin2θ 最大，射程最大。'},
    {title:'最大高度',eq:'H = v²·sin²θ / (2g)',note:'最高点处竖直速度为零。'},
    {title:'互余角性质',eq:'R(θ) = R(90°−θ)',note:'抛射角互余时射程相同（同高抛出与落地）。'},
  ],
  lesson:[
    {title:'分解为两个运动',text:'斜抛可分解为水平匀速与竖直上抛。最高点处竖直速度为零，但水平速度不为零，合速度最小。',formula:'vx=v·cosθ，vy=v·sinθ−gt'},
    {title:'射程与角度',text:'射程 R=v²sin2θ/g，θ=45° 时最大。互余的两个角射程相同。',formula:'R = v²sin2θ/g',demo:{ang:30}},
    {title:'最大高度',text:'最大高度由竖直分速度决定，仰角越大越高，但射程不一定越大。',formula:'H = v²sin²θ/(2g)',demo:{ang:70}},
    {title:'对称性',text:'上升与下降过程关于最高点对称：落回同高时速度大小等于初速度，落点速度与抛出角关于水平对称。',formula:'v落 = v₀'},
  ],
  track(ctx){const q=solve(ctx),pts=[];for(let i=0;i<=80;i++){const t=q.T*i/80;pts.push([q.vx*t,q.vy*t-.5*q.g*t*t])}return pts},
  exportData(ctx){const q=solve(ctx),header=['t','x','y','vx','vy','v'],rows=[];
    for(let i=0;i<=100;i++){const t=q.T*i/100,vy=q.vy-q.g*t;rows.push([M.fmt(t,3),M.fmt(q.vx*t,3),M.fmt(q.vy*t-.5*q.g*t*t,3),M.fmt(q.vx,3),M.fmt(vy,3),M.fmt(Math.hypot(q.vx,vy),3)])}
    return {header,rows}},
};
})();
