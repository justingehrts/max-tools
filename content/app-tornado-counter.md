<!--
  Help text for the Tornado Counter tab (public page and configurator).
  Normal Markdown. Screenshots live in content/images/ and are written as ![description](images/file.png).
  Change the app's address in content/apps.json, not here.
-->
## Tornado Counter

Tornado Counter shows how many tornadoes the National Weather Service has surveyed in each state for any date range, and lets you open the list of individual tornadoes behind each number. It reads the NWS survey results from NOAA's Damage Assessment Toolkit (DAT), the same place the NWS offices enter their storm surveys.

![The Tornado Counter: date range and EF rating filters, a table of states by count, and a US map shaded by count](images/tornado-counter-counts.png)
*Year to date: states ranked by count on the left, the same counts shaded on the map. The numbers change as surveys are entered, so yours will differ from this picture.*

### What it can do

- **Pick a date range.** Year to date (the page opens on this), the last 7 days, the last 30 days, the previous calendar year, or a custom start and end date.
- **Filter by EF rating.** Turn EF0 through EF5, and EFU (unknown rating), on or off. The filter applies to everything on the page.
- **See the total.** The big number is the total tornado-state occurrences for your choices (see "How the numbers are counted" below).
- **Rank the states.** The table lists every state with its count, highest first. **Download state counts (CSV)** saves it.
- **Switch the map.** **Counts** shades each state by how many tornadoes it had and prints the number on it. **Tracks** draws every tornado's track, colored by EF rating.
- **Open a state.** Click a state in the table or on the map. A **Tornadoes in <state>** list appears with one row per tornado: date, local time, EF rating, counties, path length and width, deaths, injuries, maximum wind, property damage, and the NWS office that surveyed it. Click a column header to sort. Select a row to see the detail card, the survey narrative and survey photos when there are any. **Download** saves that state's list as a CSV.
- **Share a view.** The page address records your dates, filters, map view and selected state, so you can bookmark it or send the link and it opens the same view.

![Tracks view: each tornado's track drawn on the map, colored by EF rating](images/tornado-counter-tracks.png)
*The Tracks view: every surveyed tornado track for the range, colored by EF rating.*

### How to use it

1. Open the app (button at the top of this tab). It loads year to date automatically.
2. Choose a **Date range**, and use the **EF rating** buttons if you only want certain strengths.
3. Read the total and the state table, or switch the map between **Counts** and **Tracks**.
4. Click a state to list its tornadoes. Sort the columns, or select a row for the details, narrative and photos.
5. Download a CSV if you want the numbers in a spreadsheet, or copy the page address to share the view.

![The list of individual tornadoes for the state selected in the table](images/tornado-counter-state-list.png)
*Illinois selected: one row per tornado, with a sortable column for each detail.*

### How the numbers are counted

- **A tornado that crosses a state line counts once for each state it touches.** A tornado that goes from Indiana into Ohio is in both states' counts, so the state counts can add up to more than the number of different tornadoes. That is why the total is labeled "tornado-state occurrences".
- **Dates are local.** DAT stores times in UTC. The app converts each tornado to the time zone where it started, the way NWS offices date tornadoes, so an evening storm shows on its local date, not the next UTC day.
- **Damage is in thousands of dollars**, as labeled in the DAT viewer ($K). Some offices appear to enter whole dollars, so a very large figure may be off by a factor of 1,000. "Not reported" shows as blank.

### Good to know

- **Preliminary data.** DAT holds survey results that offices revise. An NWS office's own published list or yearly totals is a snapshot that may be older or newer than what DAT shows now, and it may record a track's length or rating a little differently. Expect small differences, and compare individual tornadoes by date, county and office rather than totals alone.
- **Only surveyed tornadoes.** Counts include tornadoes that have a survey entry. A recent event may not appear until the survey is entered.
- The app runs on Streamlit Community Cloud, which puts idle apps to sleep. If you see a "wake up" message, click it and allow about 30 seconds, and open the app before you need it on air.
