// Keep the flutes on the cover. Parallax moves the hot spot and
// the reflected filament independently behind that glass.
vec3 reflector(vec2 point,vec3 view){
  vec2 aim=view.xy/max(.68,view.z);
  vec2 source=point-.31*aim*vec2(1.,1.75);
  vec2 rim=point+.16*aim;
  float phase=point.x*49.+point.y*.29;
  float resolved=1.-smoothstep(1.35,3.54,fwidth(phase));
  float ribs=.5+.5*cos(phase)*resolved;
  float hot=exp(-dot(source*vec2(8.72,6.51),source));
  float pocket=max(abs(point.x),abs(point.y));
  float bowl=length(rim*vec2(.76,.98));
  float chrome=exp(-abs(bowl-.695)*13.);
  float ledge=exp(-abs(rim.y+.485-.215*rim.x*rim.x)*17.);
  float bounce=exp(-abs(point.x+.51*aim.x+.11)*9.-abs(rim.y-.41)*7.);
  vec3 c=vec3(.54,.33,.157)*(.52+.46*ribs)*(1.-.54*smoothstep(.35,.96,bowl));
  c+=vec3(.351,.297,.226)*chrome*(.43+.57*ribs);
  c+=vec3(1.91,1.48,.99)*hot*(.70+.48*ribs);
  c+=vec3(.67,.521,.32)*ledge*(.56+.44*ribs);
  c+=vec3(.717,.668,.503)*bounce;
  c*=1.-.78*smoothstep(.711,.965,pocket);
  // A cool grazing line on the upper edge of the lens.
  c+=vec3(.109,.161,.255)*exp(-abs(point.y-.77)*23.)*(.4+.6*ribs);
  return c;
}
