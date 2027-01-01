import fs from 'node:fs';
let a=fs.readFileSync(new URL('../src/app.js',import.meta.url),'utf8');let b=a.slice(a.indexOf('const formulaPattern='),a.indexOf('\nconst fmt=')).replace('const formulaPattern=','globalThis.fp=');
eval(b);
let terms=['(La,Pr)₃Ni₂O₇','SrLaAlO₄','La–Sc–H','187–272 GPa','233–243 K','Bc2≈Φ₀/(2πξ²)','f_L=J×(Φ₀ b̂)','Φ₀=h/(2e)≈2.067833848×10⁻¹⁵ Wb','KJ=2e/h≈483.5978484 GHz/mV','2Δ(0)/(kBTc)≈3.53','q=2e','m*=2mₑ','B=0','R=0','T=0','T<Tc','α≈1/2','e⁻¹','−EC','|E|<Δ','Hc1 < H < Hc2','E_k=√(ξ_k²+Δ²)','J_s=(n_s q/m*)(ℏ∇θ−qA)'];
let failures=[];for(let t of terms){let m=[...t.matchAll(fp)].map(x=>x[0]);if(m.length!==1||m[0]!==t)failures.push({t,m})} console.log(terms.length,'whole LTR spans;',failures.length,'failed');if(failures.length)process.exit(1)
