/* 必修二 §8 机械能守恒定律 */
(function(){
'use strict';
const M=window.PM,H=window.H,C={blue:'#3a7fc4',orange:'#df7f3c',green:'#248f72',red:'#cf5454',yellow:'#b89324',purple:'#8669cb'};
window.MODELS=window.MODELS||{};
function solve(ctx){
  const m=ctx.p.m,h=ctx.p.h,v0=ctx.p.v0,mu=ctx.p.mu,g=ctx.p.g;
  const Ek0=.5*m*v0*v0,Ep0=m*g*h,E0=Ek0+Ep0;
  // 滑到斜面底端，摩擦做功 Wf=μmgcosθ·L，L=h/sinθ
  const th=M.rad(ctx.p.theta),L=h/Math.sin(th),Wf=mu*m*g*Math.cos(th)*L;
  const Eb=E0-Wf;               // 末机械能
  const vEnd=Math.sqrt(2*Math.max(Eb,0)/m);
  return {m,h,v0,mu,g,th,L,Ek0,Ep0,E0,Wf,Eb,vEnd};
}
function duration(ctx){const q=solve(ctx);return Math.max(Math.sqrt(2*q.h/q.g)*1.5,2)}
window.MODELS['mechanical-energy']={
  title:'机械能守恒定律',
  presets:[
    {name:'P0 · 光滑斜面',params:{m:2,h:10,v0:0,mu:0,theta:30,g:9.8}},
    {name:'P1 · 粗糙斜面',params:{m:2,h:10,v0:0,mu:0.3,theta:30,g:9.8}},
    {name:'P2 · 有初速度',params:{m:2,h:10,v0:5,mu:0,theta:30,g:9.8}},
    {name:'P3 · 大摩擦',params:{m:2,h:10,v0:0,mu:0.6,theta:30,g:9.8}},
  ],
  cases:[
    {id:'slide',label:'物体沿斜面下滑'},
    {id:'compare',label:'光滑 vs 粗糙'},
  ],
  params:[
    {key:'m',label:'质量 m',unit:'kg',min:0.5,max:10,step:0.5,default:2,damping:[2]},
    {key:'h',label:'高度 h',unit:'m',min:2,max:30,step:1,default:10,damping:[10]},
    {key:'v0',label:'初速度 v₀',unit:'m/s',min:0,max:20,step:0.5,default:0,damping:[0]},
    {key:'mu',label:'动摩擦因数 μ',unit:'',min:0,max:1,step:0.05,default:0,damping:[0]},
    {key:'theta',label:'斜面倾角 θ',unit:'°',min:10,max:70,step:1,default:30,damping:[30]},
    {key:'g',label:'重力加速度 g',unit:'m/s²',min:1,max:20,step:0.1,default:9.8,damping:[9.8]},
  ],
  toggles:[
    {key:'vec',label:'受力矢量',default:true},
    {key:'bars',label:'能量条',default:true},
    {key:'trail',label:'运动位置',default:true},
  ],
  graphTypes:[{id:'Et',label:'能量—位置'}, {id:'vt',label:'速度—时间'}],
  graphVars:[{key:'Ek',label:'动能',color:C.orange},{key:'Ep',label:'势能',color:C.blue},{key:'E',label:'机械能',color:C.green}],
  duration:duration,
  init(ctx){},
  draw(ctx,g){
    const q=solve(ctx),T=duration(ctx),t=Math.min(ctx.t,T),frac=t/T;
    const L=q.L;
    // 沿斜面的位置
    const s=L*frac;
    const x=s*Math.cos(q.th),y=q.h-s*Math.sin(q.th);
    const curH=Math.max(0,q.h-s*Math.sin(q.th));
    const curV=Math.sqrt(Math.max(0,2*(q.E0-q.m*q.g*curH-q.mu*q.m*q.g*Math.cos(q.th)*s)/q.m));
    const Ek=.5*q.m*curV*curV,Ep=q.m*q.g*curH,E=Ek+Ep;
    g.setWorld(-2,L*Math.cos(q.th)+6,-2,q.h*1.15,{l:44,r:24,t:24,b:30});
    g.begin('#ffffff');
    // 斜面
    g.poly([[0,0],[L*Math.cos(q.th),0],[L*Math.cos(q.th),q.h]],'#f0f5f8','#7d9b5c',2);
    g.line(0,0,L*Math.cos(q.th),q.h,'#7d9b5c',3);
    g.ground(0,-2,L*Math.cos(q.th)+6);
    // 物体
    g.rect(x-.7,y,1.4,1.4,C.green,'#e3f2ec');
    // 受力
    if(ctx.v.vec){
      const sc=1.5/Math.max(q.m*q.g,1)*2;
      g.arrow(x,y+.7,x,y+.7-q.m*q.g*sc,C.red,'G',{width:2.2,head:8});
      g.arrow(x,y+.7,x-Math.sin(q.th)*q.m*q.g*Math.cos(q.th)*sc,y+.7+Math.cos(q.th)*q.m*q.g*Math.cos(q.th)*sc,C.blue,'N',{width:2,head:7});
    }
    // 能量条
    if(ctx.v.bars){
      const c=g.ctx,bx=g.w-150,by=g.h-100,bw=18,bh=70;
      const Emax=Math.max(q.E0,1);
      const bars=[['Ek',Ek,C.orange],['Ep',Ep,C.blue],['E',E,C.green]];
      bars.forEach((b,i)=>{
        const h0=b[1]/Emax*bh;
        c.fillStyle='rgba(255,255,255,.8)';c.fillRect(bx+i*46,by-bh,bw,bh);
        c.fillStyle=b[2];c.fillRect(bx+i*46,by-h0,bw,h0);
        c.strokeStyle='#d6e1e9';c.strokeRect(bx+i*46,by-bh,bw,bh);
        g.textPx(bx+i*46+bw/2,by+10,b[0],b[2],10,'center');
      });
    }
    H.badge(g,12,10,[
      `m = ${M.fmt(q.m,1)} kg   h = ${M.fmt(q.h,0)} m   μ = ${M.fmt(q.mu,2)}   θ = ${M.fmt(q.theta,0)}°`,
      `当前：高度 ${M.fmt(curH,1)} m   速度 ${M.fmt(curV,2)} m/s`,
      `动能 Ek = ${M.fmt(Ek,1)} J   势能 Ep = ${M.fmt(Ep,1)} J   机械能 E = ${M.fmt(E,1)} J`,
      q.mu>0?`摩擦耗散 Wf = ${M.fmt(q.mu*q.m*q.g*Math.cos(q.th)*s,1)} J（机械能不守恒）`:'✓ 光滑斜面：机械能守恒',
    ]);
  },
  drawGraph(ctx,g){
    const q=solve(ctx),L=q.L,Emax=Math.max(q.E0,1)*1.1;
    const isE=ctx.graphType==='Et';
    if(isE){
      H.graphFrame(g,{xmin:0,xmax:L,ymin:0,ymax:Emax,xlabel:'沿斜面位移 s (m)',ylabel:'能量 (J)',title:'能量—位移关系',nx:5,ny:4,xDigits:0,yDigits:0});
      const Ek=s=>{const curH=q.h-s*Math.sin(q.th);return Math.max(0,q.E0-q.m*q.g*curH-q.mu*q.m*q.g*Math.cos(q.th)*s)};
      const Ep=s=>q.m*q.g*Math.max(0,q.h-s*Math.sin(q.th));
      if(ctx.graphVars.Ek)H.plot(g,Ek,0,L,C.orange,2.4);
      if(ctx.graphVars.Ep)H.plot(g,Ep,0,L,C.blue,2.4);
      if(ctx.graphVars.E)H.plot(g,s=>Ek(s)+Ep(s),0,L,C.green,2.2,q.mu>0?[5,4]:null);
    }else{
      const T=duration(ctx),vmax=Math.max(q.vEnd,q.v0)*1.2;
      H.graphFrame(g,{xmin:0,xmax:T,ymin:0,ymax:vmax,xlabel:'时间 t (s)',ylabel:'速度 (m/s)',title:'速度—时间',nx:5,ny:4,xDigits:1,yDigits:0});
      const a=q.g*Math.sin(q.th)-q.mu*q.g*Math.cos(q.th);
      H.plot(g,t=>Math.max(0,q.v0+a*t),0,T,C.green,2.4);
    }
    H.cursor(g,ctx.t,0,duration(ctx));
  },
  graphHover(ctx,g,px,py){const q=solve(ctx);const[wx]=g.U(px,py);const L=q.L;
    const s=M.clamp(wx,0,L),curH=q.h-s*Math.sin(q.th);
    const Ek=Math.max(0,q.E0-q.m*q.g*curH-q.mu*q.m*q.g*Math.cos(q.th)*s);
    return `s=${M.fmt(s,1)}m  Ek=${M.fmt(Ek,1)}J  Ep=${M.fmt(q.m*q.g*curH,1)}J`},
  readouts(ctx){const q=solve(ctx),T=duration(ctx),frac=Math.min(ctx.t/T,1),s=q.L*frac;
    const curH=Math.max(0,q.h-s*Math.sin(q.th));
    const curV=Math.sqrt(Math.max(0,2*(q.E0-q.m*q.g*curH-q.mu*q.m*q.g*Math.cos(q.th)*s)/q.m));
    return [
      {label:'当前高度',value:curH,unit:'m',color:C.blue},
      {label:'当前速度',value:curV,unit:'m/s',color:C.green},
      {label:'动能 Ek',value:.5*q.m*curV*curV,unit:'J',color:C.orange},
      {label:'势能 Ep',value:q.m*q.g*curH,unit:'J',color:C.blue},
      {label:'机械能 E',value:.5*q.m*curV*curV+q.m*q.g*curH,unit:'J',color:C.green},
      {label:'摩擦耗散',value:q.mu*q.m*q.g*Math.cos(q.th)*s,unit:'J',color:C.red},
    ]},
  features(ctx){const q=solve(ctx);return [
    {label:'初机械能 E₀',value:M.fmt(q.E0,1),unit:'J'},
    {label:'末机械能 E',value:M.fmt(q.Eb,1),unit:'J'},
    {label:'摩擦耗散',value:M.fmt(q.Wf,1),unit:'J'},
    {label:'底端速度',value:M.fmt(q.vEnd,2),unit:'m/s'},
    {label:'机械能守恒',value:q.mu===0?'是':'否',unit:''},
  ]},
  freeBody(ctx,g){g.setWorld(-10,10,-10,10);g.begin('#f6f9fb');g.setAspect(true);
    g.rect(-1.5,-1.5,3,3,C.green,'#e3f2ec');
    g.arrow(0,0,0,-5,C.red,'G',{labelOffset:13});
    g.arrow(0,1.5,0,5,C.blue,'N',{labelOffset:13})},
  formulas:[
    {title:'动能',eq:'E_k = ½mv²',note:'物体由于运动而具有的能量。'},
    {title:'重力势能',eq:'E_p = mgh',note:'物体由于位置（高度）而具有的能量，h 相对参考平面。'},
    {title:'机械能守恒',eq:'E_{k1} + E_{p1} = E_{k2} + E_{p2}',note:'只有重力或弹力做功时，机械能总量保持不变。'},
    {title:'功能关系',eq:'W非保守 = ΔE机械',note:'除重力、弹力外的其他力（如摩擦）做功等于机械能的变化量。'},
    {title:'摩擦耗散',eq:'Q = f·s = μmgcosθ·s',note:'摩擦力做功把机械能转化为内能，机械能减少。'},
  ],
  lesson:[
    {title:'机械能的组成',text:'机械能是动能与势能之和。动能由速度决定，重力势能由高度决定。',formula:'E = Ek + Ep = ½mv² + mgh',demo:{mu:0,v0:0}},
    {title:'守恒条件',text:'只有重力或弹力做功时机械能守恒；有摩擦力做功时机械能减少。',formula:'W非保守 = ΔE',demo:{mu:0.3}},
    {title:'能量转化',text:'下滑过程中势能转化为动能，光滑时两者之和不变，粗糙时部分转化为内能。',formula:'Ep↓ → Ek↑ (+Q)',demo:{mu:0}},
    {title:'功能关系',text:'摩擦耗散的能量等于摩擦力乘以路程，可用能量法求末速度。',formula:'½mv² = mgh − μmgcosθ·s',demo:{mu:0.6}},
  ],
};
})();
