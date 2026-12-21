/* 必修二 §6 圆周运动与向心力 */
(function(){
'use strict';
const M=window.PM,H=window.H,C={blue:'#3a7fc4',orange:'#df7f3c',green:'#248f72',red:'#cf5454',yellow:'#b89324',purple:'#8669cb'};
window.MODELS=window.MODELS||{};
function solve(ctx){
  const R=ctx.p.R,v=ctx.p.v,m=ctx.p.m;
  const omega=v/R,T=2*Math.PI/omega,ac=v*v/R,Fc=m*ac;
  return {R,v,m,omega,T,ac,Fc};
}
window.MODELS['circular-motion']={
  title:'圆周运动与向心力',
  presets:[
    {name:'P0 · 匀速圆周',params:{R:5,v:10,m:2}},
    {name:'P1 · 大半径',params:{R:9,v:10,m:2}},
    {name:'P2 · 高速',params:{R:5,v:16,m:2}},
  ],
  cases:[
    {id:'uniform',label:'匀速圆周运动'},
    {id:'conical',label:'圆锥摆'},
  ],
  params:[
    {key:'R',label:'半径 R',unit:'m',min:1,max:12,step:0.5,default:5,damping:[5]},
    {key:'v',label:'线速度 v',unit:'m/s',min:2,max:25,step:0.5,default:10,damping:[10]},
    {key:'m',label:'质量 m',unit:'kg',min:0.5,max:10,step:0.5,default:2},
  ],
  toggles:[
    {key:'vec',label:'速度 / 向心力矢量',default:true},
    {key:'trail',label:'运动轨迹',default:true},
    {key:'ac',label:'向心加速度分解',default:true},
  ],
  graphTypes:[{id:'scan',label:'向心力随速度变化'}],
  graphVars:[{key:'F',label:'向心力 Fc',color:C.red}],
  duration(ctx){return solve(ctx).T},
  init(ctx){},
  draw(ctx,g){
    const q=solve(ctx);
    const span=q.R*1.5;
    g.setWorld(-span,span,-span,span,{l:40,r:30,t:24,b:30});
    g.setAspect(true); // 等比坐标：圆周与物体位置严格对齐
    g.begin('#ffffff');
    g.bgGrid(q.R/2,'#eef2f6');
    const th=ctx.t*q.omega;
    const px=q.R*Math.cos(th),py=q.R*Math.sin(th);
    // 轨迹
    if(ctx.v.trail)g.circle(0,0,q.R,'rgba(36,143,114,.5)',2);
    // 圆心
    g.dot(0,0,4,'#1b2c3b');g.text(0,-.6,'O','#7c8fa1',11,'center');
    // 半径
    g.line(0,0,px,py,'#c2ced9',1.4,[4,4]);
    if(ctx.caseId==='conical'){
      // 圆锥摆：绳从高处悬挂
      const h=q.R*1.2;
      g.line(0,h+2,px,py,'#7d9b5c',2);
      g.dot(0,h+2,4,'#1b2c3b');
      g.text(0,h+2.6,'悬点','#7d9b5c',10,'center');
    }
    // 物体
    g.dot(px,py,7,C.green,'#ffffff');
    if(ctx.v.vec){
      // 速度沿切线
      const vx=-Math.sin(th),vy=Math.cos(th);
      g.arrow(px,py,px+vx*q.v*.35,py+vy*q.v*.35,C.blue,'v',{width:2.6,head:9});
      // 向心力指向圆心
      g.arrow(px,py,px-q.R*.45*Math.cos(th),py-q.R*.45*Math.sin(th),C.red,'F向',{width:2.6,head:9});
    }
    if(ctx.v.ac){
      // 加速度分解示例：指向圆心
      g.arrow(px,py,px-q.R*.3*Math.cos(th),py-q.R*.3*Math.sin(th),C.yellow,'a向',{width:1.8,head:7});
    }
    H.badge(g,12,10,[
      `R = ${M.fmt(q.R,1)} m   v = ${M.fmt(q.v,1)} m/s   m = ${M.fmt(q.m,1)} kg`,
      `角速度 ω = ${M.fmt(q.omega,2)} rad/s   周期 T = ${M.fmt(q.T,2)} s`,
      `向心加速度 a = v²/R = ${M.fmt(q.ac,2)} m/s²`,
      `向心力 F = mv²/R = ${M.fmt(q.Fc,2)} N`,
    ]);
  },
  drawGraph(ctx,g){
    const q=solve(ctx);
    const vmax=Math.max(q.v*1.5,10);
    const Fmax=q.m*vmax*vmax/q.R;
    H.graphFrame(g,{xmin:0,xmax:vmax,ymin:0,ymax:Fmax*1.1,xlabel:'线速度 v (m/s)',ylabel:'向心力 Fc (N)',title:'Fc = mv²/R（平方关系）',nx:6,ny:4,xDigits:0,yDigits:0});
    H.plot(g,v=>q.m*v*v/q.R,0,vmax,C.red,2.4);
    const[px]=g.P(q.v,0),[,py]=g.P(0,q.Fc);
    g.linePx(px,g.world.pad.t,px,g.h-g.world.pad.b,C.yellow,1,[4,4]);
    g.dotPx(px,py,4,C.yellow);g.textPx(px+6,py-6,`v=${M.fmt(q.v,1)}, F=${M.fmt(q.Fc,1)}`,C.yellow,11);
  },
  graphHover(ctx,g,px,py){const q=solve(ctx);const[wx]=g.U(px,py);
    return `v=${M.fmt(wx,1)}m/s  Fc=${M.fmt(q.m*wx*wx/q.R,2)}N`},
  readouts(ctx){const q=solve(ctx);return [
    {label:'角度 θ',value:M.deg(ctx.t*q.omega)%360,unit:'°',color:C.yellow},
    {label:'线速度 v',value:q.v,unit:'m/s',color:C.blue},
    {label:'角速度 ω',value:q.omega,unit:'rad/s',color:C.purple},
    {label:'向心加速度 a',value:q.ac,unit:'m/s²',color:C.yellow},
    {label:'向心力 F',value:q.Fc,unit:'N',color:C.red},
    {label:'周期 T',value:q.T,unit:'s',color:C.green},
  ]},
  features(ctx){const q=solve(ctx);return [
    {label:'周期 T',value:M.fmt(q.T,2),unit:'s'},
    {label:'频率 f',value:M.fmt(1/q.T,2),unit:'Hz'},
    {label:'转速 n',value:M.fmt(60/q.T,1),unit:'r/min'},
    {label:'向心力 F',value:M.fmt(q.Fc,2),unit:'N'},
  ]},
  freeBody(ctx,g){g.setWorld(-10,10,-10,10);g.begin('#f6f9fb');g.setAspect(true);
    g.dot(0,0,5,C.green);
    g.arrow(0,0,-6,0,C.red,'F向',{labelOffset:13});
    g.arrow(0,0,0,5,C.blue,'v',{labelOffset:13})},
  formulas:[
    {title:'线速度与角速度',eq:'v = ωR，  ω = 2π/T',note:'线速度是弧长变化率，角速度是角度变化率。'},
    {title:'向心加速度',eq:'a = v²/R = ω²R',note:'向心加速度始终指向圆心，只改变速度方向。'},
    {title:'向心力',eq:'F = mv²/R = mω²R',note:'向心力不是一种新的力，而是按效果命名的合力。'},
    {title:'周期',eq:'T = 2πR/v = 2π/ω',note:'匀速圆周运动的周期与线速度、半径有关。'},
  ],
  lesson:[
    {title:'描述圆周运动',text:'线速度、角速度、周期、转速从不同角度描述圆周运动的快慢。',formula:'v=ωR，ω=2π/T'},
    {title:'向心加速度',text:'匀速圆周运动速率不变但速度方向时刻改变，因此有向心加速度，方向指向圆心。',formula:'a=v²/R'},
    {title:'向心力',text:'向心力是效果力，由某个力或几个力的合力提供，方向始终指向圆心。',formula:'F=mv²/R'},
    {title:'平方关系',text:'向心力与线速度的平方成正比，速度加倍，向心力变为四倍。',formula:'F ∝ v²',demo:{v:16}},
  ],
  duration(ctx){return solve(ctx).T},
  track(ctx){const q=solve(ctx),pts=[];for(let i=0;i<=80;i++){const a=2*Math.PI*i/80;pts.push([q.R*Math.cos(a),q.R*Math.sin(a)])}return pts},
};
})();
