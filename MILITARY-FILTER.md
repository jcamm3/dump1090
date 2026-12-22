# SkyAware military aircraft filter

This branch (`military-filter`, based on the `v11.1` tag) adds a military
aircraft filter to the SkyAware web map. Nothing outside `public_html` is
changed, and the decoder and the FlightAware feed are untouched.

## What it adds

- **Filters panel → "Military Aircraft Only"** checkbox. When ticked, only
  military aircraft are shown in the table and on the map. It counts toward
  "Filters (n Enabled)" and is remembered by the browser.
- **Highlighting** whether or not the filter is on: military aircraft get a
  red outline on the map (the fill keeps its altitude colour), and a red bar
  plus a bold ident in the aircraft table.

## How an aircraft is judged military

`public_html/military.js` treats an aircraft as military if either:

1. its ICAO address falls in a military address block (the list comes from
   the tar1090-db project's `db/ranges.js`), or
2. its callsign starts with a known military prefix followed by a digit,
   such as `RCH123`, `PAT45` or `SPAR19`.

Edit `MilitaryIcaoRanges`, `MilitaryCallsignPrefixes` or
`MilitaryOutlineColor` in that file to tune it.

Limits: military aircraft that use civil-registered addresses, or that have
their transponders off, won't be caught. tar1090's per-airframe database
flags catch more.

## Files changed

| File | Change |
| --- | --- |
| `public_html/military.js` | New: address ranges, callsign prefixes, detection functions |
| `public_html/index.html` | Loads `military.js`; adds the checkbox to the Filters panel |
| `public_html/script.js` | Checkbox handling, filter count, table row class |
| `public_html/planeObject.js` | Applies the filter; red map outline |
| `public_html/style.css` | Table highlighting |
| `tools/install-military-filter.sh` | Installs the files on a PiAware |

## Installing on the PiAware

```
wget -O install-military-filter.sh https://raw.githubusercontent.com/jcamm3/dump1090/military-filter/tools/install-military-filter.sh
sudo bash install-military-filter.sh
```

Then reload SkyAware with Ctrl+F5. The stock files are backed up to
`/usr/share/skyaware/html.stock`; `sudo bash install-military-filter.sh --restore`
puts them back.

A `dump1090-fa` package update replaces the SkyAware files, so run the
installer again after updating. If the update is a new version, first rebase
this branch onto the matching upstream tag.
