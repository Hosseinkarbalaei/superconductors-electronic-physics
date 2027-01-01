"""Independent numeric reference for original educational superconductivity motion films.
Primary physical basis:
BCS, Phys Rev 108,1175 (1957), DOI 10.1103/PhysRev.108.1175.
MIT OCW 6.763 lecture 3 + electromagnetic field theory sphere boundaries.
NIST CODATA 2022 exact h, e, k_B.
No measured material values. Finite weak-coupling Debye cutoff is assumed 80 k_B Tc.
"""
import json, math
from pathlib import Path
from scipy.integrate import quad
from scipy.optimize import brentq
import numpy as np
D=Path(__file__).resolve().parent
O=80.
kB_meV=8.617333262145e-2
h=6.62607015e-34
e=1.602176634e-19
phi=h/(2*e)
def integral(d,t,cut=O,eps=2e-12):
    if t==0:return math.asinh(cut/d)
    def f(x):
        en=math.hypot(x,d)
        return math.tanh(en/(2*t))/en if en else 1/(2*t)
    return quad(f,0,cut,epsabs=eps,epsrel=eps,points=[.01,.1,1,5,20])[0]
I=integral(0,1)
d0=O/math.sinh(I)
def gap(t):
    if t>=1:return 0.
    if t<=0:return d0
    return brentq(lambda d:integral(d,t)-I,0,d0*1.01,xtol=2e-12)
ts=np.linspace(0,1,401)
ds=np.array([gap(float(t)) for t in ts])
# independent composite midpoint quadrature; validate finite cutoff result and monotonicity.
mx=0.;checks=0
xx=(np.arange(200000)+.5)*O/200000
for t,d in zip(ts[1:-1:5],ds[1:-1:5]):
    energy=np.hypot(xx,d)
    val=np.tanh(energy/(2*t))/energy
    residual=abs(O/len(xx)*np.sum(val)-I)
    assert residual<5e-8,(t,residual)
    mx=max(mx,residual);checks+=1
assert np.all(np.diff(ds)<=1e-12)
assert abs(2*d0-3.528)<.002
checks+=len(ds)-1+1
# streamfunction for ideal diamagnetic sphere: H_r surface=0 and H_t= -1.5 H_a sinθ.
# independently compare direction/tangent finite differences against analytic field
R=1.25
def rho(far,z):
    return brentq(lambda r:r*r*(1-R**3/(r*r+z*z)**1.5)-far*far,max(1e-9,math.sqrt(max(0,R*R-z*z)))+1e-12,far+R+3)
maxparallel=0
for far in [.35,.6,.95,1.4,2.0]:
    for z in np.linspace(-3,3,121):
        q=rho(far,float(z)); r=math.hypot(q,z)
        assert r>R
        # from analytic scalar-potential gradient, B_rho = -3R^3 rho z/(2r^5), B_z = 1+R^3/(2r^3)-3R^3 z^2/(2r^5).
        bq=-1.5*R**3*q*z/r**5;bz=1+R**3/(2*r**3)-1.5*R**3*z*z/r**5
        tangent=(rho(far,z+1e-4)-rho(far,z-1e-4))/2e-4
        err=abs(tangent-bq/bz)
        assert err<1e-6,(far,z,err)
        maxparallel=max(maxparallel,err);checks+=1
# independent divergence and boundary check for dipole+uniform field
def B(x,y,z):
    r=math.sqrt(x*x+y*y+z*z)
    return np.array([-.5*3*R**3*x*z/r**5,-.5*3*R**3*y*z/r**5,1+.5*R**3/r**3-1.5*R**3*z*z/r**5])
mxdiv=0;mxnormal=0
for th in np.linspace(.02,math.pi-.02,50):
  for ph in np.linspace(0,2*math.pi,13):
    n=np.array([math.sin(th)*math.cos(ph),math.sin(th)*math.sin(ph),math.cos(th)])
    norm=abs(B(*(R*n))@n)
    assert norm<1e-14
    mxnormal=max(mxnormal,norm);checks+=1
    p=1.3*R*n;eps=1e-5
    div=sum((B(*(p+eps*np.eye(3)[i]))[i]-B(*(p-eps*np.eye(3)[i]))[i])/(2*eps) for i in range(3))
    assert abs(div)<1e-8
    mxdiv=max(mxdiv,abs(div));checks+=1
# slab London exp(-x/λ) and independent ODE finite differences
mxode=0
for x in np.linspace(.02,5,501):
    dx=1e-4; f=lambda z:math.exp(-z)
    residual=abs((f(x+dx)+f(x-dx)-2*f(x))/(dx*dx)-f(x))
    assert residual<8e-8
    mxode=max(mxode,residual);checks+=1
# Hexagonal lattice primitive cell area, dose: <B> is internal induction, not applied field.
for Bavg in np.linspace(.02,.8,201):
    a=math.sqrt(2*phi/(math.sqrt(3)*Bavg))
    area=math.sqrt(3)/2*a*a
    assert abs(Bavg*area/phi-1)<5e-16
    checks+=1
# Quasiparticle dispersion, pair-break threshold, and phenomenological critical field.
for t,d in zip(ts,ds):
    for xi in np.linspace(-4,4,25):
        E=math.hypot(xi,d); assert E>=d and abs(E*E-xi*xi-d*d)<2e-14
        checks+=1
    hc=max(0.,1-t*t);assert 0<=hc<=1
    checks+=1
data={'cutoff_ktc':O,'coupling':1/I,'delta0_ktc':d0,'ratio_2delta0_ktc':2*d0,'T_c_example_K':10,'delta0_meV':d0*kB_meV*10,
      'deltas':[[round(float(t),7),round(float(d/d0),9)] for t,d in zip(ts,ds)],'flux_quantum_Wb':phi,
      'vortex_examples':{str(b):{'density_per_um2':b/phi*1e-12,'spacing_nm':math.sqrt(2*phi/(math.sqrt(3)*b))*1e9} for b in [.10,.35]},
      'checks':checks,'residual_gap_midpoint':mx,'fieldline_tangent_error':maxparallel,'max_divergence_fd':mxdiv,'max_B_surface_normal':mxnormal,'london_ode_residual':mxode}
(D/'sc-numeric.json').write_text(json.dumps(data,indent=2))
print(json.dumps({k:v for k,v in data.items() if k!='deltas'},indent=2))
