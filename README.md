# flow-takeout

flow-takeout is a browser app for your Google Flow Takeout. It shows your generated and uploaded images and videos in one place, with their prompts, dates and details. Everything runs on your computer: nothing is uploaded, and your library is stored in the browser.

It might also work with a Google Photos Takeout export (just point it to the media folder inside Google Photos' Takeout). This has not been tested.

## Run it online

You can open [this](https://prajuljaggi577.github.io/flow-takeout/), then choose your Takeout folder.

Nothing is stored on the web. The site only serves the app's files. Your photos are read by your browser and never uploaded. Your library, notes, tags and albums are saved in your browser, for this address only. Clearing the site's data in your browser removes them.

## Run it locally

1. Click Code, then Download ZIP.
2. Unzip the file
3. Open `index.html` in Chrome or Edge. Or serve the folder with any static server, for example `python3 -m http.server` in this folder, then open `http://localhost:8000`.
4. Click the folder icon in the top bar and choose your Takeout folder. It should contain `Flow/media`, or be the `media` folder itself.
5. Wait for the library to load. Photos appear straight away. Sizes and previews fill in as you scroll.

## How to use it

- **Photos, Favourites, Videos, Albums:** the sections in the top bar. Photos are grouped by day, with the date stuck at the top while you scroll.
- **Open a photo:** click it. Use the arrow keys, or swipe on a phone, to move between photos. The side panel shows the prompt, date, model, size, tags, notes, duplicates and other photos with the same prompt.
- **Select:** hover over a photo and click the circle, or hold Ctrl or Cmd while clicking. Then favourite, hide, add to an album, copy prompts or delete.
- **Search:** type in the top bar. `#tag` finds a tag, and `-word` leaves out a word.
- **Date:** the date button in the toolbar opens a calendar. Days with photos are marked.
- **Smart albums:** on the Albums page. They are built from your library and never saved. They include checks for missing info, duplicates, uploaded photos and repeated prompts.
- **Data and help:** the three-dot button. It has the keyboard shortcuts, and it can forget the folder and previews. Notes, tags and albums are kept.

Press `?` for keyboard shortcuts.

## Privacy

- Photos and your data never leave your computer.
- The library and your notes, tags and albums are stored in the browser's IndexedDB. Clearing site data for this page erases them.

## Notes

- Duplicates are checked on demand, from the Smart albums page or from a photo's panel. Identical files are matched exactly. Different pictures are compared by a small fingerprint.
- The first load of a large library takes a while. Thumbnails are made as you scroll and kept for next time.

## Look

The interface follows the layout of Google Flow: black canvas, icon rail (click the panel button at the bottom to expand it), pill search, rounded tiles with the prompt as a caption band, and a vertical View card. It uses the open-source Google Sans typeface (SIL Open Font License) from `assets/fonts/`. It does not use any Google or Flow logos. Photos are not grouped by day by default; turn on View → Group by day to get the dated sections.

## Project structure

```
index.html               the app shell (GitHub Pages serves it from the root)
404.html                 page for unknown addresses
favicon.svg              browser tab icon
manifest.webmanifest     lets the app be installed
robots.txt, sitemap.xml  for search engines
assets/
  css/app.css            all styles
  js/app.js              all behaviour, no framework, no build step
  fonts/                 Google Sans (SIL Open Font License) and its licence
  icons/                 PNG icons for home screens and older browsers
docs/
  DESIGN.md              motion and design notes
README.md, LICENSE
.editorconfig, .gitattributes, .gitignore   (.gitignore keeps Takeout exports out of the repo)
```

There is no build step: open `index.html` through any static file server (for example `python3 -m http.server`) and it runs.
