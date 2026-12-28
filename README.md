# Meja

A calorie tracker for two people, shown as one round table: a place for each, shared dishes on the turntable, a kitchen scale for weight and two flames for calories burned.

## Put it online

1. Make a new public repository called `meja` and upload everything in this folder to it.
2. In the repository: **Settings → Pages → Branch: main → Save**. After a minute it is at `https://<your name>.github.io/meja/`.
3. In Supabase: **SQL Editor**, paste all of `setup.sql`, press **Run**. It answers *Done. Meja is ready.* It can be run again at any time.
4. Open the address on both phones, sign in, and put it on the home screen.

Meja uses the same Supabase project and the same logins as My Daily Apps, but tables of its own (all called `meja_…`). It changes nothing in the other app.

## Who sees what

The two people at a table see each other's meals, daily goal and sport. Weight is private until its owner switches it on. Height, year of birth and the rest are never shown. The rules are in the database (`setup.sql`), not only in the page.

The key in `source/src/cloud.js` is Supabase's *publishable* key. It is meant to be public. Never put the *secret* or *service_role* key in this repository.

## Where the numbers come from

- Food: *Bank Kalori Makanan 2022*, Ministry of Health Malaysia, for 134 dishes. 18 hawker plates are scaled from it. The rest are estimates from commonly published values. Every dish says which one it is, and every number can be changed.
- Resting burn: Mifflin and St Jeor, 1990. Sport: 2024 Adult Compendium of Physical Activities.
- After two weeks or more, Meja works out the real burn from what was eaten and what the weight did.

## Changing it

The files at the top are built from `source/`.

    cd source
    npm install
    ./build.sh          # writes meja.js, index.html, sw.js and the manifest one folder up
    ./build.sh demo     # the same app with made-up data, into source/demo
    npm test            # checks the food list, the sums and the offline storage

Food and activities are plain lists in `source/src/foods.js`. The 3D dishes are in `source/src/kit.js` and `source/src/looks.js`; after changing one, run `npm run pictures`.
