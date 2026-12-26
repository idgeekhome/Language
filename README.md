# Jargon

Learn a language by exploring a cartoon world map. No build step: open `index.html` from any web server.
The live site is GitHub Pages, served from the root of `main`. The app installs from the browser (Share, then Add to Home Screen) and works offline after the first visit.

| Folder | What it holds |
| --- | --- |
| `js/core.js` | accounts, saves, app text, sound, voice, optional cloud |
| `js/avatar.js`, `js/items.js` | characters, cosmetics, passes, shop, achievements |
| `js/map.js` | world map, clouds, pins, animals, lightning |
| `js/land.js` | continent outlines, simplified from [Natural Earth](https://www.naturalearthdata.com/) (public domain) |
| `js/art.js` | the map's vector drawings (animals, landmarks, vehicles) and how the land is painted |
| `js/talks.js` | conversations: places, things people hold, and which reply fits |
| `js/lesson.js` | generated levels, bonus objectives, results |
| `js/app.js` | sign-up, profile, rewards, shop, settings |
| `lang/` | 96 words, 44 phrases and all app text for each of the 20 languages |

When you change any file, raise `VERSION` in `sw.js`. Release notes shown in Settings are in `CHANGES` at the top of `js/app.js`.

## Accounts

Names can be shared. Every player gets a 4-digit number (`Dawson #5826`), and progress, coins, passes, cosmetics, achievements and settings are saved separately for each player.

Without any setup, accounts live on the device they were made on. To let players sign in on other devices, and to guarantee that no two players get the same name and number:

1. Create a project at https://console.firebase.google.com.
2. In Authentication, turn on the Email/Password sign-in method. Players never see an email; the app makes a hidden one.
3. Create a Firestore database and paste `firestore.rules` into its Rules tab.
4. Add a web app and copy its `apiKey` and `projectId` into `js/config.js`.

Accounts made earlier on a device move to the cloud the next time that player opens the app.

## Credits

The username filter's word list is built from the [List of Dirty, Naughty, Obscene, and Otherwise Bad Words](https://github.com/LDNOOBW/List-of-Dirty-Naughty-Obscene-and-Otherwise-Bad-Words) (CC BY 4.0), trimmed and encoded.
