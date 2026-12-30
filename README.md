# Meja

Eating well for two people, without counting calories. The day asks for four things: breakfast, lunch, dinner, and four minutes of moving. Each one opens a petal; green petals are yours, pink ones belong to the person across, and together they make the whole flower of that day. English and 中文.

The page shows your round table in 3D, with every dish of the day on it. Below the table stands how much is left today, in bowls of rice.

## Bowls instead of calories

One bowl is a bowl of white rice (two scoops, 200 kcal). Nasi lemak is 2 bowls, chicken rice 2½, a teh tarik ½. Meja works out how many bowls you have a day from your height, weight and what you want.

## Writing a meal down

There is nothing to look for. Tap the meal, type what it was in your own words, in any language (or leave it empty), and tap *A little*, *Normal* or *A lot*. That writes it down. What you had before is listed below, one tap and it is there again. *Both* writes it down for the two of you.

- Meja looks in your words for dishes and drinks it knows ("2 roti canai, teh tarik kurang manis"), counts them, and shows on the three buttons how many bowls that is. The dishes appear on the table.
- Words it doesn't know are fine too. They count as a normal meal: 2 bowls for breakfast, 3 for lunch and dinner, 1 for a snack. On the table they stand in a *tingkat* with the lid on.
- *A little* is half of the normal amount, *A lot* is one and a half (twice as much for a snack).
- Tap a dish on the table or in the list to change it or take it away.

What was written down with an earlier version (picked from the list, or a recommended plate) keeps its name, its picture and its number.

## A day

- Three petals or more keep a row of days going, and one day off a week doesn't break it.
- The heart of the flower turns gold when you stay within your bowls. Eating far too little is no gold either.
- One meal a day may be left out (*I ate nothing*).
- Weight goes in small steps: the next stop is always about 2.5 percent away. Once a week on the scale is enough.

The language follows the phone and can be changed in the settings, for each phone separately. So can the background the table stands on: wood, terrazzo, plain, peach, sky or lilac (*Settings → Background*).

## Put it online

1. Make a new public repository called `meja` and upload everything in this folder to it.
2. In the repository: **Settings → Pages → Branch: main → Save**. After a minute it is at `https://<your name>.github.io/meja/`.
3. In Supabase: **SQL Editor**, paste all of `setup.sql`, press **Run**. It answers *Done. Meja is ready.* It can be run again at any time.
4. Open the address on both phones, sign in, and put it on the home screen.

Meja uses the same Supabase project and the same logins as My Daily Apps, but tables of its own (all called `meja_…`). It changes nothing in the other app, unless you switch on a reminder.

**A newer version:** upload its files over the old ones. Meja looks for it whenever it opens, fetches it in the background and then offers it. Until all files are there, the version before stays in use.

## The daily Tabata

Every day has four moves, the same for both of you: 20 seconds on, 10 seconds off, eight times. Monday, Wednesday and Friday are hard, Sunday is for stretching. A figure shows each move, a voice and bells tell you when to change, and the minutes are written down as sport. One day off a week doesn't break a row of days.

- **Two phones:** choose *Both*. Meja asks on the other phone if it is open there, and both count to the same second. When both of you press Start, the phones find each other by themselves. The phones only send each other short messages for that (Supabase Realtime broadcast), nothing extra is stored.
- **One phone for two:** choose *Both*, then *Both on this phone*. Afterwards the other one can add it to their own day with one tap.

No new step in Supabase is needed for any of this.

## Reminders

There are two, and both are off until you switch them on: one for the Tabata (*Tabata → Change → Remind me every day*), and one for the evening, if something of the day is still open (*Settings → Remind me in the evening*). Each is one repeating task in your planner in My Daily Apps, which sends the notification. When it is done here, Meja ticks it off there; switching it off removes the task. This is the only thing Meja ever writes in the other app. An earlier version could also ring before lunch and dinner; those two tasks are removed once when this version opens.

## Who sees what

The two people at a table see each other's meals, daily goal and sport. Weight is private until its owner switches it on. Height, year of birth and the rest are never shown. The rules are in the database (`setup.sql`), not only in the page.

The key in `source/src/cloud.js` is Supabase's *publishable* key. It is meant to be public. Never put the *secret* or *service_role* key in this repository.

## Where the numbers come from

- Food: *Bank Kalori Makanan 2022*, Ministry of Health Malaysia, for 134 of the dishes Meja knows. 19 hawker plates are scaled from it. The rest are estimates from commonly published values. All of it is a rough guess, good enough to see how a day goes.
- Resting burn: Mifflin and St Jeor, 1990. Sport and Tabata: 2024 Adult Compendium of Physical Activities. The 20/10 rhythm: Tabata and colleagues, 1996.
- After two weeks or more, Meja works out the real burn from what was eaten and what the weight did.

## Changing it

The files at the top are built from `source/`.

    cd source
    npm install
    ./build.sh          # writes meja.js, index.html, sw.js and the manifest one folder up
    ./build.sh demo     # the same app with made-up data, into source/demo
    npm test            # checks how words are read, the sums, the day, both languages, the offline storage, the Tabata and the clock for two phones

The words Meja knows are plain lists: dishes and sports in `source/src/foods.js`, everything else people call them in `source/src/guess.js`, which also does the reading and counting. The sheet for a meal is in `source/src/meal.js`. The 3D dishes are in `source/src/kit.js` and `source/src/looks.js`; after changing one, run `npm run pictures`. The exercises are key poses in `source/src/drills.js`, the plan of the day is in `source/src/plan.js`; after changing a pose, run `npm run figures`. What a day asks and how the bowls are counted is in `source/src/today.js`. Every sentence has its Chinese in `source/src/zh.js`; the Chinese headlines use Noto Serif SC Black (SIL Open Font License), cut down to the characters in use, so run `npm run font` after adding some.
