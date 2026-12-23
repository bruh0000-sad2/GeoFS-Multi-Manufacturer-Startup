# GeoFS Multi-Manufacturer Startup

A Tampermonkey userscript prototype for GeoFS. It chooses an overhead-panel **reference image by manufacturer** and builds a model-specific list of simulator engine-start buttons.

## Install

1. Install Tampermonkey in your browser.
2. Open `GeoFS_Multi_Manufacturer_Startup.user.js`.
3. Copy the complete script into a new Tampermonkey userscript and save it.
4. Open GeoFS and load an aircraft.

## Behaviour

- Airbus aircraft use the Airbus reference panel.
- ATR aircraft deliberately use the Airbus panel (user-requested override).
- Boeing aircraft use the Boeing panel.
- McDonnell Douglas aircraft use the McDonnell Douglas panel.
- Bombardier and Embraer aircraft use their own manufacturer references.
- Other recognized manufacturers have separate labels and can be manually selected.
- Changing A320 to A380 keeps the Airbus panel but changes the engine starter count.
- Changing A380 to 747 switches the manufacturer panel to Boeing while retaining four engine starter controls.
- Engine count is inferred from known model names first, then GeoFS aircraft metadata where available.

## Important prototype limitations

- GeoFS aircraft metadata is not completely uniform across built-in and community aircraft. Automatic detection may need extra aliases for a particular aircraft. Use the manufacturer override if the model is not recognized.
- The engine buttons call the simulator's `aircraft.startEngines(index)` API. Some aircraft or GeoFS versions may not expose this method.
- The displayed photos are **reference photographs**, not a fully traced interactive overhead-panel replica. The starter buttons are separate simulator controls.
- Some manufacturer photo references are cockpit photographs rather than isolated overhead-panel photographs; the image credits identify each source. Missing photos show a placeholder.
- This is for the GeoFS simulator only, not real-world aircraft operation.

## Project files

- `GeoFS_Multi_Manufacturer_Startup.user.js` — complete userscript.
- `assets/PHOTO_SOURCES.md` — image credits, licenses and source pages.
- `assets/README.md` — asset notes.

## Aircraft coverage

The detector includes common Airbus, ATR, Boeing, McDonnell Douglas, Bombardier, Embraer, Cessna, Piper, Beechcraft, Saab, Fokker, BAE Systems, de Havilland, Lockheed, Douglas, Tupolev and Antonov name patterns. It is extensible: add aliases to `detectManufacturer()` and engine-count patterns to `detectEngineCount()` as needed.
