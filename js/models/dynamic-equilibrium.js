/* 必修一 §3.5 共点力动态平衡 */
(function(){
'use strict';
const M=window.PM,H=window.H,C={blue:'#3a7fc4',orange:'#df7f3c',green:'#248f72',red:'#cf5454',yellow:'#b89324',purple:'#8669cb'};
window.MODELS=window.MODELS||{};

/* 三力平衡：G 竖直向下，两绳拉力 T1、T2。已知 G 与两绳方向，求 T1 T2 */
function solve(ctx){
  const G=ctx.p.G,ang=ctx.p.angL; // 左绳与竖直方向夹角；右绳固定为竖直方向右侧某角(用 angR)
  const angR=ctx.p.angR;
  const a=M.rad(ang),b=M.rad(angR);
  // 左绳拉力方向：左上，与竖直夹角 a → 方向角 90+a
  // 右绳拉力方向：右上，与竖直夹角 b → 方向角 90-b
  const lx=-Math.sin(a),ly=Math.cos(a);
  const rx=Math.sin(b),ry=Math.cos(b);
  const det=lx*ry-rx*ly;
  if(Math.abs(det)<1e-4)return {G,ang,angR,T1:0,T2:0,det:0};
  const T1=(-G*rx)/det, T2=(G*lx)/det;
  return {G,ang,angR,T1,T2,lx,ly,rx,ry,det};
}
window.MODELS['dynamic-equilibrium']={
  title:'共点力动态平衡',
  presets:[
    {name:'P0 · 两绳对称悬挂',params:{G:20,angL:45,angR:45}},
    {name:'P1 · 缓慢拉开左绳',params:{G:20,angL:70,angR:30}},
    {name:'P2 · 一绳接近水平',params:{G:20,angL:85,angR:20}},
  ],
  cases:[
    {id:'two-rope',label:'① 两绳悬挂（活结）'},
    {id:'wall',label:'② 两绳悬挂（死结 · 绳长不变）'},
  ],
  params:[
    {key:'G',label:'物重 G',unit:'N',min:5,max:50,step:1,default:20,damping:[20]},
    {key:'angL',label:'左绳与竖直夹角 α',unit:'°',min:5,max:85,step:1,default:45,damping:[0,90]},
    {key:'angR',label:'右绳与竖直夹角 β',unit:'°',min:5,max:85,step:1,default:45,damping:[0,90]},
  ],
  toggles:[
    {key:'vec',label:'三力矢量（G / T₁ / T₂）',default:true},
    {key:'poly',label:'力的三角形（首尾相接）',default:true},
    {key:'components',label:'正交分解',default:true},
  ],
  graphTypes:[{id:'scan',label:'拉力随角度变化'}],
  graphVars:[{key:'T1',label:'T₁',color:C.blue},{key:'T2',label:'T₂',color:C.orange}],
  duration(ctx){return 1},
  init(ctx){},
  draw(ctx,g){
    const q=solve(ctx);
    // 主视图：结点与绳
    g.setWorld(-8,8,-2,10,{l:40,r:30,t:24,b:30});
    g.begin('#ffffff');
    g.bgGrid(2,'#eef2f6');
    // 天花板
    g.line(-8,9,8,9,'#7d9b5c',3);
    const O=[0,5];
    // 绳方向
    const Ltop=[-3.5,9],Rtop=[3.5,9];
    g.line(O[0],O[1],Ltop[0],Ltop[1],'#7d9b5c',2);
    g.line(O[0],O[1],Rtop[0],Rtop[1],'#7d9b5c',2);
    // 物体
    g.rect(-.7,4.3,1.4,1.4,C.green,'#e3f2ec');
    g.dot(O[0],O[1],5,'#1b2c3b');
    // 三力矢量
    if(ctx.v.vec){
      const sc=6/Math.max(q.G,q.T1,q.T2,1)*.5;
      g.arrow(O[0],O[1],O[0]+q.lx*q.T1*sc,O[1]+q.ly*q.T1*sc,C.blue,'T₁',{width:2.6,head:9});
      g.arrow(O[0],O[1],O[0]+q.rx*q.T2*sc,O[1]+q.ry*q.T2*sc,C.orange,'T₂',{width:2.6,head:9});
      g.arrow(O[0],O[1],O[0],O[1]-q.G*sc,C.red,'G',{width:2.6,head:9});
    }
    if(ctx.v.components){
      const sc=6/Math.max(q.G,q.T1,q.T2,1)*.5;
      g.line(O[0]+q.lx*q.T1*sc,O[1]+q.ly*q.T1*sc,O[0]+q.lx*q.T1*sc,O[1],'#8fa0b0',1,[4,4]);
      g.line(O[0]+q.rx*q.T2*sc,O[1]+q.ry*q.T2*sc,O[0]+q.rx*q.T2*sc,O[1],'#8fa0b0',1,[4,4]);
    }
    // 角度标注
    g.arc(O[0],O[1],1.4,M.rad(90),M.rad(90+q.ang),C.blue,1.4);
    g.arc(O[0],O[1],1.7,M.rad(90-q.angR),M.rad(90),C.orange,1.4);
    g.text(-1.6,6.4,`α=${M.fmt(q.ang,0)}°`,C.blue,10,'center');
    g.text(1.6,6.4,`β=${M.fmt(q.angR,0)}°`,C.orange,10,'center');

    // 力的三角形 inset（右下）
    if(ctx.v.poly&&Math.abs(q.det)>1e-4){
      const c=g.ctx,R=42,cx=g.w-90,cy=g.h-80;
      c.save();c.fillStyle='rgba(255,255,255,.78)';c.strokeStyle='#d6e1e9';c.lineWidth=1;
      c.beginPath();c.roundRect?c.roundRect(cx-R-10,cy-R-10,2*R+20,2*R+20,10):c.rect(cx-R-10,cy-R-10,2*R+20,2*R+20);
      c.fill();c.stroke();c.restore();
      const s=R/Math.max(q.G,q.T1,q.T2,1)*.9;
      // 首尾相接：T1 + T2 + G = 0
      const p1x=cx+q.lx*q.T1*s,p1y=cy-q.ly*q.T1*s;
      const p2x=p1x+q.rx*q.T2*s,p2y=p1y-q.ry*q.T2*s;
      g.arrowPx(cx,cy,p1x,p1y,C.blue,'T₁',{width:2,head:7});
      g.arrowPx(p1x,p1y,p2x,p2y,C.orange,'T₂',{width:2,head:7});
      g.arrowPx(p2x,p2y,cx,cy,C.red,'G',{width:2,head:7});
    }
    H.badge(g,12,10,[
      `物重 G = ${M.fmt(q.G,1)} N   α = ${M.fmt(q.ang,0)}°   β = ${M.fmt(q.angR,0)}°`,
      `左绳拉力 T₁ = ${M.fmt(q.T1,2)} N    右绳拉力 T₂ = ${M.fmt(q.T2,2)} N`,
      `校验：T₁sinα = T₂sinβ（水平平衡）`,
    ]);
  },
  drawGraph(ctx,g){
    const q=solve(ctx);
    // 扫描左绳角 α，固定 β
    const alphas=[],t1=[],t2=[];
    for(let i=0;i<=60;i++){
      const a=5+80*i/60,b=q.angR;
      const aa=M.rad(a),bb=M.rad(b);
      const lx=-Math.sin(aa),ly=Math.cos(aa),rx=Math.sin(bb),ry=Math.cos(bb);
      const det=lx*ry-rx*ly;
      if(Math.abs(det)<1e-3)continue;
      alphas.push(a);t1.push([a,(-q.G*rx)/det]);t2.push([a,(q.G*lx)/det]);
    }
    const ymax=Math.max(...t1.map(p=>p[1]),...t2.map(p=>p[1]),q.G)*1.15;
    H.graphFrame(g,{xmin:0,xmax:90,ymin:0,ymax,xlabel:'左绳夹角 α (°)',ylabel:'拉力 (N)',title:'拉力随角度变化（β 固定）',nx:6,ny:4,xDigits:0,yDigits:0});
    if(ctx.graphVars.T1)g.curve(t1,C.blue,2.4);
    if(ctx.graphVars.T2)g.curve(t2,C.orange,2.4);
    const[px]=g.P(q.ang,0);g.linePx(px,g.world.pad.t,px,g.h-g.world.pad.b,C.yellow,1,[4,4]);
  },
  graphHover(ctx,g,px,py){const q=solve(ctx);const[wx]=g.U(px,py);
    const a=M.rad(M.clamp(wx,5,85)),b=M.rad(q.angR);
    const lx=-Math.sin(a),ly=Math.cos(a),rx=Math.sin(b),ry=Math.cos(b),det=lx*ry-rx*ly;
    if(Math.abs(det)<1e-3)return '角度接近共线，无平衡解';
    return `α=${M.fmt(wx,0)}°  T₁=${M.fmt((-q.G*rx)/det,2)}N  T₂=${M.fmt((q.G*lx)/det,2)}N`},
  readouts(ctx){const q=solve(ctx);return [
    {label:'物重 G',value:q.G,unit:'N',color:C.red},
    {label:'左绳拉力 T₁',value:q.T1,unit:'N',color:C.blue},
    {label:'右绳拉力 T₂',value:q.T2,unit:'N',color:C.orange},
    {label:'左绳夹角 α',value:q.ang,unit:'°',color:C.blue},
    {label:'右绳夹角 β',value:q.angR,unit:'°',color:C.orange},
  ]},
  features(ctx){const q=solve(ctx);return [
    {label:'水平平衡校验',value:M.fmt(q.T1*Math.sin(M.rad(q.ang))-q.T2*Math.sin(M.rad(q.angR)),2),unit:'N'},
    {label:'竖直平衡校验',value:M.fmt(q.T1*Math.cos(M.rad(q.ang))+q.T2*Math.cos(M.rad(q.angR))-q.G,2),unit:'N'},
  ]},
  freeBody(ctx,g){const q=solve(ctx);g.setWorld(-10,10,-10,10);g.begin('#f6f9fb');g.setAspect(true);
    g.dot(0,0,5,'#1b2c3b');
    g.arrow(0,0,q.lx*6,q.ly*6,C.blue,'T₁',{labelOffset:13});
    g.arrow(0,0,q.rx*6,q.ry*6,C.orange,'T₂',{labelOffset:13});
    g.arrow(0,0,0,-5,C.red,'G',{labelOffset:13})},
  formulas:[
    {title:'平衡条件',eq:'ΣFx = 0，ΣFy = 0',note:'物体处于平衡状态时，所受合力为零，任意方向上的合力分量都为零。'},
    {title:'水平方向平衡',eq:'T₁·sinα = T₂·sinβ',note:'两绳拉力的水平分量大小相等、方向相反。'},
    {title:'竖直方向平衡',eq:'T₁·cosα + T₂·cosβ = G',note:'两绳拉力的竖直分量之和等于物重。'},
    {title:'正弦定理（力三角形）',eq:'T₁/sinβ = T₂/sinα = G/sin(α+β)',note:'三力平衡时，三个力构成闭合三角形，可用正弦定理快速求解。'},
    {title:'动态平衡结论',eq:'夹角越大，对应绳的拉力越大',note:'缓慢改变绳的方向时，通过力的三角形可直观看出各力如何变化。'},
  ],
  lesson:[
    {title:'平衡的本质',text:'静止或匀速运动时合力为零。把力分解到两个方向分别列平衡方程。',formula:'ΣFx=0，ΣFy=0'},
    {title:'三力平衡',text:'三个共点力平衡时，任意两个力的合力与第三个力等大反向。',formula:'F₁+F₂ = −F₃'},
    {title:'力的三角形',text:'把三个力首尾相接，恰好构成闭合三角形，可用正弦定理求解。',formula:'T₁/sinβ = T₂/sinα = G/sin(α+β)',demo:{angL:60,angR:30}},
    {title:'动态分析',text:'缓慢拉开绳子时，观察力的三角形如何变化，判断哪个力增大、哪个减小。',formula:'夹角增大 → 拉力增大',demo:{angL:80,angR:20}},
  ],
  duration(ctx){return 1},
};
})();
