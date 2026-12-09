<!--
  Help text for the Probabilistic precip tab (public page). Normal Markdown. Shown under the map.
-->
### What these layers are

These are the NWS Weather Prediction Center's probabilistic precipitation maps for the lower 48, republished at addresses that never change. Each address always holds the **latest forecast cycle**, and a new cycle comes out every hour.

- **Hazard:** rain, snow, or ice (freezing rain).
- **Expected amount:** the official NWS forecast amount of liquid, snow or ice for the period.
- **Chance of X in or more:** the probability that the total reaches at least that amount (for example "Chance of 4 in or more" for snow). The map shows the probability in percent.
- **Period:** a 24-hour or 48-hour accumulation window that ends at 12Z (7 AM Eastern in winter). "Day 1" is the first such window after the forecast cycle and "day 2" is the next one. The period menu shows the actual end time for the current cycle.
- **Empty layers:** when nothing is forecast for a layer, the address still works and holds an empty map (Max shows nothing) instead of an error.
- **Colors** come from WPC's own files. The preview above draws the same shapes and colors that Max loads.

Add an address in Max as a KML layer like the others. The files are large (some are several megabytes), so load only the layers you need on air.
