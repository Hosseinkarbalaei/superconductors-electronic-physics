#include <cmath>
#include <iostream>
#include <cassert>
#include <complex>
#include <algorithm>
int main(){
 const long double e=1.602176634e-19L,h=6.62607015e-34L,k=1.380649e-23L,phi=h/(2*e),pi=acosl(-1);
 int checks=0;
 auto close=[&](long double a,long double b){assert(fabsl(a-b)<1e-10L*std::max({fabsl(a),fabsl(b),1e-40L}));checks++;};
 close(phi,2.0678338484619295e-15L);close(2*e/h,1/phi);
 for(int i=1;i<=200;i++){long double B=i*.02L,n=B/phi,a=sqrtl(2*phi/(sqrtl(3)*B));close(n*sqrtl(3)*a*a/2,1);}
 for(int i=1;i<=180;i++){long double p=i*pi/180,ic=5;assert(fabsl(ic*sinl(p)-ic*cosl(pi/2-p))<1e-15L);checks++;assert(fabsl(fabsl(cosl(p))-fabsl(cosl(p+pi)))<1e-15L);checks++;}
 for(int i=1;i<=100;i++){long double tc=9.2L,t=tc*i/100,d=t>=tc?0:1.764L*k*tc*tanhl(1.74L*sqrtl(tc/t-1));assert(d>=0&&d<=1.764L*k*tc);checks++;}
 for(int i=1;i<=80;i++){long double t=i,cp=t/(300-t);close(cp/(1+cp),t/300);}
 std::cout<<checks<<" independent C++17 consistency checks passed\n";
}
