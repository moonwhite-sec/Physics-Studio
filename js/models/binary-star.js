/* 必修二 §7 双星系统 —— 绕共同质心同角速度转动，m₁r₁ = m₂r₂ */
(function(){
'use strict';
const M=window.PM,H=window.H,C={blue:'#3a7fc4',orange:'#df7f3c',green:'#248f72',red:'#cf5454',yellow:'#b89324',purple:'#8669cb'};
window.MODELS=window.MODELS||{};
const G=1;

function solve(ctx){
  const m1=ctx.p.m1,m2=ctx.p.m2,d=ctx.p.d;
  const r1=d*m2/(m1+m2), r2=d*m1/(m1+m2); // 质心条件 m1·r1 = m2·r2
  const w=Math.sqrt(G*(m1+m2)/(d*d*d));     // 共同角速度
  const T=2*Math.PI/w;
  const v1=w*r1,v2=w*r2;
  const F=G*m1*m2/(d*d);
  return {m1,m2,d,r1,r2,w,T,v1,v2,F};
}

window.MODELS['binary-star']={
  title:'双星系统',
  presets:[
    {name:'P0 · 等质量双星',params:{m1:3,m2:3,d:6}},
    {name:'P1 · 一大一小',params:{m1:5,m2:2,d:6}},
    {name:'P2 · 悬殊质量',params:{m1:8,m2:1,d:6}},
  ],
  cases:[
    {id:'orbit',label:'双星绕质心转动'},
    {id:'compare',label:'质量—半径关系'},
  ],
  params:[
    {key:'m1',label:'星体质量 m₁',unit:'',min:1,max:9,step:0.1,default:3,damping:[3]},
    {key:'m2',label:'星体质量 m₂',unit:'',min:1,max:9,step:0.1,default:3,damping:[3]},
    {key:'d',label:'两星间距 d',unit:'',min:3,max:10,step:0.1,default:6},
  ],
  toggles:[
    {key:'vec',label:'速度矢量',default:true},
    {key:'line',label:'质心连线',default:true},
    {key:'trail',label:'运动轨迹',default:true},
    {key:'stars',label:'星空背景',default:true},
  ],
  graphTypes:[{id:'mr',label:'m₁r₁ = m₂r₂ 验证'}],
  graphVars:[{key:'x',label:'半径 r',color:C.green}],
  duration(ctx){return solve(ctx).T},
  init(ctx){},
  draw(ctx,g){
    const q=solve(ctx),span=Math.max(q.r1,q.r2)*1.5;
    g.setWorld(-span,span,-span,span,{l:24,r:24,t:24,b:24});
    g.setAspect(true); // 等比坐标：轨道圆与双星位置严格对齐
    g.begin('#ffffff');
    if(ctx.v.stars){const c=g.ctx;c.save();
      for(let i=0;i<44;i++){const a=i*2.4,rr=((i*47)%100)/100;
        const px=(Math.cos(a)*rr+1)/2*g.w,py=(Math.sin(a)*rr+1)/2*g.h;
        c.fillStyle=i%3===0?'rgba(58,127,196,.16)':'rgba(134,105,203,.12)';
        c.beginPath();c.arc(px,py,i%5===0?1.8:1.1,0,Math.PI*2);c.fill()}
      c.restore()}
    const th=q.w*ctx.t;
    // 两星位置：质心在原点，方向相反
    const x1=q.r1*Math.cos(th),y1=q.r1*Math.sin(th);
    const x2=-q.r2*Math.cos(th),y2=-q.r2*Math.sin(th);
    if(ctx.v.line)g.line(x1,y1,x2,y2,'rgba(108,126,145,.4)',1.4,[4,4]);
    // 质心
    g.dot(0,0,4,C.yellow,'#ffffff');g.text(0.3,-0.3,'质心 O','#b89324',10);
    // 轨迹圆
    if(ctx.v.trail){g.circle(0,0,q.r1,'rgba(58,127,196,.3)',1.2,[4,4]);g.circle(0,0,q.r2,'rgba(223,127,60,.3)',1.2,[4,4])}
    // 速度矢量（切向）
    if(ctx.v.vec){
      const v1x=-Math.sin(th),v1y=Math.cos(th),v2x=Math.sin(th),v2y=-Math.cos(th);
      g.arrow(x1,y1,x1+v1x*1.3,y1+v1y*1.3,C.blue,'v₁',{width:2,head:7,labelOffset:12});
      g.arrow(x2,y2,x2+v2x*1.3,y2+v2y*1.3,C.orange,'v₂',{width:2,head:7,labelOffset:12});
      // 引力（指向质心/对方）
      g.arrow(x1,y1,x1-Math.cos(th)*1.2,y1-Math.sin(th)*1.2,C.red,'F',{width:2,head:7,labelOffset:10});
    }
    // 星体（大小随质量）
    const s1=0.28+0.12*Math.sqrt(q.m1),s2=0.28+0.12*Math.sqrt(q.m2);
    const r1=Math.max(5,s1*8),r2=Math.max(5,s2*8);
    g.dot(x1,y1,r1,C.blue,'#ffffff');
    g.dot(x2,y2,r2,C.orange,'#ffffff');
    // 质量标注沿各自轨道半径向外偏移（像素），窄屏与大屏都不会漂出画布。
    const [p1x,p1y]=g.P(x1,y1),[p2x,p2y]=g.P(x2,y2);
    const ux=Math.cos(th),uy=Math.sin(th);
    g.textPx(p1x+ux*(r1+16),p1y-uy*(r1+16),`m₁=${M.fmt(q.m1,1)}`,C.blue,11,'center','middle','600');
    g.textPx(p2x-ux*(r2+16),p2y+uy*(r2+16),`m₂=${M.fmt(q.m2,1)}`,C.orange,11,'center','middle','600');
    g.textPx(g.w-14,20,`周期 T = ${M.fmt(q.T,2)}   ω = ${M.fmt(q.w,3)}`,C.green,12,'right','middle','600');
  },
  drawGraph(ctx,g){
    const q=solve(ctx);
    const mm=Math.max(q.m1,q.m2)*1.2;
    H.graphFrame(g,{xmin:0,xmax:mm,ymin:0,ymax:Math.max(q.r1,q.r2)*1.4,xlabel:'质量 m',title:'轨道半径 r 与质量 m 的关系',nx:5,ny:4,xDigits:0,yDigits:1});
    if(ctx.graphVars.x){
      // r1 = d·m2/(m1+m2)，固定 m2 变化 m1
      H.plot(g,m1=>q.d*q.m2/(m1+q.m2),0.5,mm,C.blue,2.2);
      H.plot(g,m2=>q.d*q.m1/(q.m1+m2),0.5,mm,C.orange,2.2);
    }
    [[q.m1,q.r1,C.blue,'r₁'],[q.m2,q.r2,C.orange,'r₂']].forEach(([m,r,col,lab])=>{
      const[px]=g.P(m,0),[,py]=g.P(0,r);g.dotPx(px,py,4,col);g.textPx(px+5,py-5,lab,col,10)});
  },
  graphHover(ctx,g,px,py){const[wx]=g.U(px,py);const q=solve(ctx);
    return `m=${M.fmt(wx,1)}  r₁=${M.fmt(q.d*q.m2/(wx+q.m2),2)}  r₂=${M.fmt(q.d*wx/(wx+q.m2),2)}`},
  readouts(ctx){const q=solve(ctx);return [
    {label:'星1轨道半径 r₁',value:q.r1,unit:'',color:C.blue,digits:2},
    {label:'星2轨道半径 r₂',value:q.r2,unit:'',color:C.orange,digits:2},
    {label:'共同角速度 ω',value:q.w,unit:'',color:C.green,digits:3},
    {label:'周期 T',value:q.T,unit:'',color:C.purple,digits:2},
    {label:'星1线速度 v₁',value:q.v1,unit:'',color:C.blue,digits:2},
    {label:'星2线速度 v₂',value:q.v2,unit:'',color:C.orange,digits:2},
  ]},
  features(ctx){const q=solve(ctx);return [
    {label:'m₁r₁',value:M.fmt(q.m1*q.r1,2),unit:''},
    {label:'m₂r₂',value:M.fmt(q.m2*q.r2,2),unit:''},
    {label:'向心力 F',value:M.fmt(q.F,2),unit:''},
    {label:'r₁ : r₂',value:`${M.fmt(q.r1,1)} : ${M.fmt(q.r2,1)}`,unit:''},
  ]},
  freeBody(ctx,g){const q=solve(ctx);g.setWorld(-8,8,-8,8);g.begin('#f6f9fb');g.setAspect(true);
    g.dot(-3,0,12,C.blue,'#ffffff');g.dot(3,0,9,C.orange,'#ffffff');
    g.dot(1.2,0,4,C.yellow,'#ffffff');
    g.arrow(-3,0,-0.5,0,C.red,'F₁',{labelOffset:14});
    g.arrow(3,0,0.5,0,C.red,'F₂',{labelOffset:14})},
  formulas:[
    {title:'质心条件',eq:'m_1 r_1 = m_2 r_2',note:'两星绕共同质心转动，质心始终在两星连线上且保持不动。'},
    {title:'轨道半径',eq:'r_1 = \\frac{m_2}{m_1+m_2}d, \\quad r_2 = \\frac{m_1}{m_1+m_2}d',note:'质量大的星体轨道半径小，离质心更近。'},
    {title:'共同角速度',eq:'\\omega = \\sqrt{\\frac{G(m_1+m_2)}{d^3}}',note:'两星角速度（周期）相同，始终在质心两侧。'},
    {title:'万有引力提供向心力',eq:'\\frac{Gm_1m_2}{d^2} = m_1\\omega^2 r_1 = m_2\\omega^2 r_2',note:'彼此的万有引力充当各自做圆周运动的向心力。'},
    {title:'线速度关系',eq:'v_1 r_2 = v_2 r_1 \\;\\Rightarrow\\; \\frac{v_1}{v_2}=\\frac{m_2}{m_1}',note:'质量大的星体线速度小。'},
  ],
  lesson:[
    {title:'什么是双星系统',text:'两颗星在彼此万有引力作用下，绕共同质心做同周期的圆周运动。',formula:'m_1r_1=m_2r_2'},
    {title:'质心为什么不动',text:'两星质量与半径成反比，质心位置始终保持不变，两星在质心两侧同步转动。',formula:'r_1=\\frac{m_2}{m_1+m_2}d'},
    {title:'角速度相同',text:'两星必须保持在同一直线上，因此转一圈的时间相同——角速度、周期完全相同。',formula:'\\omega=\\sqrt{\\frac{G(m_1+m_2)}{d^3}}'},
    {title:'质量大的更"稳"',text:'质量越大的星体，轨道半径越小、线速度越小，越靠近质心。',formula:'\\frac{v_1}{v_2}=\\frac{m_2}{m_1}'},
  ],
  track(ctx){const q=solve(ctx),pts=[];
    for(let i=0;i<=120;i++){const th=2*Math.PI*i/120;pts.push([q.r1*Math.cos(th),q.r1*Math.sin(th)])}return pts},
};
})();
