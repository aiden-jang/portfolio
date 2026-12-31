# Analytics

The classic React app (`src/App.tsx`) and its Dusk entry (`src/dusk/Dusk.tsx`)
mount Vercel Web Analytics and Speed Insights. The Signal homepage and standalone
Garage do not mount these components. The dashboard therefore covers only part
of the site.

Both components use `publicAnalyticsUrl` to normalize URLs to the public home
page before sending them. It removes scene settings, arbitrary paths, query
values and fragments, and drops invalid URLs and other hosts.
