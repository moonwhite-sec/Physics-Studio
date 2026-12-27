/* ============================================================
   必修二 §5.2 小船渡河（速度合成与分解）
   ============================================================ */
(function(){
'use strict';
const M=window.PM,H=window.H;
window.MODELS=window.MODELS||{};

const C={blue:'#3a7fc4',orange:'#df7f3c',green:'#248f72',red:'#cf5454',yellow:'#b89324',purple:'#8669cb',cyan:'#299aa8'};

/* 根据情形计算实际船头角(度)与物理量 */
function solve(ctx){
  const d=ctx.p.d,u=ctx.p.u,v=ctx.p.v;
  let theta;
  if(ctx.caseId==='minTime') theta=0;
  else if(ctx.caseId==='minDist'){
    if(v>u) theta=M.deg(Math.asin(M.clamp(u/v,0,1)));      // 合速度⊥河岸
    else    theta=M.deg(Math.acos(M.clamp(v/u,0,1)));      // 合速度⊥船速(最小航程)
  } else theta=ctx.p.theta;
  const th=M.rad(theta);
  const vx=u-v*Math.sin(th), vy=v*Math.cos(th);
  const speed=M.hypot(vx,vy);
  const T=vy>0.02?d/vy:0;
  const drift=vx*T;
  return {d,u,v,theta,vx,vy,speed,T,drift,
    canVertical:v>u, minDist:v>u?d:Math.hypot(d,drift)};
}

window.MODELS['boat-crossing']={
  title:'小船渡河',
  presets:[
    {name:'P0 · 基础渡河',params:{d:200,u:5,v:10,theta:0},case:'minTime'},
    {name:'P1 · 最短时间',params:{d:200,u:5,v:10},case:'minTime'},
    {name:'P2 · 最短位移（v>u）',params:{d:200,u:5,v:10},case:'minDist'},
    {name:'P3 · 水速大于船速（v<u）',params:{d:200,u:8,v:5},case:'minDist'},
    {name:'P4 · 任意偏航角',params:{d:200,u:5,v:10,theta:30},case:'custom'},
  ],
  cases:[
    {id:'minTime',label:'最短时间'},
    {id:'minDist',label:'最短位移'},
    {id:'custom',label:'任意角度'},
  ],
  params:[
    {key:'d',label:'河宽 d',unit:'m',min:50,max:500,step:10,default:200,digits:0},
    {key:'u',label:'水流速度 u',unit:'m/s',min:0,max:12,step:0.5,default:5,damping:[0]},
    {key:'v',label:'船相对水速度 v',unit:'m/s',min:1,max:15,step:0.5,default:10,damping:[5,8]},
    {key:'theta',label:'船头角 θ',unit:'°',min:-80,max:80,step:1,default:30,damping:[0]},
  ],
  toggles:[
    {key:'vec',label:'速度矢量分解（vx / vy / v合）',default:true},
    {key:'circle',label:'速度矢量圆',default:true},
    {key:'trail',label:'船运动轨迹',default:true},
    {key:'grid',label:'网格与河岸刻度',default:true},
  ],
  graphTypes:[
    {id:'pos',label:'位置随时间'},
    {id:'vel',label:'速度随时间'},
    {id:'scan',label:'渡河时间扫描'},
  ],
  graphVars:[
    {key:'x',label:'x（顺流位移）',color:C.blue},
    {key:'y',label:'y（渡河位移）',color:C.green},
  ],

  duration(ctx){return Math.max(solve(ctx).T,.5)},
  init(ctx){ctx.s.savedTrails=ctx.s.savedTrails||[]},
  onCase(ctx){/* 情形切换由 solve 自动处理 */},

  draw(ctx,g){
    const q=solve(ctx),d=q.d;
    // 世界坐标：x 沿河岸，y 渡河方向。船从(0,0)到对岸 y=d
    const xr=Math.max(q.drift, q.u*q.T)*1.3+20;
    g.setWorld(-xr*.15,xr,-d*.12,d*1.12,{l:46,r:24,t:22,b:30});
    g.begin('#ffffff');
    const compact=g.w<520; // 竖屏手机：画布较窄，文字改用像素定位并拉开间距

    // 河水背景（上下岸之间）
    g.poly([[-xr*2,-d*.12],[xr*2,-d*.12],[xr*2,d*1.12],[-xr*2,d*1.12]],'#f2f6f9');
    // 河岸
    g.line(-xr*2,0,xr*2,0,'#7d9b5c',3);
    g.line(-xr*2,d,xr*2,d,'#7d9b5c',3);
    g.text(2,d*1.03,'对岸','#7d9b5c',12,'left');
    if(compact){
      const [originX]=g.P(0,0),[,bottomLabelY]=g.P(0,-d*.05);
      g.textPx(originX-8,bottomLabelY,'出发岸','#7d9b5c',11,'right');
    }else g.text(2,-d*.05,'出发岸','#7d9b5c',11,'left');

    // 网格
    if(ctx.v.grid){
      for(let x=0;x<=xr;x+=d/5)g.line(x,0,x,d,'#f0f5f8',1,[3,5]);
      for(let y=0;y<d;y+=d/4)g.line(-xr*.15,y,xr,y,'#f0f5f8',1,[3,5]);
    }
    // 水流方向箭头
    for(let y=d*.2;y<d;y+=d*.35){
      g.arrow(-xr*.1,y,-xr*.1+q.u*3,y,C.blue,null,{width:1.6,head:7});
    }
    if(compact){
      const [,topLabelY]=g.P(0,d*1.03);
      g.textPx(g.w-24,topLabelY,'水流 →','#3a7fc4',11,'right');
    }else g.text(-xr*.12,d*1.03,'水流 →','#3a7fc4',11,'left');

    const t=ctx.t;
    const bx=q.vx*t, by=q.vy*t;

    // 保存的轨迹
    H.savedTrails(ctx,g);
    // 当前轨迹
    if(ctx.v.trail){
      const pts=[];for(let i=0;i<=60;i++){const tt=q.T*i/60;pts.push([q.vx*tt,q.vy*tt])}
      g.trail(pts,'rgba(36,143,114,.55)',2);
    }
    // 起点/终点
    g.dot(0,0,5,'#1b2c3b');
    g.dot(0,d,5,'#1b2c3b');
    // 船
    g.dot(bx,by,7,C.green,'#ffffff');
    if(compact){
      const [boatPx,boatPy]=g.P(bx,by);
      g.textPx(boatPx-10,boatPy-12,'船',C.green,11,'right','middle','600');
    }else g.text(bx,by+12,'船',C.green,11,'center');

    // 速度矢量分解（画在船位置）
    if(ctx.v.vec){
      const sc=Math.min(xr,d)/Math.max(q.speed,1)*0.22;
      g.arrow(bx,by,bx+q.vx*sc,by,C.orange,'vx',{width:2.2,head:8});
      g.arrow(bx,by,bx,by+q.vy*sc,C.blue,'vy',{width:2.2,head:8,labelOffset:compact?-14:14});
      g.arrow(bx,by,bx+q.vx*sc,by+q.vy*sc,C.green,'v合',{width:2.6,head:9,labelOffset:compact?24:14});
      g.decompose(bx,by,q.vx*sc,q.vy*sc,'#8fa0b0');
      // 船头方向
      const th=M.rad(q.theta);
      g.arrow(bx,by,bx-4*Math.sin(th),by+4*Math.cos(th),C.yellow,null,{width:1.4,head:6});
    }

    // 速度矢量圆（右上角 inset，像素坐标）
    if(ctx.v.circle) drawVelocityCircle(g,q);

    // 情形角标
    const caseName={minTime:'最短时间',minDist:'最短位移',custom:'任意角度'}[ctx.caseId]||'';
    H.badge(g,12,10,[
      `河宽 d = ${M.fmt(d,0)} m   水速 u = ${M.fmt(q.u,1)} m/s`,
      `船速 v = ${M.fmt(q.v,1)} m/s   船头角 θ = ${M.fmt(q.theta,1)}°`,
      `合速度 v合 = ${M.fmt(q.speed,2)} m/s   渡河时间 T = ${M.fmt(q.T,2)} s`,
      `情形：${caseName}${q.canVertical?'（可垂直渡河）':'（v<u，不能垂直到达）'}`,
    ]);
  },

  drawGraph(ctx,g){
    const q=solve(ctx),T=Math.max(q.T,.5);
    const type=ctx.graphType||'pos';
    if(type==='scan'){drawScan(g,ctx,q);return}
    const isPos=type==='pos';
    const ymax=isPos?Math.max(q.d,Math.abs(q.drift))*1.1:Math.max(q.u+q.v,1)*1.15;
    const ymin=isPos?0:Math.min(-q.v,q.u)-1;
    H.graphFrame(g,{xmin:0,xmax:T,ymin,ymax,xlabel:'时间 t (s)',
      ylabel:isPos?'位置 (m)':'速度 (m/s)',title:isPos?'位置—时间':'速度—时间',
      nx:5,ny:4,xDigits:1,yDigits:0});
    const xmax=T;
    if(isPos){
      if(ctx.graphVars.x) H.plot(g,t=>q.vx*t,0,xmax,C.blue,2);
      if(ctx.graphVars.y) H.plot(g,t=>q.vy*t,0,xmax,C.green,2);
    }else{
      if(ctx.graphVars.x) H.plot(g,t=>q.vx,0,xmax,C.blue,2);
      if(ctx.graphVars.y) H.plot(g,t=>q.vy,0,xmax,C.green,2);
      H.plot(g,t=>q.speed,0,xmax,C.yellow,1.5,[5,4]);
    }
    H.cursor(g,ctx.t,0,xmax);
  },

  graphHover(ctx,g,px,py){
    const q=solve(ctx),T=Math.max(q.T,.5);
    const[wx]=g.U(px,py);const t=M.clamp(wx,0,T);
    return `t=${M.fmt(t,2)}s  x=${M.fmt(q.vx*t,1)}m  y=${M.fmt(q.vy*t,1)}m`;
  },

  readouts(ctx){
    const q=solve(ctx),t=ctx.t;
    return [
      {label:'时刻 t',value:t,unit:'s',color:C.yellow},
      {label:'顺流位移 x',value:q.vx*t,unit:'m',color:C.blue},
      {label:'渡河位移 y',value:q.vy*t,unit:'m',color:C.green},
      {label:'船头角 θ',value:q.theta,unit:'°',color:C.yellow},
      {label:'合速度大小',value:q.speed,unit:'m/s',color:C.green},
      {label:'合速度方向',value:M.deg(Math.atan2(q.vy,q.vx)),unit:'°',color:C.purple},
    ];
  },
  features(ctx){
    const q=solve(ctx);
    return [
      {label:'渡河时间 T',value:M.fmt(q.T,2),unit:'s'},
      {label:'顺流漂移 x',value:M.fmt(q.drift,2),unit:'m'},
      {label:'实际航程',value:M.fmt(q.minDist,2),unit:'m'},
      {label:'能否垂直渡河',value:q.canVertical?'能':'不能',unit:''},
    ];
  },

  freeBody(ctx,g){
    g.setWorld(-10,10,-10,10);g.begin('#f6f9fb');g.setAspect(true);
    g.dot(0,0,5,'#1b2c3b');
    g.arrow(0,0,5,0,C.orange,'水速 u',{labelOffset:13});
    g.arrow(0,0,0,5,C.blue,'船速 v',{labelOffset:13});
    g.arrow(0,0,5,5,C.green,'合速度',{labelOffset:13});
    g.decompose(0,0,5,5,'#8fa0b0');
  },

  formulas:[
    {title:'速度合成（矢量关系）',eq:'v⃗合 = v⃗船 + v⃗水',note:'船相对水的速度 v船 与水流速度 v水 的矢量和即船对地速度。分运动相互独立。'},
    {title:'正交分解',eq:'v_x = u − v·sinθ，  v_y = v·cosθ',note:'θ 为船头相对垂直河岸方向偏向上游的夹角；vy 决定渡河的快慢。'},
    {title:'渡河时间（由 vy 决定）',eq:'T = d / v_y = d / (v·cosθ)',note:'水速不影响渡河时间，只影响顺流漂移。'},
    {title:'最短时间：θ = 0',eq:'T_{\\min} = d / v，  x = u·d / v',note:'船头垂直对岸时 vy 最大，渡河时间最短。'},
    {title:'最短位移（v > u）',eq:'sinθ = u/v，  T = d / √(v²−u²)',note:'合速度垂直河岸，位移恰为河宽 d，此时航程最短。'},
    {title:'最短位移（v < u）',eq:'cosθ = v/u，  x_{\\min} = d·√(u²−v²)/v',note:'船速小于水速时无法垂直到达，合速度与船速垂直时航程最短。'},
  ],
  lesson:[
    {title:'分运动独立性',text:'把渡河看成两个互相独立的分运动：沿垂直河岸方向的匀速运动与沿水流方向的匀速运动。二者互不干扰。',formula:'vy = v·cosθ，  vx = u − v·sinθ',demo:{theta:0}},
    {title:'什么决定渡河时间',text:'只有垂直河岸方向的速度 vy 决定渡河时间。水再急，只要 vy 不变，渡河时间就不变。',formula:'T = d / vy',demo:{theta:0}},
    {title:'最短时间',text:'当船头垂直对岸时 vy 最大，渡河时间最短；但会被水流冲向下游一段距离。',formula:'Tmin = d/v， 漂移 x = uT',demo:{theta:0}},
    {title:'最短位移',text:'若船速大于水速，令合速度垂直河岸即可直达正对岸；若船速小于水速，则只能做到航程最短。',formula:'v>u: sinθ=u/v；v<u: cosθ=v/u',demo:{theta:30}},
    {title:'速度矢量圆',text:'以船速 v 为半径作圆，水速矢量末端在圆上移动。合速度是圆心到圆上该点的矢量——把抽象的极值问题变成几何直观。',formula:'v⃗合 = v⃗船 + v⃗水'},
  ],

  track(ctx){
    const q=solve(ctx),pts=[];
    for(let i=0;i<=80;i++){const t=q.T*i/80;pts.push([q.vx*t,q.vy*t])}
    return pts;
  },
  exportData(ctx){
    const q=solve(ctx),header=['t','x','y','vx','vy'],rows=[];
    for(let i=0;i<=100;i++){const t=q.T*i/100;rows.push([M.fmt(t,3),M.fmt(q.vx*t,3),M.fmt(q.vy*t,3),M.fmt(q.vx,3),M.fmt(q.vy,3)])}
    return {header,rows};
  },
};

/* 速度矢量圆 inset（像素坐标） */
function drawVelocityCircle(g,q){
  const c=g.ctx;
  const cx=g.w-78,cy=g.h-78,R=Math.min(50,Math.max(34,q.v/q.v*44));
  c.save();
  c.fillStyle='rgba(255,255,255,.78)';c.strokeStyle='#d6e1e9';c.lineWidth=1;
  roundRect(c,cx-R-14,cy-R-14,2*R+28,2*R+28,10);c.fill();c.stroke();
  // 圆（船速端点轨迹）
  c.beginPath();c.arc(cx,cy,R,0,Math.PI*2);c.strokeStyle='#b8c8d6';c.setLineDash([4,4]);c.stroke();c.setLineDash([]);
  const sc=R/Math.max(q.v,q.u,1)*0.92;
  const ux=cx+q.u*sc,uy=cy;
  const px=cx+q.vx*sc,py=cy-q.vy*sc;
  // 水速 u
  g.arrowPx(cx,cy,ux,uy,C.orange,'u',{width:2,head:8});
  // 船速 v（从水速末端指向圆上点）
  g.arrowPx(ux,uy,px,py,C.blue,'v',{width:2,head:8});
  // 合速度
  g.arrowPx(cx,cy,px,py,C.green,'v合',{width:2.4,head:9});
  g.dotPx(cx,cy,3,'#1b2c3b');
  g.textPx(cx-10,cy+12,'O','#7c8fa1',10);
  c.restore();
}
function roundRect(c,x,y,w,h,r){
  c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);
  c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath();
}

/* 渡河时间扫描图：固定 d、v，扫描 u 看 T 与漂移 */
function drawScan(g,ctx,q){
  const d=q.d,v=q.v;
  const umax=Math.max(12,q.u*1.5);
  const Ts=[],Ds=[];
  for(let i=0;i<=60;i++){
    const u=umax*i/60;
    let th;
    if(v>u)th=Math.asin(M.clamp(u/v,0,1));
    else th=Math.acos(M.clamp(v/u,0,1));
    const vy=v*Math.cos(th),vx=u-v*Math.sin(th),T=d/vy;
    Ts.push([u,T]);Ds.push([u,Math.abs(vx*T)]);
  }
  const Tmax=Math.max(...Ts.map(p=>p[1]))*1.1;
  H.graphFrame(g,{xmin:0,xmax:umax,ymin:0,ymax:Tmax,xlabel:'水速 u (m/s)',ylabel:'渡河时间 T (s)',title:'最短位移策略下的时间扫描',nx:6,ny:4,xDigits:0,yDigits:0});
  g.curve(Ds.map(p=>[p[0],p[1]*Tmax/Math.max(...Ds.map(x=>x[1]))*.9]),C.blue,1.8,[5,4]);
  g.curve(Ts,C.green,2.2);
  // 当前 u 位置
  const[u]=g.P(q.u,0);
  g.linePx(u,g.world.pad.t,u,g.h-g.world.pad.b,C.yellow,1,[4,4]);
  g.textPx(u+5,g.world.pad.t+12,`u=${M.fmt(q.u,1)}`,C.yellow,11);
}
})();
