import assert from 'node:assert/strict';
import * as M from '../src/models.mjs';
let checks=0;
function c(a,b,t=1e-10){assert.ok(Math.abs(a-b)<=t*Math.max(Math.abs(a),Math.abs(b),1e-100),`${a} != ${b}`);checks++}
const e=1.602176634e-19,h=6.62607015e-34,k=1.380649e-23,p=h/(2*e);
c(M.PHI0,p);c(M.PHI0,2.067833848e-15,1e-9);
for(let Tc of [2,4.2,9.2,18,39,90,120]){
 c(M.bcsGap(0,Tc),1.764*k*Tc);c(M.bcsGap(Tc,Tc),0);c(M.bcsGap(Tc*2,Tc),0);
 let prev=Infinity;
 for(let i=1;i<=120;i++){let T=Tc*i/100,d=M.bcsGap(T,Tc);assert.ok(d<=prev&&d>=0);checks++;prev=d;c(d,T>=Tc?0:1.764*k*Tc*Math.tanh(1.74*Math.sqrt(Tc/T-1)));c(M.typeICriticalField(T,Tc,80),T>=Tc?0:80*(1-i*i/10000));c(M.criticalCurrent(T,Tc,3,1.5),3*Math.pow(Math.max(0,1-i/100),1.5));}
}
for(let g of [.02,.04,.1,.2])for(let i=-300;i<=300;i++){let x=i/100,y=M.bcsDOS(x,g);c(y,M.bcsDOS(-x,g));assert.ok(y>=0&&Number.isFinite(y));checks++}
for(let lambda=5;lambda<=100;lambda+=5){c(M.londonField(lambda,lambda),1/Math.E);c(M.londonField(0,lambda),1);c(M.londonField(2*lambda,lambda),1/Math.E**2)}
for(let b=.05;b<=4;b+=.05){let l=M.vortexLattice(b);c(l.density*b**-1,1/p);c(Math.sqrt(3)*l.spacing*l.spacing/2,1/l.density);c(M.fluxArea(3,b)*b,3*p)}
for(let x=2;x<=100;x++){let xi=x*1e-9;c(M.glHc2(xi)*2*Math.PI*xi**2,p)}
for(let deg=0;deg<=360;deg++){let z=M.josephson(10,deg*Math.PI/180);c(z,10*Math.sin(deg*Math.PI/180));let a=deg/360;c(M.dcSquid(2,a),M.dcSquid(2,-a));assert.ok(Math.abs(M.dcSquid(2,a)-M.dcSquid(2,a+1))<1e-12);checks++}
for(let v=0;v<=2;v+=.02)c(M.josephsonFrequency(v*1e-6),v*1e-6/p);
for(let m=80;m<=130;m++){c(M.isotopeTc(10,m,100,.5),10/Math.sqrt(m/100));c(M.isotopeTc(10,m,100,0),10)}
for(let t=.1;t<80;t+=.1){let coeff=M.idealCryogenicCOP(t,300);c(coeff*(300-t),t)}
for(let ej=15;ej<=60;ej++)for(let ec of [.15,.25,.35]){let a=M.transmonApprox(ej,ec);c(a.ratio,ej/ec);c((a.f01+ec)**2,8*ej*ec);c(a.anharmonicity,-ec)}
for(let i=0;i<=100;i++){c(M.normalZonePower(i,.02),.02*i*i);c(M.rfLossPower(1e-8,i,2),2e-8*i*i)}
console.log(checks+' superconductivity model assertions passed');
