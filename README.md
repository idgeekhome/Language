# Jargon

Learn a language by exploring a cartoon world map. No build step: open `index.html` from any web server.
The live site is GitHub Pages, served from the root of `main`. The app installs from the browser (Share, then Add to Home Screen) and works offline after the first visit.

| Folder | What it holds |
| --- | --- |
| `js/core.js` | accounts, saves, app text, sound, voice, optional cloud |
| `js/avatar.js`, `js/items.js` | characters, cosmetics, rarities, titles, passes, shop, achievements |
| `js/timed.js` | the 52 time limited passes; three are on sale at a time, picked by date |
| `js/map.js` | world map, clouds, pins, golden pin, difficulty, boats and planes, lightning |
| `js/land.js` | continent outlines, simplified from [Natural Earth](https://www.naturalearthdata.com/) (public domain) |
| `js/art.js` | the map's vector drawings (landmarks, nature, vehicles) and how the land is painted |
| `js/talks.js` | conversations: places, things people hold, and which reply fits |
| `js/lesson.js` | generated levels, endless mode, boat and plane challenges, bonus objectives, results |
| `js/app.js` | sign-up, character editor, profile, rewards, shop, leaderboards, settings |
| `lang/` | 120 words, 86 phrases and all app text for each of the 21 languages. `L(...)` is the main part; `LX(...)` adds the challenge words and phrases, item names, titles and newer app text, in the order of the key lists in `js/core.js`; `LY(...)` adds the text from 1.3 on, phrases and time limited pass names |

When you change any file, raise `VERSION` in `sw.js`. Release notes shown in Settings are in `CHANGES` at the top of `js/app.js`.

## Accounts

Names can be shared. Every player gets a 4-digit number (`Dawson #5826`), and progress, coins, passes, cosmetics, achievements and settings are saved separately for each player.

Without any setup, accounts live on the device they were made on. To let players sign in on other devices, and to guarantee that no two players get the same name and number:

1. Create a project at https://console.firebase.google.com.
2. In Authentication, turn on the Email/Password sign-in method. Players never see an email; the app makes a hidden one.
3. Create a Firestore database and paste `firestore.rules` into its Rules tab.
4. Add a web app and copy its `apiKey` and `projectId` into `js/config.js`.

The same setup turns on the worldwide leaderboards. Without it they only list the players on the device. A small public copy of each player (name and number, look, items, words, levels, coins, XP and achievements) is what other players can see; the rest of a save stays private.

If you set up Firebase before version 1.2, paste the current `firestore.rules` again.

Players choose a password (8 characters or more) and sign in with their name, number and password. The password is only sent to Firebase and never stored on the device. Changing the name or password and deleting the account ask for it again. There is no reset for a forgotten password, because no email is collected.

Accounts made earlier on a device are asked to choose a password, at most once a day, and then move to the cloud with all their progress. Until then they keep working on that device.

## Credits

The username filter's word list is built from the [List of Dirty, Naughty, Obscene, and Otherwise Bad Words](https://github.com/LDNOOBW/List-of-Dirty-Naughty-Obscene-and-Otherwise-Bad-Words) (CC BY 4.0), trimmed and encoded.
