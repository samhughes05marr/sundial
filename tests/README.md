# Sundial tests (for developers)

Browser tests with Playwright, run against a local copy of the app.

    cd docs && python3 -m http.server 8765 --bind 127.0.0.1   # in one terminal
    cd tests && node t1.js && node t2.js && node t3.js && node t4.js && node t5.js && node t6.js

- t1: tired parent at 7am on a phone (first-time setup, morning check-in, every parent tab)
- t2: bored 8-year-old at 2pm on a landscape tablet (Bub asleep, parent working, screens used up)
- t3: 5-year-old who can't read, portrait tablet and phone (pictures, read-aloud, collections)
- t4: deck coverage, so every block, weather, nap, working and trip state has at least 3 cards, for 4 age pairs
- t5: offline reload, backup → erase → restore, auto-lock, wrong PIN, beach, Cosy and night views
- t6: kids changing their own animal

Screenshots go in tests/shots/. t1 writes state-after-setup.json, which the others use, so run t1 first.
