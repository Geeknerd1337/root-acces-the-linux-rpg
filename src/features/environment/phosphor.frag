uniform sampler2D atlas;
uniform float power;
uniform float lightOn;
uniform float dusk;
varying vec2 screenUv;
void main(){
 vec2 p=screenUv*2.-1.;
 vec2 a=abs(p);
 vec2 edge=max(a-vec2(.89,.86),0.);
 if(length(edge*vec2(1.25,1.))>.14)discard;
 vec2 uv=.5+.5*p*(1.+.048*dot(p,p));
 vec3 logo=texture2D(atlas,uv).rgb;
 float scan=.91+.09*cos(uv.y*1131.);
 float halo=exp(-dot(p,p)*1.85);
 vec3 glass=vec3(.004,.009,.011)+vec3(.047,.017,.002)*halo*power;
 glass+=lightOn*vec3(.085,.046,.011)*exp(-6.*length(p-vec2(-.84,.89)));
 glass+=vec3(.015,.033,.056)*smoothstep(.4,1.,p.y)*smoothstep(.0,1.,p.x);
 vec3 tint=mix(vec3(1.),vec3(1.,.6,2.6),dusk);
 gl_FragColor=vec4((glass+logo*tint*power*scan)*(1.-.23*dot(p,p)),1.);
 #include <colorspace_fragment>
}
