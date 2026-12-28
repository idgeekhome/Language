# Jargon

Learn a language by exploring a cartoon world map. No build step: open `index.html` from any web server.
The live site is GitHub Pages, served from the root of `main`. The app installs from the browser (Share, then Add to Home Screen) and works offline after the first visit.

| Folder | What it holds |
| --- | --- |
| `js/start.js` | runs first: screen size chosen on this device, opening animation |
| `js/core.js` | accounts, saves, app text, sound, voice, optional cloud |
| `js/live.js` | what admins changed for everyone (shop, passes, quiz, text), who is an admin, and bans |
| `js/admin.js`, `css/admin.css` | the Admin tab and admin mode |
| `js/levels.js` | what admins changed or added in levels, laid on top of the words, sentences and conversations of the app |
| `js/npcs.js` | the people players talk to in levels: ten to start with and Andrewoid, Fred the alien and Dawson, with their looks, voices and animations, and what admins changed about them |
| `js/creator.js` | the Level creator tab, with the NPC editor |
| `js/translate.js` | translating level text into every language with Google Gemini, with the admin's own free key, which stays on the device |
| `js/players.js` | changing one player as an admin, locks, and the account all admins share |
| `js/avatar.js`, `js/items.js` | characters, cosmetics, rarities, titles, passes, shop, achievements |
| `js/find.js` | searching and sorting cosmetics, the same bar on every page that has them |
| `js/rig.js` | how the character moves: joints, victory animations, idle animations, floating, turning around |
| `js/model.js` | the 3D model of the character and its clothes, painted with WebGL and built from the drawings in `js/avatar.js` |
| `js/stage.js` | the 3D places where conversations happen |
| `js/things.js` | the 3D objects people hold in conversations |
| `js/extras.js` | more objects and places for the Level creator, flat and 3D |
| `js/idles.js` | idle animations with things in the hands, and the props of the harder victory animations |
| `js/faces.js` | cosmetic faces, which pass or shop they come from |
| `js/versions.js` | the three versions of every language: what each one says differently |
| `js/social.js` | friends, requests, messages and emojis, blocking |
| `js/tutorial.js` | the tutorial for new players, replayed from Settings |
| `js/mode.js`, `css/go.css` | the list of pages, and the "On the go" arrangement for phones |
| `js/props.js` | the emblems, props and pets that only one pass has |
| `js/remind.js`, `reminders/send.js` | reminders to practice: the switch in Settings and its set-up, and the job on GitHub that sends them |
| `js/rescue.js`, `rescue/approve.js` | forgotten passwords and the secret word: the request, the admins' answer, and the job on GitHub that lets approved players in |
| `js/gifts.js` | gifts for friends: wrapping paper, sending and unwrapping |
| `js/timed.js` | the 52 time limited passes; five are on sale at a time (three weekly, two monthly), picked by date |
| `js/map.js` | world map, clouds, pins, golden pin, difficulty, boats and planes, the UFO |
| `js/land.js` | continent outlines, simplified from [Natural Earth](https://www.naturalearthdata.com/) (public domain) |
| `js/art.js` | the map's vector drawings (landmarks, nature, vehicles) |
| `js/wonders.js` | what landmarks do when they are tapped, and their moving parts (clock hands, sails, beam) |
| `js/paint.js` | paints the map: land as finished pictures, what stands still as another one, what moves and the clouds on canvases above them |
| `js/talks.js` | conversations: places, things people hold, and which reply fits |
| `js/lesson.js` | generated levels, endless mode, boat, plane, airport and hotel challenges, bonus objectives, results |
| `js/quiz.js` | the Quiz tab: built from the kinds of questions the player did well on, always with people to talk to, no hints, results at the end |
| `js/convo.js` | conversations with slang, in levels with four stars or more, timed bonus levels, endless mode and quizzes: the player puts words together, and what the other one says depends on it |
| `js/hang.js` | hangman, a question in levels with three stars or more |
| `js/bots.js` | the 15 robot players on the leaderboards: names, looks and what they are good at. They exist only in the app, not in Firebase |
| `js/app.js` | sign-up, character editor, profile, passes, shop, guest mode, leaderboards, settings |
| `lang/` | 144 words, 94 phrases and all app text for each of the 31 languages. `yue.js` (Cantonese) is a version of Chinese and has no app text. `L(...)` is the main part; `LX(...)` adds the challenge words and phrases, item names, titles and newer app text, in the order of the key lists in `js/core.js`; `LY(...)` adds the text from 1.3 on, phrases and time limited pass names; `LF(...)` adds the text from 1.6; `ALT(...)` holds a version with too many differences for `js/versions.js` `LV(...)` adds the conversations with slang and their versions (`id.turn.part`, see `CONVOS` in `js/convo.js`); `LZ(...)` adds the text of the translate button and `LNPC(...)` that of the NPC editor; `LSF(...)` adds the text of the cosmetics search. |

When you change any file, raise `VERSION` in `sw.js`. Release notes shown in Settings are in `CHANGES` at the top of `js/app.js`.

## Accounts

Names can be shared. Every player gets a 4-digit number (`Dawson #5826`), and progress, coins, passes, cosmetics, achievements and settings are saved separately for each player.

Without any setup, accounts live on the device they were made on and need no email. With Firebase, players make an account with an email and a password, then a name and character, and can sign in on any device. One email has one account.

1. Create a project at https://console.firebase.google.com.
2. In Authentication, turn on the Email/Password sign-in method.
3. Create a Firestore database and paste `firestore.rules` into its Rules tab. Paste it again whenever that file changes.
4. Add a web app and copy its `apiKey` and `projectId` into `js/config.js`.

The same setup turns on the worldwide leaderboards, and friends and gifts on other devices. Without it they only list the players on the device. A small public copy of each player (name and number, look, items, words, levels, coins, XP and achievements) is what other players can see. The rest of a save can only be seen by its player and by admins, and the email is never part of it. Admins do see the email of players who have a secret word or who ask for help with their password.

Each name with its number is reserved in the `names` collection, so no two players have the same. A new name keeps the account and its uid.

Passwords have 8 characters or more, are only sent to Firebase, and are never stored on the device. Nobody can look one up, so a player who forgot theirs asks an admin, see below. Players stay signed in until they sign out, delete the account, or change the password on another device.

### Forgotten passwords

"Forgot password" at the bottom of the sign-in page sends a request to the admins. It shows up under "Forgotten passwords" in the Admin tab. After an admin approved it, the device that asked can choose a new password and is signed in. All other devices are signed out then.

A web page can't let anyone into an account without the password, so `rescue/approve.js` does it: a GitHub Actions job that looks for approved requests. The app starts it as soon as an admin approves one, which takes about a minute. GitHub's own timer is set to every five minutes too, but it can be hours late. To set it up:

1. In the Firebase console, open Project settings, Service accounts, and press "Generate new private key". A JSON file is downloaded.
2. In the repository on GitHub, open Settings, Secrets and variables, Actions, and add a secret named `JARGON_SIGNIN` with the whole content of that file.
3. Delete the file. It can do anything in the Firebase project, so never put it in the repository or send it to anyone. A key can be taken back in the Google Cloud console, under the keys of that service account.

4. In the app, open the Admin tab. Under "Forgotten passwords", follow the link to make a GitHub key and paste the key there. Choose "Only select repositories" with this repository, and only "Actions: Read and write". It is kept in `config/signin`, which only admins can read. Whoever has it can start, stop and switch off the jobs of this repository, but can't change code or read secrets. When it expires, admins see that the job could not be started, and a permanent admin makes a new key.

"Run workflow" on the "Forgotten passwords" page of the Actions tab does it right away. GitHub pauses the schedule after 60 days without changes to the repository.

New players choose a secret word, and others can add or change theirs in Settings. The app stores a slow hash of it in `secrets`, which only admins can read, next to the email of the account. A request (`resets`) carries the same kind of hash, so the Admin tab shows whether the two are the same and never the word. The admin still decides, because a word can be guessed or overheard.

Limits: an approval counts for 24 hours and an unanswered request for 7 days. Only the device that asked can use it, because what the job leaves there is encrypted for that device. For the account of an admin only the yes of a permanent admin counts. A player who is still signed in somewhere sees that someone asked, and can stop it. Whoever can approve can also let a wrong person in, so only make people admins you trust.

Accounts made earlier on a device are asked for an email and password, at most once a day, and then move to the cloud with all their progress. Until then they keep working on that device.

Guest mode plays without an account. A guest is kept in memory only, so it is gone once the app closes or the guest leaves.

## Admins

The permanent admins are named by account id in both `js/config.js` and `firestore.rules`; the two must match. Other admins are added and removed in the Admin tab. `firestore.rules` is what enforces admin rights and bans, so paste it again whenever it changes.

Admins have a badge on the left of their name everywhere in the app. Players can't read who is in `admins`, so the ids are also in `config/live` (`staff`). The app of an admin keeps that list right; it only decides who gets the badge.

Changes made in admin mode are one document, `config/live`, that every device reads. Swaps in the shop and of time limited passes end when that part of the shop changes anyway. An open app looks for changes and bans every 5 minutes.

Admins can open every player except other admins and change the name, character, XP, coins, cosmetics, passes and achievements, or lock the name, character, shop or passes. Each change is a small step (`ops` in the player's document, counted by `rev`) that the player's devices repeat in their own copy, so nothing earned in the meantime is lost. `firestore.rules` refuses saves from a device that has not seen the newest change. It also enforces the name lock; the other locks are enforced by the app only, because the rules can't look inside a save.

Main #1783 is a player without an email or password, with the fixed id `main1783user` in `js/players.js` and `firestore.rules`. Admins play as it from Settings, still signed in as themselves, so someone who stops being an admin can't open it any more. It is always first in the player list, and it is created the first time an admin plays as it or edits it. It can't have friends or gifts.

A disabled pass can't be used by anyone, also not by players who own it: they don't see it, it earns no XP and gives no rewards. Another pass they own is used instead. When the pass is enabled again, everything is as it was.

### Level creator

The Level creator tab shows every segment of every level: pick a language and its version, the stars or a timed bonus level, and the kind of segment. "Try it" plays one without counting for anything. Words, sentences and conversations can be changed, switched off for some kinds of segments, and added. How often a kind comes up and how hard it is can be set for every number of stars.

It is all saved in `seg` inside `config/live`, only with what differs from the files, so `firestore.rules` stays the same. That document has room for 300,000 characters; the app says so when it is full. Added words and sentences have numbers from 1000 on, which are never used twice, because progress is saved by number. A word or sentence is only asked when it has text in both the language being learned and the player's own.

### Messages between friends

Messages are in Firestore under `chats/{both ids}/m`. Only the two friends and admins can read them; admins find them under Admin > General. Swear words are replaced with stars for the friend, but admins see the original. The rules make sure that nobody can change a message, delete it before it is a day old, or leave a chat out of the admins' list.

Messages are hidden after 24 hours. Firebase only deletes old documents by itself on its paid plan, so the app does it: it deletes old messages when one of the two friends or an admin has the app open (`tidy` in `js/social.js`, at most once an hour).

## Reminders to practice

Players can switch on reminders in Settings, on a phone with Jargon on the Home Screen. A reminder comes at the time the player picks there (18:00 at first), in their own time zone, only when they haven't practiced that day, and at most once a day. After a few days without practice they come less often, and after 60 days they stop.

The app has no server, so `.github/workflows/reminders.yml` runs `reminders/send.js`. GitHub starts it only about once an hour, so a run also waits for the reminders of the next hour and sends them on time. When GitHub leaves a longer gap, a reminder comes late; one that would be over three hours late is left out. The job reads the phones that are due (`next`) from the `push` collection and picks a line from `LP(...)` in the language files: the first six are for any day, the last six for players who were away for three days or more. Logs are public, so they only show numbers.

1. Publish `firestore.rules`.
2. As a permanent admin, open Admin, go to Practice reminders and press "Set up reminders". It shows a secret code once.
3. On GitHub, save the code as a repository secret named `JARGON_REMINDERS` (Settings, Secrets and variables, Actions). Never put it in a file.

Every admin can press "Send me a test" in Admin; it comes with the next run, on all phones of that admin that have reminders on. "Run workflow" on the Practice reminders page under Actions sends a test to the permanent admins right away. GitHub pauses scheduled jobs of public repositories after 60 days without any change to the repository; the same page has a button to turn them on again.

## Credits

Usernames need at least 3 characters and may have spaces, symbols and any alphabet; only swear words are refused (`nameProblem` in `js/core.js`). Any secret word works too, except swear words. A name is reserved in Firestore as it is when it only has `a-z0-9_`, and as a short code otherwise (`Cloud.nameDoc`), so `firestore.rules` stays the same.

The username filter's word list is built from the [List of Dirty, Naughty, Obscene, and Otherwise Bad Words](https://github.com/LDNOOBW/List-of-Dirty-Naughty-Obscene-and-Otherwise-Bad-Words) (CC BY 4.0), trimmed and encoded.
