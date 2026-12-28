{
  vec3 n = inverseTransformDirection(normal, viewMatrix);
  vec3 eye = normalize(cameraPosition - panelPosition);
  vec3 ray = reflect(-eye, n);
  float rim = 1. - clamp(dot(n, eye), 0., 1.);

  #if defined(WATERFRONT_GLASS)
    vec3 reflected = waterfrontReflection(panorama, ray, panelPosition, .22);
    outgoingLight = outgoingLight / (1. + outgoingLight * 2.65) * .32
                  + vec3(.002, .005, .011) + reflected * (.27 + .58 * rim * rim);
  #elif defined(WATERFRONT_CHROME)
    outgoingLight = outgoingLight / (1. + outgoingLight * .45) * .44
                  + waterfrontReflection(panorama, ray, panelPosition, .44) * .77;
  #elif defined(WATERFRONT_SILVER)
    // Compress the bright trunk highlight before adding the long sky reflection.
    vec3 silver = outgoingLight / (1. + .83 * outgoingLight);
    silver *= mix(vec3(1.), vec3(.79, .77, .76), smoothstep(.18, .51, max(silver.r, silver.b)));
    float height = smoothstep(.06, .56, panelPosition.y);
    silver *= mix(vec3(.40, .47, .57), vec3(.95, .94, .93), height);
    silver *= .77 + .23 * smoothstep(-.34, .4, n.y);

    float rise = ray.y + .51 * (panelPosition.y - .67);
    float sky = exp(-pow(abs(rise - .277) * 3., 2.));
    float rail = exp(-pow(abs(rise - .212) * 28., 2.));
    vec3 bounce = vec3(.23, .46, .88) * (.18 * sky + .37 * rail);
    vec3 warm = vec3(.071, .03, .018) * exp(-abs((rise - .055) * 9.));
    vec3 scenery = waterfrontReflection(panorama, ray, panelPosition, 1.05);
    silver += (warm + .43 * scenery + .28 * bounce) * (.46 + 1.32 * rim * rim) * height;
    silver += vec3(.16, .135, .105) * pow(rim, 6.) * smoothstep(.45, .97, panelPosition.y);
    outgoingLight = silver;
  #endif
}
