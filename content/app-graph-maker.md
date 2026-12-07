<!--
  Help text for the Graph Maker tab (public page and configurator).
  Normal Markdown. Screenshots live in content/images/ and are written as ![description](images/file.png).
  Change the app's address in content/apps.json, not here.
-->
## Graph Maker

Graph Maker builds chart graphics for on-air weather segments and exports them as transparent PNGs you drop into Max. You can type or paste your own numbers, or pull a station's full daily history from ACIS, the official NWS source (the data behind xmACIS), and let the app work out records, normals and rankings for you.

### Start: pick a chart type

The app opens on a gallery of four chart types. Click **Use** under the one you want. You choose the data next: your own table, or a ready-made station recipe.

![The opening screen: four chart types (Bars, Lines, Range bars and Daily climate band), each with a small picture and the station recipes it offers](images/graph-maker-gallery.png)
*The opening screen. Below the cards, **Back to the current graphic** returns to what you were working on, and **Open a saved project** loads a project file.*

| Chart type | What it makes | Station recipes |
|---|---|---|
| **Bars** | Vertical or horizontal bars, one or two series, highlighted bars | Rank a period by year |
| **Lines** | One or two lines, or a season-to-date total against normal | Season-to-date total vs normal |
| **Range bars** | Floating start-to-end bars, with a track, a normal tick and year dots | Freeze seasons; Monthly totals vs normal |
| **Daily climate band** | Each day's high and low over the normal and record bands | Daily highs and lows |

### The editor

After you pick a chart type, the editor has three areas.

![The editor: chart type and data on the left, the chart preview and its data table in the middle, and the settings tabs on the right](images/graph-maker-editor.png)
*Bars with the sample table. Left: chart type and data. Middle: size buttons, the preview, and the data table. Right: settings tabs (Chart, Colors, Labels, Axes, Grid).*

- **Left:** the **Chart type** list (switch any time) and the **Data** panel. Its **Data** menu chooses **Your table** or a **Station** recipe for that chart type. Under it you can import a CSV or Excel file, paste cells from Excel, Google Sheets, xmACIS or NOWData, or import from an IEM autoplot.
- **Middle:** the **Partial screen** and **Full screen** size buttons, the live preview of your graphic, and the data table underneath. For a station recipe, a line above the preview summarizes the result (for example "2026: 3rd wettest of 148 years") and the source line says exactly what data was used.
- **Right:** the settings tabs.
- **Top:** **All chart types** goes back to the gallery, **Save project** saves your data and settings as a JSON file, and **Download PNG** saves the graphic.

### How to use it

1. Open the app (button at the top of this tab).
2. On the opening screen, click **Use bars**, **Use lines**, **Use range bars** or **Use daily climate band**. (To continue an earlier graphic, open the saved project file from the same screen.)
3. Get your data in. Either fill the table, paste cells, or import a file; or, in the **Data** menu, choose a **Station** recipe, pick a **State** and **Station**, set that recipe's options, and click **Build from station data**. "Area" stations are a city's long-term threaded record.
4. Pick a size with **Partial screen** or **Full screen**, or set your own on the **Chart** tab, and adjust the look on the settings tabs. The preview updates as you go.
5. Click **Download PNG** and place the transparent PNG in Max.
6. To keep working later, click **Save project** and open the file from the opening screen next time.

### Station recipes

Each recipe asks for a few choices in the Data panel, then **Build from station data** fills the table and draws the chart. All use ACIS data and, where a normal is involved, NCEI's official 1991-2020 normals by default (or the station's full-record averages if you choose).

![The Bars chart with the "rank a period by year" recipe: station options on the left, the finished chart and its table, and the settings on the right](images/graph-maker-station-data.png)
*Bars, "rank a period by year" for Columbus Area: choose a state, station, variable and period, then **Build from station data**.*

**Bars: rank a period by year.** Every year on record for the period you choose (a variable such as total precipitation, and a period such as year to date), with one year highlighted and ranked ("3rd wettest of 148 years"), an average line, and a call-out. Years missing more than a number of days that you set are left out. Choices on the **Chart** tab: which year to highlight, order (sorted or by year), rank from highest or lowest, the ranking word ("wettest"), style (bars, dots or line), direction, and how many top years to show.

