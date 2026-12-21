/* 必修一 §4.2 牛顿第二定律（斜面 / 水平面） */
(function(){
'use strict';
const M=window.PM,H=window.H,C={blue:'#3a7fc4',orange:'#df7f3c',green:'#248f72',red:'#cf5454',yellow:'#b89324',purple:'#8669cb'};
window.MODELS=window.MODELS||{};
function solve(ctx){
  const m=ctx.p.m,F=ctx.p.F,theta=ctx.p.theta,mu=ctx.p.mu,g=ctx.p.g;
  const th=M.rad(theta);
  const N=m*g*Math.cos(th)+F*Math.sin(th); // F 斜向上拉，垂直分量压向斜面外→减小N? 取F沿斜面向上
  // 简化：F 沿斜面向上，重力分量 m g sinθ 沿斜面向下
  const f=mu*m*g*Math.cos(th);
  const Fnet=F-m*g*Math.sin(th)-f;
  const a=Fnet/m;
  return {m,F,theta,mu,g,N,Fnet,f,a,th};
}
window.MODELS['newton-second']={
  title:'牛顿第二定律',
  presets:[
    {name:'P0 · 光滑水平面',params:{m:2,F:10,theta:0,mu:0,g:9.8}},
    {name:'P1 · 粗糙水平面',params:{m:2,F:10,theta:0,mu:0.3,g:9.8}},
    {name:'P2 · 光滑斜面',params:{m:2,F:15,theta:30,mu:0,g:9.8}},
    {name:'P3 · 粗糙斜面',params:{m:2,F:20,theta:30,mu:0.2,g:9.8}},
  ],
  cases:[
    {id:'single',label:'单物体'},
    {id:'compareM',label:'不同质量对比'},
    {id:'compareF',label:'不同拉力对比'},
  ],
  params:[
    {key:'m',label:'质量 m',unit:'kg',min:0.5,max:10,step:0.5,default:2,damping:[2]},
    {key:'F',label:'拉力 F',unit:'N',min:0,max:50,step:1,default:15,damping:[0]},
    {key:'theta',label:'斜面倾角 θ',unit:'°',min:0,max:60,step:1,default:30,damping:[0]},
    {key:'mu',label:'动摩擦因数 μ',unit:'',min:0,max:1,step:0.05,default:0,damping:[0]},
    {key:'g',label:'重力加速度 g',unit:'m/s²',min:1,max:20,step:0.1,default:9.8,damping:[9.8]},
  ],
  toggles:[
    {key:'vec',label:'受力矢量（F / G / N / f）',default:true},
    {key:'acc',label:'加速度矢量',default:true},
    {key:'trail',label:'运动轨迹',default:true},
  ],
  graphTypes:[{id:'vt',label:'速度—时间'},{id:'at',label:'加速度—时间'}],
  graphVars:[{key:'main',label:'物体',color:C.green}],
  duration(ctx){return Math.max(5,ctx.p.T||5)},
  init(ctx){},
  /* 解析解：由时间轴 ctx.t 直接驱动，参数调节与时间轴拖动均正确联动 */
  onCase(ctx){},
  draw(ctx,g){
    const q=solve(ctx),th=q.th;
    const t=ctx.t, curV=q.a*t, curX=.5*q.a*t*t; // 解析解
    const L=14; // 斜面长度
    g.setWorld(-4,L+6,-4,12,{l:40,r:24,t:24,b:30});
    g.begin('#ffffff');
    // 斜面
    const x2=L*Math.cos(th),y2=L*Math.sin(th);
    g.poly([[0,0],[x2,0],[x2,y2]],'#f0f5f8','#7d9b5c',2);
    g.line(0,0,x2,y2,'#7d9b5c',3);
    // 物体位置（沿斜面）
    const s=M.clamp(curX,0,L*.9);
    const bx=s*Math.cos(th),by=s*Math.sin(th)+.7;
    g.rect(bx-.8,by-.7,1.6,1.4,C.green,'#e3f2ec');
    // 受力矢量
    if(ctx.v.vec){
      const sc=1.6/Math.max(q.m*q.g,q.F,1)*2.2;
      // 拉力沿斜面向上
      g.arrow(bx,by,bx+Math.cos(th)*q.F*sc,by+Math.sin(th)*q.F*sc,C.green,'F',{width:2.6,head:9});
      // 重力竖直向下
      g.arrow(bx,by,bx,by-q.m*q.g*sc,C.red,'G',{width:2.6,head:9});
      // 支持力垂直斜面
      g.arrow(bx,by,bx-Math.sin(th)*q.N*sc,by+Math.cos(th)*q.N*sc,C.blue,'N',{width:2.2,head:8});
      // 摩擦力
      if(q.mu>0)g.arrow(bx,by,bx-Math.cos(th)*q.f*sc,by-Math.sin(th)*q.f*sc,C.orange,'f',{width:2.2,head:8});
    }
    // 加速度
    if(ctx.v.acc&&Math.abs(q.a)>0.05){
      g.arrow(bx-1.5,by+1.5,bx-1.5+Math.sign(q.a)*Math.min(Math.abs(q.a)*.5,4),by+1.5,C.yellow,'a',{width:2.4,head:8});
    }
    // 对比物体
    if(ctx.caseId==='compareM'){[q.m*.5,q.m*1.5].forEach((mm,i)=>{
      const a2=(q.F-mm*q.g*Math.sin(th)-q.mu*mm*q.g*Math.cos(th))/mm;
      const s2=M.clamp(.5*a2*t*t,0,L*.9);
      g.dot(s2*Math.cos(th),s2*Math.sin(th)+.7,7,i?'rgba(134,105,203,.7)':'rgba(58,127,196,.7)')})}
    if(ctx.caseId==='compareF'){[q.F*.5,q.F*1.5].forEach((f,i)=>{
      const a2=(f-q.m*q.g*Math.sin(th)-q.mu*q.m*q.g*Math.cos(th))/q.m;
      const s2=M.clamp(.5*a2*t*t,0,L*.9);
      g.dot(s2*Math.cos(th),s2*Math.sin(th)+.7,7,i?'rgba(134,105,203,.7)':'rgba(58,127,196,.7)')})}
    H.badge(g,12,10,[
      `m = ${M.fmt(q.m,1)} kg   F = ${M.fmt(q.F,1)} N   θ = ${M.fmt(q.theta,0)}°   μ = ${M.fmt(q.mu,2)}`,
      `沿斜面合力 Fnet = F − mgsinθ − f = ${M.fmt(q.Fnet,2)} N`,
      `摩擦力 f = ${M.fmt(q.f,2)} N   支持力 N = ${M.fmt(q.N,2)} N`,
      `加速度 a = Fnet/m = ${M.fmt(q.a,2)} m/s²`,
    ]);
  },
  drawGraph(ctx,g){
    const q=solve(ctx),T=ctx.p.T||5;
    const isV=ctx.graphType==='vt';
    const vmax=Math.abs(q.a)*T*1.15+1;
    H.graphFrame(g,{xmin:0,xmax:T,ymin:isV?Math.min(0,q.a*T*1.1):-2,ymax:isV?Math.max(0,vmax):Math.max(q.a*T*T/2,2),
      xlabel:'时间 t (s)',ylabel:isV?'速度 v (m/s)':'位移 x (m)',title:isV?'速度—时间':'位移—时间',nx:5,ny:4,xDigits:1,yDigits:0});
    if(isV)H.plot(g,t=>q.a*t,0,T,C.green,2.4);
    else H.plot(g,t=>.5*q.a*t*t,0,T,C.green,2.4);
    if(ctx.caseId==='compareM'&&isV){H.plot(g,t=>((q.F-q.m*.5*q.g*Math.sin(q.th)-q.mu*q.m*.5*q.g*Math.cos(q.th))/(q.m*.5))*t,0,T,C.blue,1.6,[5,4])}
    H.cursor(g,ctx.t,0,T);
  },
  graphHover(ctx,g,px,py){const q=solve(ctx);const[wx]=g.U(px,py);
    return `t=${M.fmt(wx,2)}s  v=${M.fmt(q.a*wx,2)}m/s  x=${M.fmt(.5*q.a*wx*wx,2)}m`},
  readouts(ctx){const q=solve(ctx);return [
    {label:'时刻 t',value:ctx.t,unit:'s',color:C.yellow},
    {label:'速度 v',value:q.a*ctx.t,unit:'m/s',color:C.green},
    {label:'加速度 a',value:q.a,unit:'m/s²',color:C.yellow},
    {label:'沿斜面合力',value:q.Fnet,unit:'N',color:C.red},
    {label:'摩擦力 f',value:q.f,unit:'N',color:C.orange},
    {label:'支持力 N',value:q.N,unit:'N',color:C.blue},
  ]},
  features(ctx){const q=solve(ctx);return [
    {label:'加速度 a',value:M.fmt(q.a,2),unit:'m/s²'},
    {label:'5s 末速度',value:M.fmt(q.a*5,2),unit:'m/s'},
    {label:'重力沿斜面分量',value:M.fmt(q.m*q.g*Math.sin(q.th),2),unit:'N'},
    {label:'最大静摩擦',value:M.fmt(q.mu*q.m*q.g*Math.cos(q.th),2),unit:'N'},
  ]},
  freeBody(ctx,g){const q=solve(ctx);g.setWorld(-10,10,-10,10);g.begin('#f6f9fb');g.setAspect(true);
    g.dot(0,0,5,'#1b2c3b');
    const th=q.th||0;
    g.arrow(0,0,5*Math.cos(th),5*Math.sin(th),C.green,'F',{labelOffset:13});
    g.arrow(0,0,0,-5,C.red,'G',{labelOffset:13});
    g.arrow(0,0,-5*Math.sin(th),5*Math.cos(th),C.blue,'N',{labelOffset:13})},
  formulas:[
    {title:'牛顿第二定律',eq:'F合 = ma',note:'物体的加速度与所受合外力成正比、与质量成反比，方向与合外力相同。'},
    {title:'受力分析',eq:'沿斜面：F − mgsinθ − f = ma\n垂直斜面：N = mgcosθ',note:'把力沿运动方向和垂直方向分解。'},
    {title:'滑动摩擦力',eq:'f = μN = μmgcosθ',note:'滑动摩擦力与正压力成正比。'},
    {title:'加速度',eq:'a = (F − mgsinθ − μmgcosθ) / m',note:'这是本模型的核心表达式，参数变化都通过它影响运动。'},
    {title:'运动学联系',eq:'v = at，x = ½at²',note:'由加速度通过运动学公式得到速度与位移，实现"力→加速度→运动"的因果链。'},
  ],
  lesson:[
    {title:'牛二的核心',text:'合外力决定加速度，而不是速度。力越大加速度越大，质量越大加速度越小。',formula:'a = F合/m'},
    {title:'受力分析',text:'先画受力图，再把力沿运动方向与垂直方向分解，分别列方程。',formula:'ΣF沿 = ma，ΣF垂 = 0'},
    {title:'摩擦力',text:'滑动摩擦力 f=μN，方向与相对运动方向相反；注意正压力不一定等于重力。',formula:'f = μmgcosθ',demo:{mu:0.3,theta:30}},
    {title:'力→运动',text:'加速度通过运动学公式决定速度与位移，形成完整的因果链。',formula:'v=at，x=½at²'},
  ],
  duration(ctx){return ctx.p.T||5},
  exportData(ctx){const q=solve(ctx),T=ctx.p.T||5,header=['t','a','v','x'],rows=[];
    for(let i=0;i<=100;i++){const t=T*i/100;rows.push([M.fmt(t,3),M.fmt(q.a,3),M.fmt(q.a*t,3),M.fmt(.5*q.a*t*t,3)])}
    return {header,rows}},
  clearTrail(ctx){},
};
})();
