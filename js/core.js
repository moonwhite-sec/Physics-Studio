/* ============================================================
   核心引擎：Canvas 绘图工具 + 数学工具
   所有模型复用，保证视觉与交互一致
   ============================================================ */
(function(){
'use strict';

/* ---------- 数学工具 ---------- */
const M = {
  clamp:(v,a,b)=>Math.max(a,Math.min(b,v)),
  lerp:(a,b,t)=>a+(b-a)*t,
  // 指数阻尼：向目标平滑逼近（用于临界值附近的“阻尼”手感）
  damp:(cur,target,lambda,dt)=>target+(cur-target)*Math.exp(-lambda*dt),
  round:(v,n=2)=>{const p=Math.pow(10,n);return Math.round(v*p)/p},
  fmt:(v,n=2)=>{ if(!isFinite(v))return '—'; const s=Number(v).toFixed(n); return s==='-0.00'||s==='-0'?'0':s.replace(/\.?0+$/,m=>m.includes('.')?'':m); },
  rad:d=>d*Math.PI/180,
  deg:r=>r*180/Math.PI,
  hypot:(x,y)=>Math.sqrt(x*x+y*y),
  dist:(x1,y1,x2,y2)=>Math.hypot(x2-x1,y2-y1),
  // 平滑缓动
  ease:t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2,
};
window.PM = M;

/* ---------- Canvas 绘图工具 ---------- */
class CanvasKit{
  constructor(canvas){
    this.canvas=canvas;
    this.ctx=canvas.getContext('2d');
    this.w=0;this.h=0;
    this.world={xmin:0,xmax:10,ymin:0,ymax:10,pad:{l:40,r:24,t:20,b:34}};
    this.aspect=false; // 等比缩放模式（受力分析图用，避免圆被拉成椭圆）
    this.dpr=Math.min(window.devicePixelRatio||1,2);
    this.resize();
  }
  setAspect(v){this.aspect=!!v;return this}
  _scale(){
    const {xmin,xmax,ymin,ymax,pad}=this.world;
    const w=this.w-pad.l-pad.r, h=this.h-pad.t-pad.b;
    if(this.aspect){
      const s=Math.min(w/(xmax-xmin||1),h/(ymax-ymin||1));
      const contentW=(xmax-xmin)*s, contentH=(ymax-ymin)*s;
      const ox=pad.l+(w-contentW)/2;              // 内容居中后的左边界
      const oyBottom=pad.t+(h+contentH)/2;        // 内容居中后的底边（P 用减号，故为底部）
      return {sx:s,sy:s,ox,oy:oyBottom};
    }
    return {sx:w/(xmax-xmin||1),sy:h/(ymax-ymin||1),ox:pad.l,oy:pad.t+h};
  }
  resize(){
    const r=this.canvas.getBoundingClientRect();
    const w=Math.max(1,Math.round(r.width)),h=Math.max(1,Math.round(r.height));
    if(w===this.w&&h===this.h) return;
    this.w=w;this.h=h;
    this.canvas.width=Math.round(w*this.dpr);
    this.canvas.height=Math.round(h*this.dpr);
    this.ctx.setTransform(this.dpr,0,0,this.dpr,0,0);
  }
  setWorld(xmin,xmax,ymin,ymax,pad){
    this.world={xmin,xmax,ymin,ymax,pad:Object.assign({l:40,r:24,t:20,b:34},pad||{})};
    return this;
  }
  P(x,y){
    const {xmin,ymin}=this.world;
    const {sx,sy,ox,oy}=this._scale();
    return [ox+(x-xmin)*sx, oy-(y-ymin)*sy];
  }
  U(px,py){
    const {xmin,ymin}=this.world;
    const {sx,sy,ox,oy}=this._scale();
    return [xmin+(px-ox)/sx, ymin+(oy-py)/sy];
  }
  begin(bg){
    this.resize();
    const c=this.ctx;
    c.setTransform(this.dpr,0,0,this.dpr,0,0);
    c.clearRect(0,0,this.w,this.h);
    if(bg){c.fillStyle=bg;c.fillRect(0,0,this.w,this.h)}
    c.lineCap='round';c.lineJoin='round';
    return this;
  }
  line(x1,y1,x2,y2,color='#6c7e91',width=1.5,dash){
    const c=this.ctx,[a,b]=this.P(x1,y1),[d,e]=this.P(x2,y2);
    c.save();c.beginPath();c.moveTo(a,b);c.lineTo(d,e);
    c.strokeStyle=color;c.lineWidth=width;
    if(dash)c.setLineDash(Array.isArray(dash)?dash:[dash]);
    c.stroke();c.restore();return this;
  }
  // 像素坐标直线（用于坐标轴刻度等）
  linePx(px1,py1,px2,py2,color,width,dash){
    const c=this.ctx;c.save();c.beginPath();c.moveTo(px1,py1);c.lineTo(px2,py2);
    c.strokeStyle=color;c.lineWidth=width||1;
    if(dash)c.setLineDash(Array.isArray(dash)?dash:[dash]);
    c.stroke();c.restore();return this;
  }
  arrow(x1,y1,x2,y2,color='#248f72',label,opt={}){
    const c=this.ctx,[a,b]=this.P(x1,y1),[d,e]=this.P(x2,y2);
    const dx=d-a,dy=e-b,len=Math.hypot(dx,dy);
    if(len<1) return this;
    const head=opt.head||9, lw=opt.width||2.4;
    const ux=dx/len,uy=dy/len;
    c.save();
    c.strokeStyle=color;c.fillStyle=color;c.lineWidth=lw;
    c.beginPath();c.moveTo(a,b);c.lineTo(d-ux*head*.6,e-uy*head*.6);c.stroke();
    // 箭头头部
    const ang=Math.atan2(dy,dx);
    c.beginPath();
    c.moveTo(d,e);
    c.lineTo(d-head*Math.cos(ang-.42),e-head*Math.sin(ang-.42));
    c.lineTo(d-head*Math.cos(ang+.42),e-head*Math.sin(ang+.42));
    c.closePath();c.fill();
    if(label){
      const off=opt.labelOffset||14;
      const mx=(a+d)/2 - uy*off, my=(b+e)/2 + ux*off;
      c.font=(opt.font||`600 12px ${getComputedStyle(document.body).getPropertyValue('--mono')||'monospace'}`);
      c.fillStyle=opt.labelColor||color;
      c.textAlign='center';c.textBaseline='middle';
      c.fillText(label,mx,my);
    }
    c.restore();return this;
  }
  dot(x,y,r=4,color='#248f72',stroke){
    const c=this.ctx,[a,b]=this.P(x,y);
    c.save();c.beginPath();c.arc(a,b,r,0,Math.PI*2);
    c.fillStyle=color;c.fill();
    if(stroke){c.lineWidth=1.5;c.strokeStyle=stroke;c.stroke()}
    c.restore();return this;
  }
  dotPx(px,py,r,color,stroke){
    const c=this.ctx;c.save();c.beginPath();c.arc(px,py,r,0,Math.PI*2);
    c.fillStyle=color;c.fill();if(stroke){c.lineWidth=1.5;c.strokeStyle=stroke;c.stroke()}
    c.restore();return this;
  }
  text(x,y,s,color='#3b4d5e',size=12,align='left',baseline='middle'){
    const c=this.ctx,[a,b]=this.P(x,y);
    c.save();c.font=`${size}px ${this.fontFamily()}`;c.fillStyle=color;
    c.textAlign=align;c.textBaseline=baseline;c.fillText(s,a,b);c.restore();return this;
  }
  textPx(px,py,s,color='#3b4d5e',size=12,align='left',baseline='middle',weight=''){
    const c=this.ctx;c.save();c.font=`${weight} ${size}px ${this.fontFamily()}`.trim();
    c.fillStyle=color;c.textAlign=align;c.textBaseline=baseline;c.fillText(s,px,py);c.restore();return this;
  }
  fontFamily(){return getComputedStyle(document.body).getPropertyValue('--font')||'sans-serif'}
  curve(points,color='#248f72',width=2,dash){
    if(!points||points.length<2)return this;
    const c=this.ctx;c.save();c.beginPath();
    points.forEach((pt,i)=>{const[x,y]=this.P(pt[0],pt[1]);i?c.lineTo(x,y):c.moveTo(x,y)});
    c.strokeStyle=color;c.lineWidth=width;
    if(dash)c.setLineDash(Array.isArray(dash)?dash:[dash]);
    c.stroke();c.restore();return this;
  }
  // 轨迹虚线（带渐变透明）
  trail(points,color='rgba(36,143,114,.5)',width=1.5){
    return this.curve(points,color,width,[4,4]);
  }
  rect(x,y,w,h,color,fill){
    const c=this.ctx,[a,b]=this.P(x,y),[d,e]=this.P(x+w,y+h);
    c.save();c.beginPath();c.rect(a,b,d-a,e-b);
    if(fill){c.fillStyle=fill;c.fill()}
    if(color){c.strokeStyle=color;c.lineWidth=1.5;c.stroke()}
    c.restore();return this;
  }
  arrowPx(x1,y1,x2,y2,color,label,opt={}){
    const c=this.ctx;const dx=x2-x1,dy=y2-y1,len=Math.hypot(dx,dy);if(len<1)return this;
    const head=opt.head||9,lw=opt.width||2.4,ux=dx/len,uy=dy/len,ang=Math.atan2(dy,dx);
    c.save();c.strokeStyle=color;c.fillStyle=color;c.lineWidth=lw;
    c.beginPath();c.moveTo(x1,y1);c.lineTo(x2-ux*head*.6,y2-uy*head*.6);c.stroke();
    c.beginPath();c.moveTo(x2,y2);
    c.lineTo(x2-head*Math.cos(ang-.42),y2-head*Math.sin(ang-.42));
    c.lineTo(x2-head*Math.cos(ang+.42),y2-head*Math.sin(ang+.42));
    c.closePath();c.fill();
    if(label){c.font=`600 12px ${this.fontFamily()}`;c.fillStyle=opt.labelColor||color;
      c.textAlign='center';c.textBaseline='middle';
      const off=opt.labelOffset||13;c.fillText(label,(x1+x2)/2-uy*off,(y1+y2)/2+ux*off)}
    c.restore();return this;
  }
  // 坐标轴（图像用）
  axes(opt={}){
    const c=this.ctx,{xmin,xmax,ymin,ymax,pad}=this.world;
    const color=opt.color||'#b8c8d6', grid=opt.grid||'#e6edf2';
    const [ox,oy]=this.P(Math.max(xmin,0),0);
    // 网格
    if(opt.grid!==false){
      const nx=opt.nx||5,ny=opt.ny||4;
      for(let i=0;i<=nx;i++){const x=xmin+(xmax-xmin)*i/nx;const[px]=this.P(x,0);this.linePx(px,pad.t,px,this.h-pad.b,grid,1,[3,5])}
      for(let j=0;j<=ny;j++){const y=ymin+(ymax-ymin)*j/ny;const[,py]=this.P(0,y);this.linePx(pad.l,py,this.w-pad.r,py,grid,1,[3,5])}
    }
    // 轴
    this.linePx(pad.l,this.h-pad.b,this.w-pad.r,this.h-pad.b,color,1.4);
    this.linePx(pad.l,pad.t,pad.l,this.h-pad.b,color,1.4);
    if(opt.labels!==false){
      this.textPx(this.w-pad.r+4,this.h-pad.b+12,opt.xlabel||'t (s)','#6c7e91',11,'left');
      this.textPx(pad.l-6,pad.t-6,opt.ylabel||'','#6c7e91',11,'left');
      this.textPx(pad.l-6,this.h-pad.b+12,'0','#7c8fa1',10,'right');
    }
    return this;
  }
  // 圆（世界坐标，半径按世界单位）
  circle(x,y,r,color,width,dash,fill){
    const c=this.ctx,[a,b]=this.P(x,y),[d]=this.P(x+r,y);
    const pr=Math.abs(d-a);c.save();c.beginPath();c.arc(a,b,pr,0,Math.PI*2);
    if(fill){c.fillStyle=fill;c.fill()}
    if(color){c.strokeStyle=color;c.lineWidth=width||1.5;if(dash)c.setLineDash([4,4]);c.stroke()}
    c.restore();return this;
  }
  arc(x,y,r,a1,a2,color,width,dash){
    const c=this.ctx,[a,b]=this.P(x,y),[d]=this.P(x+r,y);const pr=Math.abs(d-a);
    c.save();c.beginPath();c.arc(a,b,pr,a1,a2);c.strokeStyle=color;c.lineWidth=width||1.5;
    if(dash)c.setLineDash([4,4]);c.stroke();c.restore();return this;
  }
  // 矩形网格背景（画布用）
  bgGrid(step=1,color='#eef2f6'){
    const {xmin,xmax,ymin,ymax}=this.world;
    for(let x=Math.ceil(xmin/step)*step;x<=xmax;x+=step)this.line(x,ymin,x,ymax,color,1);
    for(let y=Math.ceil(ymin/step)*step;y<=ymax;y+=step)this.line(xmin,y,xmax,y,color,1);
    return this;
  }
  // 矢量分解虚线（从矢量端点向两轴作垂线）
  decompose(x0,y0,vx,vy,color='#7c8fa1'){
    this.line(x0+vx,y0,x0+vx,y0+vy,color,1.2,[4,4]);
    this.line(x0,y0+vy,x0+vx,y0+vy,color,1.2,[4,4]);
    return this;
  }
  // 多边形填充
  poly(points,fill,stroke,lw){
    const c=this.ctx;c.save();c.beginPath();
    points.forEach((pt,i)=>{const[x,y]=this.P(pt[0],pt[1]);i?c.lineTo(x,y):c.moveTo(x,y)});
    c.closePath();if(fill){c.fillStyle=fill;c.fill()}
    if(stroke){c.strokeStyle=stroke;c.lineWidth=lw||1.5;c.stroke()}c.restore();return this;
  }
  // 地面斜线阴影
  ground(y,x1,x2,color='#7d9b5c'){
    this.line(x1,y,x2,y,color,2.5);
    const step=Math.abs(x2-x1)/24;
    for(let x=x1;x<x2;x+=step)this.line(x,y,x+step*.5,y-step*.8,'#d6e1e9',1);
    return this;
  }
  // 地球图标（世界坐标，半径按世界单位，径向渐变 + 陆块）—— 参考站风格
  earth(x,y,r,opt={}){
    const c=this.ctx,[px,py]=this.P(x,y),[ex]=this.P(x+r,y);
    const pr=Math.max(4,Math.abs(ex-px));
    c.save();
    const grad=c.createRadialGradient(px-pr*.35,py-pr*.35,pr*.1,px,py,pr);
    grad.addColorStop(0,'#8fd0e8');grad.addColorStop(.5,'#3a7fc4');grad.addColorStop(1,'#1c4a78');
    c.beginPath();c.arc(px,py,pr,0,Math.PI*2);c.fillStyle=grad;c.fill();
    c.save();c.beginPath();c.arc(px,py,pr,0,Math.PI*2);c.clip();
    c.fillStyle='rgba(125,155,92,.9)';
    c.beginPath();c.ellipse(px-pr*.25,py-pr*.3,pr*.42,pr*.3,-.5,0,Math.PI*2);c.fill();
    c.beginPath();c.ellipse(px+pr*.35,py+pr*.15,pr*.35,pr*.45,.4,0,Math.PI*2);c.fill();
    c.beginPath();c.ellipse(px-pr*.3,py+pr*.5,pr*.3,pr*.2,.2,0,Math.PI*2);c.fill();
    c.restore();
    c.strokeStyle='rgba(255,255,255,.55)';c.lineWidth=1.5;
    c.beginPath();c.arc(px,py,pr,0,Math.PI*2);c.stroke();
    if(opt.label){c.fillStyle='#6c7e91';c.font=`11px ${this.fontFamily()}`;c.textAlign='center';c.fillText(opt.label,px,py+pr+16)}
    c.restore();return this;
  }
  // 卫星图标（世界坐标，带太阳能板与箭体）
  satellite(x,y,r,color='#248f72',angle=0,opt={}){
    const c=this.ctx,[px,py]=this.P(x,y);const s=Math.max(5,r);
    c.save();c.translate(px,py);c.rotate(angle||0);
    c.fillStyle='#3a7fc4';
    c.fillRect(-s*2.2,-s*.45,s*1.5,s*.9);c.fillRect(s*.7,-s*.45,s*1.5,s*.9);
    c.strokeStyle='rgba(255,255,255,.4)';c.lineWidth=.8;
    c.beginPath();
    c.moveTo(-s*1.7,-s*.45);c.lineTo(-s*1.7,s*.45);c.moveTo(-s*1.2,-s*.45);c.lineTo(-s*1.2,s*.45);
    c.moveTo(s*1.2,-s*.45);c.lineTo(s*1.2,s*.45);c.moveTo(s*1.7,-s*.45);c.lineTo(s*1.7,s*.45);c.stroke();
    c.fillStyle=color;c.beginPath();c.arc(0,0,s*.85,0,Math.PI*2);c.fill();
    c.strokeStyle='#fff';c.lineWidth=1.2;c.stroke();
    c.fillStyle='rgba(255,255,255,.85)';c.beginPath();c.arc(-s*.25,-s*.25,s*.2,0,Math.PI*2);c.fill();
    c.restore();
    if(opt&&opt.label){c.fillStyle=color;c.font=`600 11px ${this.fontFamily()}`;c.textAlign='center';c.fillText(opt.label,px,py-s*2.6)}
    return this;
  }
  // 点火喷焰
  flame(x,y,dirX,dirY,color='#df7f3c'){
    const c=this.ctx,[px,py]=this.P(x,y);const L=15;
    const n=Math.hypot(dirX,dirY)||1,ux=dirX/n,uy=dirY/n;
    c.save();c.translate(px,py);c.rotate(Math.atan2(-uy,ux));
    const grad=c.createLinearGradient(0,0,L,0);
    grad.addColorStop(0,'#ffe08a');grad.addColorStop(.5,color);grad.addColorStop(1,'rgba(207,84,84,0)');
    c.fillStyle=grad;c.beginPath();c.moveTo(0,-5);c.lineTo(L,0);c.lineTo(0,5);c.closePath();c.fill();
    c.restore();return this;
  }
}

window.CanvasKit = CanvasKit;

/* ---------- 图表工具：生成函数曲线 ---------- */
window.Chart = {
  sample(fn,xmin,xmax,n=120){const pts=[];for(let i=0;i<=n;i++){const x=xmin+(xmax-xmin)*i/n;pts.push([x,fn(x)])}return pts},
  // 在画布上画一条采样曲线
  plot(g,fn,xmin,xmax,color,width,dash,n){g.curve(this.sample(fn,xmin,xmax,n),color,width,dash)},
};
})();
