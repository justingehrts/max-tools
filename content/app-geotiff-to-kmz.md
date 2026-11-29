<!--
  Help text for the GeoTIFF to KMZ tab (public page and configurator).
  Normal Markdown. Screenshots live in content/images/ and are written as ![description](images/file.png).
  Change the app's address in content/apps.json, not here.
-->
## GeoTIFF to KMZ

GeoTIFF to KMZ colorizes gridded data and turns it into a KMZ map layer for Max. A GeoTIFF is a file of numbers on a map grid, such as a National Blend of Models (NBM) forecast of rainfall or temperature. You load one, choose a color ramp and a range, check it on a map, and download a KMZ that Max loads as a colored overlay.

![The start of the app: upload a file, or pull one from NBM, combine files or batch them](images/geotiff-to-kmz-start.png)
*Step 1, Upload Data: upload one file, upload several, fetch from the NBM bucket on AWS, or combine files.*

### What it can do

- **Load data four ways** (Step 1).
    - **Upload Single File:** a `.tif`, `.tiff` or `.geotiff` up to 200 MB.
    - **Upload Multiple Files:** colorize several GeoTIFFs at once with the same settings and download them as one zip of separate KMZs.
    - **Fetch NBM from AWS S3 Bucket:** browse NOAA's public NBM bucket by date or by variable, including earlier model runs, and pull a file straight in without downloading and re-uploading it. A link at the top of the app opens today's NBM files on AWS.
    - **Combine Multiple Files:** add up, subtract, or take the highest or lowest of several files before styling, for example adding 6-hour rainfall forecasts into a 24-hour total. The files must share the same grid; the app does not reshape files that don't match.
- **Check your data.** After a file loads, the app shows its range and average, whether the file says what units it is in, and a histogram of the values.
- **Choose a style** (Step 2).
    - **Smooth Gradient:** colors blend continuously.
    - **Stepped:** the range is split into 2 to 20 equal color steps.
    - **Custom Legend:** you set your own value bands and colors. It can build bands from a preset ramp, and has a ready-made set of NWS snowfall bands.
- **Pick a color ramp** and tick **Reverse Ramp** to flip it. The choices are RdYlBu, Cool-Warm, Spectral, BrBG, Viridis, Plasma, Inferno, Magma, Cividis, Blues, Greens, Purples, YlOrRd, YlGnBu, NWS Snowfall, NWS Spectral, Terrain and Jet.
- **Set the range and units** (Advanced Range & Scaling Settings).
    - **Min and Max Data Value** are the ends of the color ramp.
    - **Unit conversions** with one click: Kelvin to Fahrenheit or Celsius, Celsius to Fahrenheit, millimeters or meters to inches, meters per second to mph or knots, and hPa or Pa to inches of mercury. Or type your own **Scale Factor** and **Data Offset** (the new value is the data times the scale plus the offset).
    - **Smoothing** blends the grid with a smooth curve so cells don't show as blocks when zoomed in. Don't use it on categories such as precipitation type or weather codes, because it blends the category numbers into meaningless in-between values.
    - **Make zero values transparent** is on by default so empty areas, such as no rain, are see-through. Turn it off when zero is a real value, such as a temperature.
- **Crop to a region** (Spatial Clip). Enter west, east, south and north limits in degrees to color only one area, which makes a smaller, faster KMZ.
- **Save and reuse settings** (Configuration Hub). Export your settings as a JSON file and load them next time. It can also read a Max color table (`.wctrp`) or a CSV color table as the legend; a texture pattern in a `.wctrp` isn't supported, but its solid colors are imported.
- **Preview before you export** (Step 3). **Render Preview & KMZ** draws the overlay on a map, with an opacity slider, a choice of basemaps, and highway, state, city and county reference layers. Click the map to read the data value at that point.
- **Download the KMZ.** It is a picture of your colored data placed at the right spot on the map, which Max loads as an image layer.

### How to use it

1. Open the app (button at the top of this tab).
2. **Step 1:** load a file. Upload one, or fetch an NBM file, or combine several.
3. **Step 2:** check the **Raw range** and the units note. If the data isn't in the units you want, open **Advanced Range & Scaling Settings** and apply a **Unit Conversion Preset**. Then set **Min** and **Max Data Value** to cover the values you care about (the histogram shows where your data sits), choose a style and a color ramp.
4. **Step 3:** click **Render Preview & KMZ**. Look at the map, adjust the settings and render again. If you change something after rendering, the app warns you to render again.
5. Click **Download KMZ** and bring it into Max.

![The finished layout: file details and histogram, style and ramp, advanced settings, and the rendered map preview](images/geotiff-to-kmz-colorize.png)
*Made-up 24-hour rainfall over the Ohio Valley, in millimeters: the "mm to inches" preset applied, Stepped with 7 steps, the YlGnBu ramp, and a range of 0 to 3 inches. The preview map on the right is what the KMZ will show.*

### Good to know

- **Set the range for your units.** The Min and Max Data Value decide how the colors spread across the data. After a unit conversion, check them: a maximum that is far above your data leaves everything in one or two colors.
- **The app warns you** when a file's data is a single constant value (usually a Scale Factor or Offset problem) and when Min is not below Max.
- **File units.** If the file has a units tag, the app shows it so you can check it matches your Scale Factor and Offset. If not, it says so, and you set them from what you know about the source.
- **Same grid to combine.** Combine only works on files with the same size, projection and position.
- The app runs on Streamlit Community Cloud, which puts idle apps to sleep. If you see a "wake up" message, click it and allow about 30 seconds, and open the app before you need it on air.
