"""Independent high-precision reference audit of the browser numerical kernel.
No experimental data or material certification; numbers are synthetic.
"""
import math, cmath, json, subprocess
from pathlib import Path
root=Path(__file__).resolve().parents[1]
node=r"""
import * as m from './src/models.mjs';
let out=[];
for(let t of [0,.001,.02,.1,.3,.75,.99,1,1.2]) for(let tc of [2,4.2,9.2,40,90]){
out.push(['gap',[t*tc,tc],m.bcsGap(t*tc,tc)]);
out.push(['field',[t*tc,tc,.08],m.typeICriticalField(t*tc,tc,.08)]);
out.push(['jc',[t*tc,tc,10,1.5],m.criticalCurrent(t*tc,tc,10,1.5)]);
}
for(let x=-3;x<=3;x+=.025) for(let g of [.02,.04,.1,.2])out.push(['dos',[x,g],m.bcsDOS(x,g)]);
for(let lambda of [5,10,25,40,90,120])for(let z=0;z<=300;z+=5)out.push(['london',[z,lambda,5],m.londonField(z,lambda,5)]);
for(let b=.05;b<4.01;b+=.05){let x=m.vortexLattice(b);out.push(['density',[b],x.density],['spacing',[b],x.spacing],['area',[3,b],m.fluxArea(3,b)])}
for(let xi=2;xi<=100;xi++)out.push(['gl',[xi*1e-9],m.glHc2(xi*1e-9)]);
for(let x=-2;x<=2;x+=.025)out.push(['squid',[4,x],m.dcSquid(4,x)],['jdc',[4,x*Math.PI],m.josephson(4,x*Math.PI)]);
for(let v=0;v<=2;v+=.01)out.push(['jac',[v*1e-6],m.josephsonFrequency(v*1e-6)]);
for(let m0=80;m0<=130;m0++)for(let a of [0,.25,.5,.7])out.push(['iso',[10,m0,100,a],m.isotopeTc(10,m0,100,a)]);
for(let t=.1;t<=80;t+=.2)out.push(['cop',[t,300],m.idealCryogenicCOP(t,300)]);
for(let ej=15;ej<=60;ej++)for(let ec of [.15,.25,.35])out.push(['transmon',[ej,ec],m.transmonApprox(ej,ec).f01]);
console.log(JSON.stringify(out));
"""
actual=json.loads(subprocess.check_output(['node','--input-type=module','-e',node],cwd=root,text=True))
h=6.62607015e-34;e=1.602176634e-19;k=1.380649e-23;phi=h/(2*e)
ref={
'gap':lambda T,Tc:1.764*k*Tc*(1 if T==0 else 0 if T>=Tc else math.tanh(1.74*math.sqrt(Tc/T-1))),
'field':lambda T,Tc,B:B*(1-(T/Tc)**2) if T<Tc else 0,
'jc':lambda T,Tc,J,p:J*max(0,1-T/Tc)**p,
'dos':lambda x,g: abs(((complex(x,g))/cmath.sqrt(complex(x,g)**2-1)).real),
'london':lambda z,l,b:b*math.exp(-z/l),
'density':lambda b:b/phi,'spacing':lambda b:math.sqrt((2/math.sqrt(3))/(b/phi)),
'area':lambda n,b:n*phi/b,'gl':lambda xi:phi/(2*math.pi*xi**2),
'squid':lambda ic,p:ic*math.sqrt(max(0,2+2*math.cos(2*math.pi*p))),
'jdc':lambda ic,p:ic*math.sin(p),'jac':lambda v:abs(v/phi),
'iso':lambda t,m,m0,a:t*math.exp(a*math.log(m0/m)),
'cop':lambda t,hot:1/(hot/t-1),
'transmon':lambda ej,ec:2*math.sqrt(2*ej*ec)-ec}
fails=[];max_rel=0
for name,args,a in actual:
    b=ref[name](*args)
    if name=='squid' and abs(b)<1e-7 and abs(a)<1e-7: continue
    if not math.isclose(a,b,rel_tol=2e-9,abs_tol=1e-15 if name not in {'gap','spacing','area'} else 1e-40):fails.append((name,args,a,b))
    if b!=0:max_rel=max(max_rel,abs(a-b)/abs(b))
assert not fails, fails[:10]
print(f"{len(actual)} independent Python comparisons passed; max relative deviation {max_rel:.3g}")
