// Exact SI constants; illustrative models indicate scope in name and documentation.
export const E=1.602176634e-19, H=6.62607015e-34, KB=1.380649e-23, PHI0=H/(2*E), MU0=1.25663706212e-6;
export const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
export function bcsGap(T,Tc){if(!(Tc>0)||T<0)return NaN;let d0=1.764*KB*Tc;return T===0?d0:T>=Tc?0:d0*Math.tanh(1.74*Math.sqrt(Tc/T-1))}
export function bcsDOS(x,g=.03){if(g<=0)return Math.abs(x)<1?0:Math.abs(x)===1?Infinity:Math.abs(x)/Math.sqrt(x*x-1);x=Math.abs(x);let a=x*x-g*g-1,b=2*x*g,r=Math.hypot(a,b),u=Math.sqrt(Math.max(0,(r+a)/2)),v=Math.sqrt(Math.max(0,(r-a)/2));return (x*u+g*v)/r}
export function londonField(z,lambda,B0=1){return lambda>0&&z>=0?B0*Math.exp(-z/lambda):NaN}
export function typeICriticalField(T,Tc,Bc0){return Tc>0&&T>=0?Bc0*Math.max(0,1-(T/Tc)**2):NaN}
export function glHc2(xi){return xi>0?PHI0/(2*Math.PI*xi*xi):NaN}
export function vortexLattice(B){return B>0?{density:B/PHI0,spacing:Math.sqrt(2*PHI0/(Math.sqrt(3)*B))}:{density:0,spacing:Infinity}}
export function josephson(Ic,phi){return Ic*Math.sin(phi)}
export function josephsonFrequency(V){return 2*E/H*Math.abs(V)}
export function dcSquid(Ic,fluxPhi0){return 2*Ic*Math.abs(Math.cos(Math.PI*fluxPhi0))}
export function isotopeTc(TcRef,m,mRef,alpha=.5){return m>0&&mRef>0?TcRef*(mRef/m)**alpha:NaN}
export function criticalCurrent(T,Tc,J0,p=1.5){return Tc>0&&T>=0&&J0>=0&&p>0?J0*Math.max(0,1-T/Tc)**p:NaN}
export function idealCryogenicCOP(Tcold,Thot){return Tcold>0&&Thot>Tcold?Tcold/(Thot-Tcold):NaN}
export function syntheticTransition(T,Tc,width=.04){if(Tc<=0||width<=0)return NaN;return clamp((T/Tc-1+width/2)/width,0,1)}
export function ohmicResistance(rho,L,A){return A>0&&L>=0&&rho>=0?rho*L/A:NaN}
export function fluxArea(n,B){return B>0?n*PHI0/B:Infinity}
export function acGapFrequency(T,Tc){return 2*bcsGap(T,Tc)/H}
export function rfLossPower(Rs,Hrms,A){return Rs*Hrms*Hrms*A}
export function thinLoopEnergy(L,I){return .5*L*I*I}
export function transmonApprox(EjOverH,EcOverH){if(!(EjOverH>0&&EcOverH>0))return{f01:NaN,anharmonicity:NaN,ratio:NaN};return{f01:Math.sqrt(8*EjOverH*EcOverH)-EcOverH,anharmonicity:-EcOverH,ratio:EjOverH/EcOverH}}
export function thermalNoiseRatio(T,f){return T>0?1/Math.expm1(H*f/(KB*T)):0}
export function normalZonePower(I,R){return I*I*R}
export function simpleHysteresis(x,width=.2,branch=1){return Math.tanh((x-branch*width)*3)}
