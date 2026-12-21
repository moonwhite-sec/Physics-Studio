/* 必修一 §4 板块与连接体 */
(function(){
'use strict';
const M=window.PM,H=window.H,C={blue:'#3a7fc4',orange:'#df7f3c',green:'#248f72',red:'#cf5454',yellow:'#b89324',purple:'#8669cb'};
window.MODELS=window.MODELS||{};
/* 长木板 M 置于光滑地面，物块 m 以 v0 滑上，μ 摩擦。求两者加速度与相对运动 */
function solve(ctx){
  const m=ctx.p.m,M=ctx.p.M,v0=ctx.p.v0,mu=ctx.p.mu,g=ctx.p.g;
  const f=mu*m*g;
  const am=-f/m;           // 物块减速
  const aM=f/M;            // 木板加速
  const aRel=am-aM;        // 相对加速度（负）
  const tRel=aRel!==0?-v0/aRel:0;   // 达到共速时间
  const vCommon=v0+aM*tRel;         // 共同速度
  return {m,M,v0,mu,g,f,am,aM,aRel,tRel,vCommon};
}
function duration(ctx){const q=solve(ctx);return Math.max(q.tRel*1.5,3,ctx.p.T||4)}
window.MODELS['block-model']={
  title:'板块与连接体',
  presets:[
    {name:'P0 · 经典板块',params:{m:2,M:4,v0:10,mu:0.4,g:9.8}},
    {name:'P1 · 大摩擦',params:{m:2,M:4,v0:10,mu:0.8,g:9.8}},
    {name:'P2 · 木板很轻',params:{m:2,M:1,v0:10,mu:0.4,g:9.8}},
  ],
  cases:[
    {id:'block',label:'物块—长木板'},
    {id:'connect',label:'连接体（整体法）'},
  ],
  params:[
    {key:'m',label:'物块质量 m',unit:'kg',min:0.5,max:8,step:0.5,default:2,damping:[2]},
    {key:'M',label:'木板质量 M',unit:'kg',min:0.5,max:12,step:0.5,default:4,damping:[4]},
    {key:'v0',label:'物块初速 v₀',unit:'m/s',min:2,max:25,step:0.5,default:10,damping:[10]},
    {key:'mu',label:'动摩擦因数 μ',unit:'',min:0.05,max:1,step:0.05,default:0.4,damping:[0]},
    {key:'g',label:'重力加速度 g',unit:'m/s²',min:1,max:20,step:0.1,default:9.8,damping:[9.8]},
  ],
  toggles:[
    {key:'vec',label:'受力 / 速度矢量',default:true},
    {key:'trail',label:'运动位置',default:true},
    {key:'board',label:'木板长度',default:true},
  ],
  graphTypes:[{id:'vt',label:'速度—时间（含共速）'}],
  graphVars:[{key:'m',label:'物块 m',color:C.orange},{key:'M',label:'木板 M',color:C.blue}],
  duration:duration,
  init(ctx){},
  draw(ctx,g){
    const q=solve(ctx),t=ctx.t;
    const common=Math.min(t,q.tRel);
    const xm=q.v0*common+.5*q.am*common*common;  // 物块位移
    const xM=.5*q.aM*common*common;              // 木板位移
    const rel=xm-xM;                              // 相对位移
    const boardLen=Math.max(rel*1.4,6);
    g.setWorld(-4,boardLen+12,-3,5,{l:40,r:24,t:24,b:30});
    g.begin('#ffffff');
    g.ground(0,-4,boardLen+12);
    // 木板
    if(ctx.v.board)g.rect(xM,0,boardLen,1,'#7d9b5c','#edf4e4');
    g.text(xM+boardLen/2,-.6,'木板 M','#7d9b5c',10,'center');
    // 物块
    g.rect(xm-.7,1,1.4,1.4,C.orange,'#e0c89a');
    g.text(xm,2.8,'物块 m','#df7f3c',11,'center');
    // 矢量
    if(ctx.v.vec){
      const vm=q.v0+q.am*common,vM=q.aM*common;
      g.arrow(xm,2,xm+vm*.4,2,C.orange,'vₘ',{width:2.2,head:8});
      g.arrow(xM+boardLen/2,.5,xM+boardLen/2+vM*.4,.5,C.blue,'vM',{width:2.2,head:8});
      // 摩擦力
      g.arrow(xm-.7,1,xm-.7-Math.sign(q.f)*q.f*.1,1,C.red,'f',{width:1.8,head:7});
    }
    // 相对位移标注
    if(ctx.v.trail){
      g.line(xM,3.6,xm,3.6,'#8fa0b0',1.4);
      g.text((xM+xm)/2,4,`相对位移 ${M.fmt(rel,2)} m`,'#b89324',10,'center');
    }
    const reached=t>=q.tRel;
    H.badge(g,12,10,[
      `m = ${M.fmt(q.m,1)} kg   M = ${M.fmt(q.M,1)} kg   μ = ${M.fmt(q.mu,2)}   v₀ = ${M.fmt(q.v0,1)} m/s`,
      `物块加速度 aₘ = −${M.fmt(Math.abs(q.am),2)} m/s²   木板加速度 aM = ${M.fmt(q.aM,2)} m/s²`,
      `共速时刻 t = ${M.fmt(q.tRel,2)} s   共同速度 = ${M.fmt(q.vCommon,2)} m/s   ${reached?'✓ 已共速':'… 相对滑动中'}`,
    ]);
  },
  drawGraph(ctx,g){
    const q=solve(ctx),T=duration(ctx),tRel=q.tRel;
    const vmax=q.v0*1.15;
    H.graphFrame(g,{xmin:0,xmax:T,ymin:0,ymax:vmax,xlabel:'时间 t (s)',ylabel:'速度 (m/s)',title:'板块速度—时间',nx:5,ny:4,xDigits:1,yDigits:0});
    const vm=t=>t<=tRel?q.v0+q.am*t:q.vCommon;
    const vM=t=>t<=tRel?q.aM*t:q.vCommon;
    if(ctx.graphVars.m)H.plot(g,vm,0,T,C.orange,2.4);
    if(ctx.graphVars.M)H.plot(g,vM,0,T,C.blue,2.4);
    const[px]=g.P(tRel,0);g.linePx(px,g.world.pad.t,px,g.h-g.world.pad.b,C.yellow,1,[4,4]);
    g.textPx(px+5,g.world.pad.t+12,'共速',C.yellow,10);
    H.cursor(g,ctx.t,0,T);
  },
  graphHover(ctx,g,px,py){const q=solve(ctx);const[wx]=g.U(px,py),t=M.clamp(wx,0,duration(ctx));
    const tc=Math.min(t,q.tRel);const vm=t<=q.tRel?q.v0+q.am*t:q.vCommon,vM=t<=q.tRel?q.aM*t:q.vCommon;
    return `t=${M.fmt(t,2)}s  v物块=${M.fmt(vm,2)}  v木板=${M.fmt(vM,2)}m/s`},
  readouts(ctx){const q=solve(ctx),t=Math.min(ctx.t,q.tRel);return [
    {label:'时刻 t',value:ctx.t,unit:'s',color:C.yellow},
    {label:'物块速度',value:q.v0+q.am*t,unit:'m/s',color:C.orange},
    {label:'木板速度',value:q.aM*t,unit:'m/s',color:C.blue},
    {label:'摩擦力 f',value:q.f,unit:'N',color:C.red},
    {label:'物块加速度',value:q.am,unit:'m/s²',color:C.orange},
    {label:'木板加速度',value:q.aM,unit:'m/s²',color:C.blue},
  ]},
  features(ctx){const q=solve(ctx);return [
    {label:'共速时刻',value:M.fmt(q.tRel,2),unit:'s'},
    {label:'共同速度',value:M.fmt(q.vCommon,2),unit:'m/s'},
    {label:'相对位移',value:M.fmt(q.v0*q.tRel+.5*q.aRel*q.tRel*q.tRel,2),unit:'m'},
    {label:'摩擦生热 Q',value:M.fmt(q.f*Math.abs(q.v0*q.tRel+.5*q.aRel*q.tRel*q.tRel),2),unit:'J'},
  ]},
  freeBody(ctx,g){g.setWorld(-10,10,-10,10);g.begin('#f6f9fb');g.setAspect(true);
    g.rect(-1.5,-1,3,2,C.orange,'#e0c89a');
    g.arrow(0,0,4,0,C.red,'f',{labelOffset:13});
    g.arrow(0,0,0,3.5,C.blue,'N',{labelOffset:13});
    g.arrow(0,0,0,-3.5,C.yellow,'G',{labelOffset:13})},
  formulas:[
    {title:'摩擦力',eq:'f = μmg',note:'物块与木板间的滑动摩擦力。'},
    {title:'物块加速度',eq:'aₘ = −f/m = −μg',note:'物块受摩擦力减速。'},
    {title:'木板加速度',eq:'aM = f/M = μmg/M',note:'木板受反作用力加速（地面光滑）。'},
    {title:'共速条件',eq:'v₀ − μgt = (μmg/M)t',note:'物块与木板速度相等时停止相对滑动。'},
    {title:'共速时间',eq:'t = Mv₀ / [μg(m+M)]',note:'由共速条件解出。'},
    {title:'动量守恒',eq:'mv₀ = (m+M)v共',note:'系统水平方向不受外力，动量守恒，可直接求共同速度。'},
    {title:'摩擦生热',eq:'Q = f·Δx相对',note:'摩擦生热等于摩擦力乘以相对位移。'},
  ],
  lesson:[
    {title:'隔离法分析',text:'分别隔离物块和木板画受力图，物块受摩擦力减速，木板受反作用力加速。',formula:'aₘ=−μg，aM=μmg/M',demo:{m:2,M:4,mu:0.4}},
    {title:'共速时刻',text:'两者速度相等的时刻是临界点：之前相对滑动，之后一起匀速。',formula:'t = Mv₀/[μg(m+M)]'},
    {title:'动量守恒视角',text:'系统水平方向动量守恒，可直接求共同速度，不必细究过程。',formula:'v共 = mv₀/(m+M)'},
    {title:'能量转化',text:'损失的机械能转化为内能，等于摩擦力乘相对位移。',formula:'Q = f·Δx相对',demo:{mu:0.8}},
  ],
};
})();
