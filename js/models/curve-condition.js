/* 必修二 §5.1 曲线运动的条件（解析解：匀加速曲线运动） */
(function(){
'use strict';
const M=window.PM,H=window.H,C={blue:'#3a7fc4',orange:'#df7f3c',green:'#248f72',red:'#cf5454',yellow:'#b89324',purple:'#8669cb'};
window.MODELS=window.MODELS||{};

/* 给定时刻 t 的运动状态（解析解，力即加速度，取 m=1） */
function stateAt(ctx,t){
  const v0=ctx.p.v0,angV=M.rad(ctx.p.angV),F=ctx.p.F,angF=M.rad(ctx.p.angF);
  const vx0=v0*Math.cos(angV),vy0=v0*Math.sin(angV);
  const ax=F*Math.cos(angF),ay=F*Math.sin(angF);
  return {
    x:vx0*t+.5*ax*t*t, y:vy0*t+.5*ay*t*t,
    vx:vx0+ax*t, vy:vy0+ay*t,
    speed:Math.hypot(vx0+ax*t,vy0+ay*t),
    ax,ay
  };
}
window.MODELS['curve-condition']={
  title:'曲线运动的条件',
  presets:[
    {name:'P0 · 恒力与速度成角',params:{v0:10,angV:0,F:6,angF:60}},
    {name:'P1 · 力与速度垂直',params:{v0:12,angV:0,F:8,angF:90}},
    {name:'P2 · 力与速度同向（直线）',params:{v0:10,angV:0,F:6,angF:0}},
  ],
  cases:[
    {id:'single',label:'单一合力'},
    {id:'decompose',label:'合力正交分解'},
  ],
  params:[
    {key:'v0',label:'初速度 v₀',unit:'m/s',min:2,max:20,step:0.5,default:10,damping:[10]},
    {key:'angV',label:'初速度方向',unit:'°',min:0,max:180,step:1,default:0},
    {key:'F',label:'合外力 F',unit:'N',min:0,max:15,step:0.5,default:6,damping:[0]},
    {key:'angF',label:'合力方向',unit:'°',min:0,max:180,step:1,default:60,damping:[0,90,180]},
  ],
  toggles:[
    {key:'vec',label:'速度 / 合力矢量',default:true},
    {key:'decomp',label:'合力正交分解',default:true},
    {key:'trail',label:'运动轨迹',default:true},
    {key:'tangent',label:'切线方向',default:true},
  ],
  graphTypes:[{id:'vt',label:'速度大小随时间'}],
  graphVars:[{key:'v',label:'速率',color:C.green},{key:'vx',label:'vx',color:C.blue},{key:'vy',label:'vy',color:C.orange}],
  duration(ctx){return 6},
  init(ctx){},

  draw(ctx,g){
    const t=ctx.t,st=stateAt(ctx,t);
    // 生成完整轨迹用于自适应视野
    const traj=[];for(let i=0;i<=80;i++){const s=6*i/80;traj.push([stateAt(ctx,s).x,stateAt(ctx,s).y])}
    let xmin=0,xmax=1,ymin=0,ymax=1;
    traj.forEach(p=>{xmin=Math.min(xmin,p[0]-2);xmax=Math.max(xmax,p[0]+2);ymin=Math.min(ymin,p[1]-2);ymax=Math.max(ymax,p[1]+2)});
    const span=Math.max(xmax-xmin,ymax-ymin,12);
    const cx=(xmin+xmax)/2,cy=(ymin+ymax)/2;
    g.setWorld(cx-span*.62,cx+span*.62,cy-span*.55,cy+span*.55,{l:36,r:24,t:22,b:30});
    g.begin('#ffffff');
    g.bgGrid(span/8,'#eef2f6');
    if(ctx.v.trail&&traj.length>1)g.curve(traj,C.green,2.2);
    H.savedTrails(ctx,g);
    g.dot(0,0,5,'#1b2c3b');g.text(0,-1,'O','#7c8fa1',11,'center');
    g.dot(st.x,st.y,7,C.green,'#ffffff');
    const sc=span/Math.max(st.speed,1)*.14;
    const thF=M.rad(ctx.p.angF);
    if(ctx.v.vec){
      g.arrow(st.x,st.y,st.x+st.vx*sc,st.y+st.vy*sc,C.blue,'v',{width:2.6,head:9});
      g.arrow(st.x,st.y,st.x+ctx.p.F*Math.cos(thF)*.8,st.y+ctx.p.F*Math.sin(thF)*.8,C.red,'F',{width:2.6,head:9});
    }
    if(ctx.v.tangent&&st.speed>0.1){
      const ux=st.vx/st.speed,uy=st.vy/st.speed;
      g.line(st.x-ux*span*.12,st.y-uy*span*.12,st.x+ux*span*.12,st.y+uy*span*.12,'#c2ced9',1.4,[5,4]);
    }
    if(ctx.v.decomp){
      const Fx=ctx.p.F*Math.cos(thF),Fy=ctx.p.F*Math.sin(thF);
      g.arrow(st.x,st.y,st.x+Fx*.8,st.y,C.orange,'Fx',{width:1.8,head:7});
      g.arrow(st.x,st.y,st.x,st.y+Fy*.8,C.purple,'Fy',{width:1.8,head:7});
      g.decompose(st.x,st.y,Fx*.8,Fy*.8,'#8fa0b0');
    }
    const angVF=M.deg(Math.acos(M.clamp((st.vx*Math.cos(thF)+st.vy*Math.sin(thF))/(st.speed||1),-1,1)));
    const type=Math.abs(Math.cos(M.rad(ctx.p.angF)-M.rad(ctx.p.angV)))>0.999?'直线运动':
                Math.abs(Math.cos(M.rad(ctx.p.angF)-M.rad(ctx.p.angV)))<0.02?'匀速率曲线':'曲线运动';
    H.badge(g,12,10,[
      `F = ${M.fmt(ctx.p.F,1)} N   与初速度夹角 = ${M.fmt(angVF,0)}°（初始）`,
      `t = ${M.fmt(t,2)} s   速率 v = ${M.fmt(st.speed,2)} m/s   位置 (${M.fmt(st.x,1)}, ${M.fmt(st.y,1)}) m`,
      `F 与 v 共线→直线；垂直→只改方向（匀速率曲线）；成角→${type}`,
    ]);
  },

  drawGraph(ctx,g){
    const T=6;
    H.graphFrame(g,{xmin:0,xmax:T,ymin:-2,ymax:Math.max(ctx.p.v0+ctx.p.F*T/2,ctx.p.v0)*1.15,
      xlabel:'时间 t (s)',ylabel:'速度 (m/s)',title:'速度随时间变化',nx:5,ny:4,xDigits:1,yDigits:0});
    const vx=t=>stateAt(ctx,t).vx,vy=t=>stateAt(ctx,t).vy;
    if(ctx.graphVars.vx)H.plot(g,vx,0,T,C.blue,2);
    if(ctx.graphVars.vy)H.plot(g,vy,0,T,C.orange,2);
    if(ctx.graphVars.v)H.plot(g,t=>stateAt(ctx,t).speed,0,T,C.green,2.2);
    H.cursor(g,ctx.t,0,T);
  },
  graphHover(ctx,g,px,py){const[wx]=g.U(px,py);const s=stateAt(ctx,M.clamp(wx,0,6));
    return `t=${M.fmt(wx,2)}s  vx=${M.fmt(s.vx,2)}  vy=${M.fmt(s.vy,2)}  v=${M.fmt(s.speed,2)}m/s`},
  readouts(ctx){const s=stateAt(ctx,ctx.t);return [
    {label:'时刻 t',value:ctx.t,unit:'s',color:C.yellow},
    {label:'速率 v',value:s.speed,unit:'m/s',color:C.green},
    {label:'速度 vx',value:s.vx,unit:'m/s',color:C.blue},
    {label:'速度 vy',value:s.vy,unit:'m/s',color:C.orange},
    {label:'位置 x',value:s.x,unit:'m',color:C.purple},
    {label:'位置 y',value:s.y,unit:'m',color:C.purple},
  ]},
  features(ctx){const d=Math.cos(M.rad(ctx.p.angF)-M.rad(ctx.p.angV));
    return [
      {label:'F 与 v₀ 夹角',value:M.fmt(M.deg(Math.acos(d)),0),unit:'°'},
      {label:'运动类型',value:Math.abs(d)>0.999?'直线':Math.abs(d)<0.02?'匀速率曲线':'曲线',unit:''},
      {label:'加速度大小',value:M.fmt(ctx.p.F,1),unit:'m/s²'},
    ]},
  freeBody(ctx,g){g.setWorld(-10,10,-10,10);g.begin('#f6f9fb');g.setAspect(true);
    g.dot(0,0,5,'#1b2c3b');
    const a=M.rad(ctx.p.angV),b=M.rad(ctx.p.angF);
    g.arrow(0,0,5*Math.cos(a),5*Math.sin(a),C.blue,'v',{labelOffset:13});
    g.arrow(0,0,5*Math.cos(b),5*Math.sin(b),C.red,'F',{labelOffset:13})},
  formulas:[
    {title:'曲线运动的条件',eq:'\\vec{F} \\times \\vec{v} \\neq 0 \\quad (\\theta \\neq 0^\\circ, 180^\\circ)',note:'当合力与速度方向不在同一直线上时，物体做曲线运动。'},
    {title:'速度方向',eq:'\\vec{v} \\parallel \\text{轨迹切线}',note:'曲线运动中，瞬时速度方向总是沿轨迹该点的切线方向。'},
    {title:'合力的分解',eq:'F_t \\Rightarrow \\Delta|v|;\\quad F_n \\Rightarrow \\Delta \\text{方向}',note:'把合力沿切向与法向分解：切向分力改变速率，法向分力改变运动方向。'},
    {title:'特例',eq:'\\vec{F} \\perp \\vec{v}: \\text{匀速率曲线};\\quad \\vec{F} \\parallel \\vec{v}: \\text{直线}',note:'合力始终垂直于速度时只改变方向不改变速率（如匀速圆周运动）。'},
  ],
  lesson:[
    {title:'曲线运动的速度方向',text:'曲线运动中速度方向时刻改变，任一时刻的速度方向沿轨迹该点的切线方向。',formula:'v 沿切线'},
    {title:'做曲线运动的条件',text:'物体所受合力的方向与速度方向不在同一直线上，轨迹就会向合力一侧弯曲。',formula:'F 与 v 不共线',demo:{angF:60}},
    {title:'力如何改变速度',text:'把合力正交分解：与速度平行的分量改变速度大小，与速度垂直的分量改变速度方向。',formula:'F∥→改大小，F⊥→改方向',demo:{angF:90}},
    {title:'轨迹的弯曲方向',text:'轨迹总是夹在速度方向与合力方向之间，并向合力方向弯曲。',formula:'轨迹向 F 一侧弯曲',demo:{angF:120}},
  ],
  track(ctx){const pts=[];for(let i=0;i<=80;i++){const s=6*i/80;const q=stateAt(ctx,s);pts.push([q.x,q.y])}return pts},
  clearTrail(ctx){},
};
})();
