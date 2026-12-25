# Website changes that would help the app Hindi Easy

Nothing here was done. The app works without these changes. The order is by usefulness.

## 0. Sixty Hindi words and sentences have no recording (most useful for learners)

Their listen buttons only work on a device that has its own Hindi voice; on most phones nothing is heard. Found by pressing every listen button of all 84 lessons (website copy of 25 Dec 2026, 21:35). Please record them with the two course voices. The app gets them with the next `BUILD NEW VERSION.bat`.

खो-खो · छू · ऐ · ऊँचा · न्द · सूर्य · ऑ · ऊपर · सौ · डेढ़ · गाँव · चिट्ठी · मुँह · कृपा · कोय · दुःख · साईं · पोथी · खिड़की · झील · दोनों · कूद पड़ना · बाँह · प्रिय · छानना · दो सौ रुपये। · भैया · हाँ, मिल जाएगी। पाँच सौ रुपये। · शुभ · थोड़ा कम कीजिए। छह सौ? · चलिए, सात सौ में ले लीजिए। · दिखाऊँ · आइए, आइए! अंदर आइए। · छाता · विषय · सूखा · ऊपर की ओर · हैं · हूँ · फिर · वियतनाम · सीख · चाय · अस्सी · थोड़ी · बैग · छह · सात · नौ · बुधवार · साठ · था · हृदय · रीढ़ की हड्डी · ढूँढ़ना · पछताना · कौआ · इलायची · आँच · आँख

## 1. Tell the app the exact state of all review cards (`GET /api/cards/all`)

Today the website only tells which 60 cards come up first (`/api/cards/due`), without the exact day for cards that are not due yet.
After a log-in on a new device the app therefore has to guess the day for the others. They correct themselves at the next contact with the website.

The app already asks for `/api/cards/all` and uses the answer as soon as it exists. In `src/index.js`, next to `/cards/due`:

```js
if (path === "/cards/all" && method === "GET") {
  const r = await env.DB.prepare("SELECT key, front, back, kind, lesson_id, due, ivl, ease, reps, lapses, added_day, last_day FROM cards WHERE user_id = ?").bind(u.id).all();
  return json({ ok: true, cards: r.results });
}
```

## 2. Accept the real day of a review made offline

`/api/cards/review` and `/api/practice` count everything on the day it arrives. For cards the website already knows, reviews made offline on Monday and sent on Wednesday are counted on Wednesday.
The app sends at least one review for the real day, so the streak is kept, but the number of answers per day can move to another day.
Better: accept an optional `day` (not in the future, at most 60 days old) in both calls and use it instead of today.

## 3. A number for every change, so nothing can be counted twice

If a change arrives but its answer is lost, the app compares the day's total before it sends again. That works with one device. With two devices at the same minute it can guess wrong.
Better: accept an optional `op` (random text) in the POST calls, remember the last 200 per user, and answer `{ok: true}` without counting again when it is already known.

## 4. A list of files for the videos (`/video/files.json`)

The app reads `/video/list.json` and `/video/full.json`. The size becomes known only when a video is downloaded; until then the app uses the sizes it was built with, or an estimate for new videos.
Every download is already checked completely: the tag (ETag) the website sends is calculated from the content of the file, and the app calculates it too.
Helpful, not necessary: `videos.py` could write `files.json` with `{"q1.mp4": {"size": 9964394}, ...}`.

## 5. Offline lessons on the iPhone Home Screen (the free way, without an Apple account)

Yes, this is possible. People open hindi.pureeye.art in Safari, press Share, then "Add to Home Screen". After that it opens like an app, also without internet, if the website gets these additions:

1. `public/manifest.webmanifest` with `name`, `short_name`, `start_url: "/#/home"`, `scope: "/"`, `display: "standalone"`, colours `#f7f1e5`, and icons of 192 and 512 pixels. In `index.html`: `<link rel="manifest" href="/manifest.webmanifest">`, `<link rel="apple-touch-icon" href="/icon-180.png">` and `viewport-fit=cover`. The icons are ready in the app's folder `Store\icons`.
2. `public/sw.js` (a service worker). It keeps these files in the Cache storage: pages, scripts, `data/*`, fonts, `audio/manifest.json` (about 1.5 MB) at once, and the 4,370 recordings (about 40 MB) in small groups with a progress line. It answers from the cache first and looks for a new version in the background. `/api/` must never be cached.
3. A button "Save videos for offline" per lesson or per group. iPhones ask for videos in pieces (Range), so `sw.js` must cut the pieces out of the saved file and answer with status 206, as `video()` in `src/index.js` does now.
4. `guest.js` already keeps progress without an account. With an account, answers given offline must wait in a queue. The code for that exists in the app (`layer/native.js`, part 2) and can be used almost unchanged.
5. `navigator.storage.persist()` after "Add to Home Screen".

What stays worse than a real app: Apple may delete the saved files when the iPhone is short of space, there is no daily reminder without internet (only push messages sent by a server), and the first loading takes a few minutes with the page open.
WebKit's own description says that Home Screen web apps are not subject to the deletion after 7 days that applies to normal websites in Safari.

## 6. Three small display faults, already corrected in the app

- Progress, "Last 8 weeks": on phones the squares run out of the card. `.cal { grid-template-columns: repeat(14, minmax(0, 1fr)); }`
- End of a lesson: "100%" stands on the left under a centred title. `.card.center .stat { text-align: center; }`
- Tablets held upright (about 800 pixels wide): with the number behind "Review" the menu is wider than the screen and "Settings" is cut.

## 7. A card for the app on the website

When you are happy with the app: a line on the front page and on About with links to the downloads. The app is not published anywhere yet.
