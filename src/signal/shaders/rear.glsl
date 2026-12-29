// The real spoiler's trailing edge sweeps forward across the span.
// Keep the highlight on the rolled lip and let the underside fall into shade.
vec3 rearFinish(vec3 paint, vec3 p, vec3 normalAtPanel, vec3 ray) {
  if (p.z> -1.65 || p.y<.5) return paint;
  float span=abs(p.x);
  float cap=smoothstep(1.025,1.084,p.y);
  float top=max(0.,normalAtPanel.y);
  float sweep=p.z+2.214-.087*span*span;
  float aft=exp(-abs(sweep)*104.);
  float band=exp(-abs(sweep-.062)*21.);
  float key=smoothstep(-.75,.76,ray.x+.47*p.x);
  float sweepLight=.47+.53*key;
  paint+=cap*top*sweepLight*(vec3(.118,.093,.133)*aft+vec3(.025,.045,.094)*band);
  paint*=1.-.57*cap*max(0.,-normalAtPanel.y);
  // Shadow on the clamshell below the blade, strongest at the uprights.
  float deck=smoothstep(.77,.807,p.y)*(1.-smoothstep(.827,.869,p.y))*smoothstep(1.85,2.,-p.z);
  deck*=1.-smoothstep(.741,.843,span);
  float support=smoothstep(.53,.79,span);
  paint*=1.-deck*(.09+.27*support+.34*(1.-top));
  paint+=deck*vec3(.021,.029,.061)*top*(1.-top)*3.1;
  // The inner returns of the four side slots receive much less skylight.
  float slots=smoothstep(.835,.889,span)*smoothstep(1.837,1.88,-p.z)*(1.-smoothstep(2.039,2.082,-p.z));
  slots*=smoothstep(.509,.545,p.y)*(1.-smoothstep(.724,.749,p.y));
  paint*=1.-slots*.48*(1.-smoothstep(.13,.85,abs(normalAtPanel.x)));
  paint+=slots*vec3(.025,.039,.069)*smoothstep(.04,.36,top)*sweepLight;
  return paint;
}
