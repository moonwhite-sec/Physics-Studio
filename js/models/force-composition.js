/* 必修一 §3.4-3.5 力的合成与分解 */
(function(){
'use strict';
const M=window.PM,H=window.H,C={blue:'#3a7fc4',orange:'#df7f3c',green:'#248f72',red:'#cf5454',yellow:'#b89324',purple:'#8669cb'};
window.MODELS=window.MODELS||{};
function solve(ctx){
  const f1=ctx.p.f1,a1=ctx.p.a1,f2=ctx.p.f2,a2=ctx.p.a2;
  const x1=f1*Math.cos(M.rad(a1)),y1=f1*Math.sin(M.rad(a1));
  const x2=f2*Math.cos(M.rad(a2)),y2=f2*Math.sin(M.rad(a2));
  const rx=x1+x2,ry=y1+y2;
  return {f1,a1,f2,a2,x1,y1,x2,y2,rx,ry,R:M.hypot(rx,ry),angR:M.deg(Math.atan2(ry,rx))};
}
window.MODELS['force-composition']={
  title:'力的合成与分解',
  presets:[
    {name:'P0 · 垂直两力',params:{f1:6,a1:0,f2:8,a2:90}},
    {name:'P1 · 夹角 60°',params:{f1:8,a1:0,f2:8,a2:60}},
    {name:'P2 · 反向两力',params:{f1:10,a1:0,f2:6,a2:180}},
  ],
  cases:[
    {id:'parallelogram',label:'平行四边形定则'},
    {id:'triangle',label:'首尾相接（三角形）'},
    {id:'decompose',label:'正交分解'},
  ],
  params:[
    {key:'f1',label:'力 F₁',unit:'N',min:0,max:20,step:0.5,default:6,damping:[0]},
    {key:'a1',label:'F₁ 方向',unit:'°',min:0,max:360,step:1,default:0,damping:[0,90,180]},
    {key:'f2',label:'力 F₂',unit:'N',min:0,max:20,step:0.5,default:8,damping:[0]},
    {key:'a2',label:'F₂ 方向',unit:'°',min:0,max:360,step:1,default:90,damping:[0,90,180]},
  ],
  toggles:[
    {key:'comp',label:'正交分解虚线',default:true},
    {key:'arc',label:'角度标注',default:true},
    {key:'labels',label:'力的大小标注',default:true},
  ],
  graphTypes:[{id:'scan',label:'合力随夹角变化'}],
  graphVars:[{key:'R',label:'合力 R',color:C.green}],
  duration(ctx){return 1},
  init(ctx){},
  draw(ctx,g){
    const q=solve(ctx);
    const span=Math.max(q.f1,q.f2,q.R,10)*1.7;
    g.setWorld(-span*.25,span*.85,-span*.45,span*.6,{l:40,r:30,t:30,b:30});
    g.begin('#ffffff');
    g.bgGrid(span/8,'#eef2f6');
    // 坐标原点
    g.line(-span*.25,0,span*.85,0,'#d6e1e9',1,[4,4]);
    g.line(0,-span*.45,0,span*.6,'#d6e1e9',1,[4,4]);
    g.dot(0,0,4,'#1b2c3b');g.text(0,-span*.08,'O','#7c8fa1',11,'center');

    const lab=(v)=>ctx.v.labels?M.fmt(v,1)+'N':null;
    if(ctx.caseId==='triangle'){
      // 首尾相接：F2 从 F1 末端出发
      g.arrow(0,0,q.x1,q.y1,C.blue,lab(q.f1),{width:2.6,head:9});
      g.arrow(q.x1,q.y1,q.rx,q.ry,C.orange,lab(q.f2),{width:2.6,head:9});
      g.arrow(0,0,q.rx,q.ry,C.green,'R='+lab(q.R),{width:3,head:10});
    }else if(ctx.caseId==='decompose'){
      // 正交分解展示
      g.arrow(0,0,q.rx,q.ry,C.green,'R',{width:3,head:10});
      g.arrow(0,0,q.rx,0,C.blue,'Rx',{width:2.2,head:8});
      g.arrow(0,0,0,q.ry,C.orange,'Ry',{width:2.2,head:8});
      g.decompose(0,0,q.rx,q.ry,'#8fa0b0');
      g.arrow(0,0,q.x1,q.y1,'rgba(58,127,196,.45)',lab(q.f1),{width:1.8,head:7});
      g.arrow(0,0,q.x2,q.y2,'rgba(223,127,60,.45)',lab(q.f2),{width:1.8,head:7});
    }else{
      // 平行四边形
      g.arrow(0,0,q.x1,q.y1,C.blue,lab(q.f1),{width:2.6,head:9});
      g.arrow(0,0,q.x2,q.y2,C.orange,lab(q.f2),{width:2.6,head:9});
      // 平行边
      g.line(q.x1,q.y1,q.rx,q.ry,'rgba(223,127,60,.6)',1.8,[5,4]);
      g.line(q.x2,q.y2,q.rx,q.ry,'rgba(58,127,196,.6)',1.8,[5,4]);
      g.arrow(0,0,q.rx,q.ry,C.green,'R='+lab(q.R),{width:3,head:10});
    }
    if(ctx.v.comp&&ctx.caseId!=='decompose'){
      g.line(q.x1,q.y1,q.x1,0,'#8fa0b0',1,[4,4]);
      g.line(q.x2,q.y2,0,q.y2,'#8fa0b0',1,[4,4]);
    }
    if(ctx.v.arc){
      const r=span*.09;
      g.arc(0,0,r,0,M.rad(q.a1),C.blue,1.4);
      g.arc(0,0,r*1.25,0,M.rad(q.a2),C.orange,1.4);
      g.arc(0,0,r*.75,0,M.rad(q.angR),C.green,1.4);
    }
    H.badge(g,12,10,[
      `F₁ = ${M.fmt(q.f1,1)} N @ ${M.fmt(q.a1,0)}°    F₂ = ${M.fmt(q.f2,1)} N @ ${M.fmt(q.a2,0)}°`,
      `合力 R = ${M.fmt(q.R,2)} N    方向 = ${M.fmt(q.angR,1)}°`,
      `Rx = ${M.fmt(q.rx,2)} N    Ry = ${M.fmt(q.ry,2)} N`,
    ]);
  },
  drawGraph(ctx,g){
    const q=solve(ctx);
    const Rmax=q.f1+q.f2;
    H.graphFrame(g,{xmin:0,xmax:180,ymin:0,ymax:Rmax*1.1,xlabel:'两力夹角 θ (°)',ylabel:'合力 R (N)',title:'合力随夹角变化',nx:6,ny:4,xDigits:0,yDigits:0});
    H.plot(g,d=>Math.sqrt(q.f1*q.f1+q.f2*q.f2+2*q.f1*q.f2*Math.cos(M.rad(d))),0,180,C.green,2.4);
    const delta=Math.abs(q.a2-q.a1)%360;const dd=delta>180?360-delta:delta;
    const[px]=g.P(dd,0),[,py]=g.P(0,q.R);
    g.linePx(px,g.world.pad.t,px,g.h-g.world.pad.b,C.yellow,1,[4,4]);
    g.dotPx(px,py,4,C.yellow);
    g.textPx(px+6,py-6,`θ=${M.fmt(dd,0)}°, R=${M.fmt(q.R,1)}`,C.yellow,11);
  },
  graphHover(ctx,g,px,py){const q=solve(ctx);const[wx]=g.U(px,py);
    const R=Math.sqrt(q.f1*q.f1+q.f2*q.f2+2*q.f1*q.f2*Math.cos(M.rad(wx)));
    return `夹角=${M.fmt(wx,0)}°  合力=${M.fmt(R,2)}N`},
  readouts(ctx){const q=solve(ctx);return [
    {label:'合力 R',value:q.R,unit:'N',color:C.green},
    {label:'合力方向',value:q.angR,unit:'°',color:C.purple},
    {label:'水平分量 Rx',value:q.rx,unit:'N',color:C.blue},
    {label:'竖直分量 Ry',value:q.ry,unit:'N',color:C.orange},
  ]},
  features(ctx){const q=solve(ctx);return [
    {label:'合力最大值',value:M.fmt(q.f1+q.f2,1),unit:'N'},
    {label:'合力最小值',value:M.fmt(Math.abs(q.f1-q.f2),1),unit:'N'},
    {label:'两力夹角',value:M.fmt(Math.abs(Math.abs(q.a2-q.a1)-180)>180?360-Math.abs(q.a2-q.a1):Math.abs(q.a2-q.a1),0),unit:'°'},
  ]},
  freeBody(ctx,g){const q=solve(ctx);g.setWorld(-10,10,-10,10);g.begin('#f6f9fb');g.setAspect(true);
    const sc=6/Math.max(Math.hypot(q.x1,q.y1),Math.hypot(q.x2,q.y2),Math.hypot(q.rx,q.ry),1);
    g.dot(0,0,5,'#1b2c3b');
    g.arrow(0,0,q.x1*sc,q.y1*sc,C.blue,'F₁',{labelOffset:13});
    g.arrow(0,0,q.x2*sc,q.y2*sc,C.orange,'F₂',{labelOffset:13});
    g.arrow(0,0,q.rx*sc,q.ry*sc,C.green,'R',{labelOffset:13})},
  formulas:[
    {title:'平行四边形定则',eq:'以 F₁、F₂ 为邻边作平行四边形，对角线即合力 R',note:'力是矢量，合成遵循平行四边形定则，而不是代数相加。'},
    {title:'合力大小（余弦定理）',eq:'R = √(F₁² + F₂² + 2F₁F₂·cosθ)',note:'θ 为两力夹角。θ=0 最大，θ=180° 最小。'},
    {title:'合力方向',eq:'tanα = F₂·sinθ / (F₁ + F₂·cosθ)',note:'α 为合力与 F₁ 的夹角。'},
    {title:'正交分解法',eq:'Rx = ΣFx，Ry = ΣFy，R = √(Rx²+Ry²)',note:'把各力分解到互相垂直的坐标轴上，分别求和再合成，是处理多个力的常用方法。'},
    {title:'三角形定则',eq:'F₁ 末端接 F₂ 始端，合力由 F₁ 始端指向 F₂ 末端',note:'首尾相接法，本质是平行四边形定则的简化画法。'},
  ],
  lesson:[
    {title:'力是矢量',text:'力有大小和方向，合成时遵循平行四边形定则，不能直接把大小相加。',formula:'R ≠ F₁+F₂（一般情况）'},
    {title:'平行四边形定则',text:'以两个共点力为邻边作平行四边形，其对角线表示合力的大小和方向。',formula:'R = √(F₁²+F₂²+2F₁F₂cosθ)',demo:{a1:0,a2:90}},
    {title:'合力范围',text:'合力大小在 |F₁−F₂| 与 F₁+F₂ 之间，随夹角增大而减小。',formula:'|F₁−F₂| ≤ R ≤ F₁+F₂',demo:{a1:0,a2:180}},
    {title:'正交分解',text:'把力分解到 x、y 轴，分别求分量和，再合成。这是解决复杂受力问题的通用方法。',formula:'Rx=ΣFx，Ry=ΣFy'},
  ],
  duration(ctx){return 1},
};
})();