![Bars ranking every year's year-to-date precipitation at the Columbus Area station, with the latest year highlighted and an average line](images/graph-maker-year-ranking.png)
*Every year's year-to-date precipitation, the latest year in light blue and the average as a navy line.*

**Lines: season-to-date total vs normal.** This season's running total of rain or snow against the normal, with the range of all years and the highest and lowest years. Choose rain or snow, when the season starts (snow seasons usually start Jul 1, water years Oct 1, or a meteorological season) and whether to show the normal for the rest of the season. Chart-tab choices include the table values (running totals or daily amounts), line thickness, the colors of this year, the normal and the shaded range, and shading above or below normal.

![Running total of precipitation for the year against the range of all years and the normal](images/graph-maker-running-total.png)
*This year (thick light blue) against the range of every year (tan), the highest and lowest years (thin lines) and the normal (dashed).*

**Range bars: freeze seasons.** The growing season for every year: the last spring low and the first fall low at or below a threshold you set (32 degrees by default; use 28 for a hard freeze). Years missing too many lows are left out. Chart-tab choices include which row to highlight, how many of the latest rows to show, labels on the bars (none, ends or length), a track behind the bars, and lines for the average start and end.

![Range bars of the growing season for each year: the last spring and first fall freeze at Columbus, with the current year highlighted and dashed average lines](images/graph-maker-freeze-seasons.png)
*Growing season by year: each bar runs from the last spring freeze to the first fall freeze. The current year is highlighted, and the dashed lines are the average start and end.*

**Range bars: monthly totals vs normal.** For months you choose, each bar runs from the least to the most that month has ever totaled at the station. A tick marks the normal, and dots mark the most recent years (you choose how many, 0 to 5). Choose the variable (for example snowfall or rainfall) and the months. A color key under the preview explains the marks; the key is not part of the PNG. Chart-tab choices include the label position, the tick color and label, and one dot color or a different color for each year.

![Range bars of monthly snowfall: each bar runs from the least to the most ever, with a yellow tick for the normal and dots for recent years](images/graph-maker-monthly-range.png)
*Monthly snowfall at Columbus Area, December to February: the range from least to most, the normal (yellow tick) and the last five years (dots).*

**Daily climate band: daily highs and lows.** Each day's high and low over the record-high band, the normal range and the record-low band, with new records marked. Choose the period (a full year, a month, a date range or a single year) and the normal period. Chart-tab choices include band style (layered or simple), band opacity, the record line colors, whether the actual temperatures are lines or bars, and the marker (dot or star), its color and size.

![Daily climate band for Columbus: daily highs and lows over the record-high, normal and record-low bands, with new records marked](images/graph-maker-climo-band.png)
*This year's daily highs and lows (blue) over the record-high (warm), normal (green) and record-low (cool) bands, with new records marked in yellow.*

### Examples of the basic charts

Charts you build from your own numbers: choose **Your table** and paste or type the data. These use made-up but realistic data, with the settings left mostly at their defaults, shown here on a white background. Your download is a transparent PNG.

![Vertical bar chart of average monthly precipitation, January to December, with the values on each bar](images/graph-maker-vertical-bar.png)
*Bars, vertical: average monthly precipitation, with **Show values on the chart** on and **Decimal places** set to 2.*

![Horizontal bar chart of storm-total rainfall for eight Ohio cities, sorted from most to least](images/graph-maker-horizontal-bar.png)
*Bars, **Horizontal** (Chart tab): storm-total rainfall by city, sorted so the biggest is on top, with values shown.*

![Line chart of a seven-day forecast with a high and a low temperature line and the values on each point](images/graph-maker-line.png)
*Lines with **Second series** on: a seven-day forecast of highs (blue) and lows (gray), with values shown.*

### Settings tabs

The tabs on the right apply to every chart type; some recipes add their own options at the top of the **Chart** tab (described above).

![The five settings tabs: Chart, Colors, Labels, Axes and Grid](images/graph-maker-controls.png)
*The five tabs, shown for Bars with a second series turned on.*

**Chart**
- **Width and Height** in pixels. **Partial screen** and **Full screen** (above the preview) set the canvas to a ready-made Max size in one click (1352 x 649 and 1744 x 649 pixels; hover a button to see its size). The default is 1920 x 1080 (full-screen HD); match whatever your Max graphic needs.
- **Bars:** **Bar direction** is vertical or horizontal (horizontal suits named rows such as rankings, cities or event types). **Gap between bars** sets the space between bars, from 0 (touching) to 0.9 (thin bars).
- **Lines:** **Line thickness**, **Point size** and **Marker style** (the shape at each point: circle, square, triangle or diamond).
- **Second series** adds a second column of values, drawn next to the first bar or as a second line. Use it to compare, such as this year against last.

**Colors**
- Colors come only from the Weather Impact 2.0 palette: WI Navy, Highlight Blue, Breaking Red, Blue, Yellow, Green, Coral and Gray. Click a chip to pick it; the name of the chosen color is shown above the chips. There is no free color picker, so every graphic stays on brand. The second row of chips on the bar colors offers gradients (Navy, Highlight Blue and Red), with the stronger color at the end of the bar.
- Each series has its own color (**Series 1**, **Series 2**).
- **Highlight points** picks which points of Series 1 are drawn in the highlight color, so you can call out one bar or day (for example today, or the record year). Choose Select All, or just the individual points you want, then choose the highlight color just below it.
- Text, axis lines, data labels and call-outs are always WI Navy, because Max's background is white.

**Labels**
- **Show values on the chart** prints each value on its bar or point. For bars, **Label position** (it appears once values are on) puts the number past the end of the bar or inside it. **Data label size** sets the text size; there is one font, set by the app, so there is no font menu.
- **Values are** Numbers or Dates. Dates (for example a last-frost date per year) show as "Oct 18"; this is picked automatically when you paste or import dates.
- **Decimal places:** Auto (up to 3 decimals, dropping trailing zeros), or exactly 0, 1, 2 or 3.
- **Prefix and Suffix** add symbols such as $, a degree sign, % or " (inches). **Prefix and suffix on the Y axis too** repeats them on the value axis. **Thousands separator** shows 1,000 instead of 1000.

**Axes**
- **Automatic Y interval** picks a round step with about 10 or fewer gridlines. Turn it off to set the interval yourself.
- **Start the Y axis at 0** keeps bars honest. Turn it off for a line that should zoom in on the range.
- **Y minimum / Y maximum** fix the ends of the value axis, such as 0 to 100 for a percent, so graphics compare fairly from one to the next. Leave them blank for automatic.
- **Y axis value size** and **X axis label size** set the text sizes. **X label rotation (degrees)** tilts the bottom labels (-90 to 90) when they crowd. **X axis labels** chooses which bars get a label; if labels collide, pick a wider spacing, a smaller size or rotate them. A highlighted bar always keeps its label.
- **Navy strip behind X axis labels** (on by default) puts white labels on a WI Navy strip under the chart, as on Weather Impact bar graphics. Turn it off and the labels are navy on a transparent background instead.

**Grid**
- **Show gridlines** turns them on or off. Set the **color** (WI Navy or gray), **Opacity**, **Thickness** and **Style** (solid, dashed or dotted; solid by default).

### Where the numbers come from

- **Station data** comes from ACIS, the official NWS source, so records, normals and rankings use the same observations as xmACIS and NOWData. Each station shows the dates its daily data covers.
- **Normals** can be NCEI's official 1991-2020 normals (the default, the ones the NWS daily climate report uses) or averages over the station's full record. IEM's own plot (#113) uses full-record averages, so pick **Full record** if you want to match it.
- **Your own numbers** can be pasted or imported from xmACIS, NOWData or any other source. The table accepts T (trace) and M (missing).
- **Import from an IEM autoplot:** paste the address of a plot made at mesonet.agron.iastate.edu/plotting/auto, then pick which of its columns go into the chart. Not every autoplot offers its data.
- **Dates as values** (for example the last spring freeze per year, as `16-Oct` or `2025-10-16`) are read as dates, shown as "Oct 16", ranked as latest or earliest, and any trend line is labeled in days per decade.
- The app runs on Streamlit Community Cloud, which puts idle apps to sleep. If you see a "wake up" message, click it and allow about 30 seconds, and open the app before you need it on air.
