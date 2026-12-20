/* Sundial preloaded content: rhythms, lists, House answers, rules, goals and guides.
 * {baby}, {p} (the grown-up on today) and kid names are filled in by the app.
 */
window.SD = window.SD || {};

/* Safety flags shown on activity cards */
SD.FLAGS = {
  water:  { e: '👀', t: 'Water: a grown-up watches the whole time, close enough to touch anyone under 5.' },
  bucket: { e: '🪣', t: 'Tip the water out straight after. Buckets and tubs must stay away from {baby}.' },
  sun:    { e: '🧢', t: 'Sun-safe: hat, sunscreen, shade, water bottle.' },
  cook:   { e: '🔥', t: 'A grown-up does the oven or stove part.' },
  sharp:  { e: '🔪', t: 'A grown-up does any cutting with sharp knives.' },
  small:  { e: '🍼', t: 'Small pieces: keep away from {baby}. Pack away up high after.' },
  bite:   { e: '🕷️', t: 'Look, don\'t touch: some spiders and ants bite. Wear shoes.' },
  storm:  { e: '⚡', t: 'Only with no thunder or lightning. When thunder roars, go indoors.' },
  rock:   { e: '🐙', t: 'Look, don\'t touch: blue-ringed octopus and cone shells are dangerous. Rocks are slippery.' },
  surf:   { e: '🚩', t: 'Swim between the red and yellow flags. A grown-up is in the water with you.' },
  eyes:   { e: '💧', t: 'Not for drinking. If it stings your eyes, rinse with water.' },
  salt:   { e: '🧂', t: 'Very salty: not for eating. Keep it away from {baby} and pets.' },
  baby:   { e: '👶', t: 'A grown-up stays in the room. Nothing small near {baby}, nothing in {baby}\'s mouth.' }
};

/* Day rhythms. Block start times hang off four family anchors:
 * W = wake, L = lunch, N = baby's main nap, NE = nap end, D = dinner.
 * place: where the deck looks first. strict: only that place. */
SD.TEMPLATES = {
  home: { name: 'Home day', blocks: [
    { id: 'ready',   label: 'Wake & Ready',       e: '🌅', at: ['W', 0],   sky: 'dawn',      list: 'ready', place: 'either', desc: 'Get dressed, eat breakfast, brush teeth.' },
    { id: 'play',    label: 'Big Play',           e: '☀️', at: ['W', 120], sky: 'morning',   place: 'out', energy: 'active', snack: true, desc: 'Play outside while it\'s cooler. Hat and sunscreen on!' },
    { id: 'lunch',   label: 'Lunch',              e: '🥪', at: ['L', 0],   sky: 'midday',    place: 'in', calm: true, desc: 'Wash your hands. Lunch time.' },
    { id: 'quiet',   label: 'Quiet Time',         e: '🌙', at: ['N', 0],   sky: 'quiet',     nap: true, quietOnly: true, screens: true, place: 'in', strict: true, desc: '{baby} is sleeping. Rest, read, draw, and screen time.' },
    { id: 'make',    label: 'Make & Play',        e: '🎨', at: ['NE', 0],  sky: 'afternoon', place: 'in', snack: true, desc: 'Afternoon tea, then make, build or play something.' },
    { id: 'outside', label: 'Outside Again',      e: '🌳', at: ['D', -90], sky: 'golden',    place: 'out', energy: 'active', desc: 'It\'s cooler now. Run, climb, play outside.' },
    { id: 'wind',    label: 'Dinner & Wind Down', e: '🛁', at: ['D', 0],   sky: 'dusk',      list: 'wind', calm: true, place: 'in', strict: true, desc: 'Dinner, bath, pyjamas, teeth, books.' }
  ]},
  hot: { name: 'Hot day', blocks: [
    { id: 'ready',   label: 'Wake & Ready',       e: '🌅', at: ['W', 0],   sky: 'dawn',      list: 'ready', place: 'either', desc: 'Get dressed, eat breakfast, brush teeth. Sunscreen on!' },
    { id: 'early',   label: 'Early Outside',      e: '☀️', at: ['W', 90],  sky: 'morning',   place: 'out', energy: 'active', desc: 'Outside NOW, before it gets too hot. Hat, sunscreen, water.' },
    { id: 'coolin',  label: 'Cool Inside',        e: '🧊', at: ['W', 210], sky: 'hot',       place: 'in', strict: true, hotMid: true, snack: true, desc: 'Too hot outside. Cool games inside. Drink water!' },
    { id: 'lunch',   label: 'Lunch',              e: '🥪', at: ['L', 0],   sky: 'hot',       place: 'in', strict: true, hotMid: true, calm: true, desc: 'Wash your hands. Lunch time. Big drink of water.' },
    { id: 'quiet',   label: 'Quiet Time',         e: '🌙', at: ['N', 0],   sky: 'quiet',     nap: true, quietOnly: true, screens: true, place: 'in', strict: true, hotMid: true, desc: '{baby} is sleeping. Rest, read, draw, and screen time.' },
    { id: 'make',    label: 'Make & Play',        e: '🎨', at: ['NE', 0],  sky: 'afternoon', place: 'in', strict: true, hotMid: true, snack: true, desc: 'Still hot! Icy pole, then make, build or play inside.' },
    { id: 'splash',  label: 'Splash & Play',      e: '💦', at: ['D', -90], sky: 'golden',    place: 'out', energy: 'active', splash: true, desc: 'Cooling down. Water play with a grown-up watching.' },
    { id: 'wind',    label: 'Dinner & Wind Down', e: '🛁', at: ['D', 0],   sky: 'dusk',      list: 'wind', calm: true, place: 'in', strict: true, desc: 'Dinner, bath, pyjamas, teeth, books.' }
  ]},
  wet: { name: 'Rainy or stormy day', blocks: [
    { id: 'ready',   label: 'Wake & Ready',       e: '🌅', at: ['W', 0],   sky: 'dawn',      list: 'ready', place: 'in', desc: 'Get dressed, eat breakfast, brush teeth.' },
    { id: 'indoor',  label: 'Big Indoor Play',    e: '🏠', at: ['W', 120], sky: 'rain',      place: 'in', strict: true, energy: 'active', snack: true, desc: 'Wet outside, so let\'s move inside: forts, races, dancing.' },
    { id: 'lunch',   label: 'Lunch',              e: '🥪', at: ['L', 0],   sky: 'rain',      place: 'in', strict: true, calm: true, desc: 'Wash your hands. Lunch time.' },
    { id: 'quiet',   label: 'Quiet Time',         e: '🌙', at: ['N', 0],   sky: 'quiet',     nap: true, quietOnly: true, screens: true, place: 'in', strict: true, desc: '{baby} is sleeping. Rest, read, draw, and screen time.' },
    { id: 'make',    label: 'Make & Play',        e: '🎨', at: ['NE', 0],  sky: 'rain',      place: 'in', strict: true, snack: true, desc: 'Afternoon tea, then make, build or play something.' },
    { id: 'cosy',    label: 'Cosy Games',         e: '🎲', at: ['D', -90], sky: 'rain',      place: 'in', strict: true, desc: 'Games, puppets, a fort. Puddles if there\'s no thunder?' },
    { id: 'wind',    label: 'Dinner & Wind Down', e: '🛁', at: ['D', 0],   sky: 'dusk',      list: 'wind', calm: true, place: 'in', strict: true, desc: 'Dinner, bath, pyjamas, teeth, books.' }
  ]},
  cosy: { name: 'Cosy day', blocks: [
    { id: 'slow',    label: 'Slow Morning',       e: '🛋️', at: ['W', 0],   sky: 'dawn',      list: 'cosy', place: 'in', strict: true, calm: true, easy: true, screens: true, desc: 'A cosy day. Pyjamas are fine. Take it slow.' },
    { id: 'lunch',   label: 'Lunch',              e: '🥪', at: ['L', 0],   sky: 'midday',    place: 'in', strict: true, calm: true, easy: true, desc: 'Wash your hands. Lunch time.' },
    { id: 'rest',    label: 'Rest Time',          e: '🌙', at: ['N', 0],   sky: 'quiet',     nap: true, quietOnly: true, easy: true, screens: true, place: 'in', strict: true, desc: 'Rest, read, draw, and screen time.' },
    { id: 'easy',    label: 'Easy Afternoon',     e: '🍪', at: ['NE', 0],  sky: 'afternoon', place: 'in', calm: true, easy: true, snack: true, screens: true, desc: 'Afternoon tea and easy, quiet games.' },
    { id: 'wind',    label: 'Dinner & Wind Down', e: '🛁', at: ['D', 0],   sky: 'dusk',      list: 'wind', calm: true, easy: true, place: 'in', strict: true, desc: 'Dinner, bath, pyjamas, teeth, books.' }
  ]}
};

/* Outings sit on top of the day: tap when you leave, tap when you're home. */
SD.TRIPS = {
  out:   { id: 'trip-out',   label: 'Out & About', e: '🚗', sky: 'morning', list: 'packOut',   trip: true, place: 'trip',  desc: 'We\'re out! Stay where your grown-up can see you.' },
  beach: { id: 'trip-beach', label: 'Beach!',      e: '🏖️', sky: 'beach',   list: 'packBeach', trip: true, place: 'beach', desc: 'Swim between the flags. Stay where your grown-up can see you.' }
};

/* Picture checklist items */
SD.ITEMS = {
  dressed:   { e: '👕', t: 'Get dressed' },
  breakfast: { e: '🥣', t: 'Eat breakfast' },
  plate:     { e: '🍽️', t: 'Plate to the sink' },
  teeth:     { e: '🪥', t: 'Brush teeth' },
  bed:       { e: '🛏️', t: 'Make your bed' },
  hair:      { e: '🪮', t: 'Brush hair' },
  water:     { e: '💧', t: 'Fill your water bottle' },
  toilet:    { e: '🚽', t: 'Go to the toilet' },
  sunscreen: { e: '🧴', t: 'Sunscreen on' },
  hat:       { e: '🧢', t: 'Find your hat' },
  tidy:      { e: '🧺', t: 'Tidy toys away' },
  bath:      { e: '🛁', t: 'Bath or shower' },
  pjs:       { e: '🌛', t: 'Pyjamas on' },
  books:     { e: '📚', t: 'Story time' },
  swimmers:  { e: '🩱', t: 'Swimmers on' },
  rashie:    { e: '👕', t: 'Rashie' },
  towel:     { e: '🏖️', t: 'Towel' },
  snack:     { e: '🍎', t: 'Pack a snack' },
  sunnies:   { e: '🕶️', t: 'Sunnies' },
  shoes:     { e: '👟', t: 'Shoes on' }
};

/* Default checklist per list; parents can change each child's list */
SD.LIST_DEFAULTS = {
  ready:     { big: ['dressed', 'breakfast', 'plate', 'teeth', 'bed', 'water'], small: ['dressed', 'breakfast', 'teeth', 'water'] },
  wind:      { big: ['tidy', 'bath', 'pjs', 'teeth', 'books'],                  small: ['tidy', 'bath', 'pjs', 'teeth', 'books'] },
  cosy:      { big: ['breakfast', 'teeth', 'water'],                            small: ['breakfast', 'teeth', 'water'] },
  packOut:   { big: ['toilet', 'shoes', 'hat', 'sunscreen', 'water', 'snack'],  small: ['toilet', 'shoes', 'hat', 'water'] },
  packBeach: { big: ['swimmers', 'rashie', 'hat', 'sunscreen', 'sunnies', 'towel', 'water'], small: ['swimmers', 'rashie', 'hat', 'towel', 'water'] }
};
SD.LIST_NAMES = { ready: 'Wake & Ready', wind: 'Wind Down', cosy: 'Cosy morning', packOut: 'Pack for going out', packBeach: 'Pack for the beach' };

/* Ask the House: the questions kids ask all day */
SD.ASK = [
  { id: 'screens',   e: '📺', q: 'Can I have screen time?' },
  { id: 'snack',     e: '🍎', q: 'Can I have a snack?' },
  { id: 'outside',   e: '🌳', q: 'Can I go outside?' },
  { id: 'water',     e: '💦', q: 'Can we do water play?' },
  { id: 'treat',     e: '🍦', q: 'Can I have a treat?' },
  { id: 'friend',    e: '🧒', q: 'Can a friend come over?' },
  { id: 'first',     e: '🥇', q: 'Who goes first today?' },
  { id: 'interrupt', e: '💻', q: 'Can I ask {p} something?' },
  { id: 'bedtime',   e: '🛏️', q: 'When is bedtime?' },
  { id: 'hurt',      e: '🩹', q: 'Someone is hurt or scared' }
];

/* Parent-editable parts of the House answers */
SD.ANSWER_DEFAULTS = {
  screenMinutes: 60,
  cosyScreenMinutes: 120,
  screenStarter: 'kids',           // who may start the screen timer: 'kids' or 'grownups'
  fruitAnytime: true,
  snackText: 'Snacks are at morning tea and afternoon tea.',
  outsideText: 'Backyard only, with the gate shut.',
  waterText: 'Water play always needs a grown-up watching, the whole time.',
  treatText: 'Treats are for after dinner on Fridays, outings and special days. On hot afternoons: an icy pole after Quiet Time.',
  friendText: 'Ask a grown-up. Friends can come over on Home days when a grown-up says yes.'
};

/* Starter house rules: few, positive, taught, with an "if we forget" */
SD.RULE_DEFAULTS = [
  { e: '🤲', t: 'Gentle hands, kind words.', f: 'Time apart to cool down, then fix it together.' },
  { e: '🙋', t: 'Ask before you borrow.', f: 'Give it back, then ask.' },
  { e: '🧺', t: 'Tidy one thing before you start the next.', f: 'Tidy it before the next thing starts.' },
  { e: '🤫', t: 'When {baby} sleeps, we use quiet voices.', f: 'Move your game further away.' },
  { e: '⏰', t: 'When the timer ends, the screen goes off the first time.', f: 'If a grown-up has to turn it off, tomorrow\'s screen time is 15 minutes shorter.' }
];

/* My Summer collections */
SD.COLLECTIONS = {
  books:  { e: '📚', name: 'Book Nest',    blurb: 'Every book you finish, or read with someone, goes on your shelf.' },
  tastes: { e: '🥕', name: 'Brave Tastes', blurb: 'Try one tiny taste of something new. Tasting is how we learn to like things.' },
  helper: { e: '🤝', name: 'Helper',       blurb: 'Pick your Helper jobs. Every time you help, add a hand.' },
  moving: { e: '🏃', name: 'On the Move',  blurb: 'Swimming, riding, running, dancing. Stamp it!' },
  skill:  { e: '🎯', name: 'Learning',     blurb: 'Pick one thing to learn this summer and climb the steps.' }
};
SD.COLLECTION_DEFAULTS = { big: ['books', 'helper', 'skill'], small: ['tastes', 'helper', 'moving'] };

SD.FOODS = [
  ['🥦', 'Broccoli'], ['🥕', 'Carrot'], ['🫑', 'Capsicum'], ['🍄', 'Mushroom'], ['🥑', 'Avocado'], ['🍅', 'Tomato'],
  ['🥒', 'Cucumber'], ['🌽', 'Corn'], ['🥬', 'Spinach'], ['🍆', 'Eggplant'], ['🫛', 'Peas'], ['🍠', 'Sweet potato'],
  ['🐟', 'Fish'], ['🦐', 'Prawn'], ['🥚', 'Egg'], ['🫘', 'Beans'], ['🧀', 'New cheese'], ['🥭', 'Mango'],
  ['🥝', 'Kiwi fruit'], ['🫐', 'Blueberries'], ['🍍', 'Pineapple'], ['🍋', 'Lemon'], ['🧄', 'Garlic bread'], ['🍜', 'New noodles']
];

SD.MOVES = [
  ['🏊', 'Swim'], ['🚲', 'Bike'], ['🛴', 'Scooter'], ['🏃', 'Run'], ['💃', 'Dance'], ['⚽', 'Ball game'],
  ['🛝', 'Playground'], ['🏖️', 'Beach'], ['🧗', 'Climb'], ['🤸', 'Tumble'], ['🚶', 'Big walk'], ['🦘', 'Jumping']
];

SD.HELPER_JOBS = [
  { id: 'table',    e: '🍽️', t: 'Set the table' },
  { id: 'clear',    e: '🧽', t: 'Clear and wipe the table' },
  { id: 'pet',      e: '🐾', t: 'Feed the pet' },
  { id: 'plants',   e: '🪴', t: 'Water the plants' },
  { id: 'socks',    e: '🧦', t: 'Match the socks' },
  { id: 'towels',   e: '🧺', t: 'Fold the towels' },
  { id: 'shopping', e: '🛍️', t: 'Unpack the shopping' },
  { id: 'recycle',  e: '♻️', t: 'Sort the recycling' },
  { id: 'cook',     e: '🥕', t: 'Help cook dinner' },
  { id: 'shoes',    e: '👟', t: 'Line up the shoes' },
  { id: 'mail',     e: '📬', t: 'Check the letterbox' },
  { id: 'bub',      e: '👶', t: 'Play with {baby} (grown-up nearby)', minAge: 7 }
];
SD.HELPER_DEFAULTS = { big: ['table', 'plants', 'bub'], small: ['socks', 'shoes', 'mail'] };

SD.SKILL_STEPS = [['🌱', 'Tried it'], ['🤝', 'With help'], ['⭐', 'Did it on my own'], ['🌟', 'Can do it most times'], ['🧑‍🏫', 'Can teach someone']];
SD.SKILLS = {
  small: ['Ride my scooter', 'Put my face in the water', 'Do up buttons and zips', 'Write my whole name', 'Catch a ball',
          'Do a forward roll', 'Pour my own drink', 'Hop on one foot 10 times', 'Put on my own sunscreen', 'Whistle'],
  big:   ['Swim 25 metres', 'Do a cartwheel', 'Juggle 3 balls (start with socks)', 'Make scrambled eggs (with a grown-up)',
          'Learn a card trick', 'Tie 3 different knots', 'Skip with a rope 20 times', 'Fold a paper crane',
          'Read a chapter book on my own', 'Do a handstand', 'Finger-knit a scarf', 'Ride my bike on a new track']
};

/* Family bucket list: shared, ticked off together */
SD.BUCKET_DEFAULTS = [
  ['🌅', 'Watch the sunrise at the beach'],
  ['🦀', 'Go rockpooling at low tide'],
  ['🍟', 'Fish and chips on the sand'],
  ['⛴️', 'Ride a ferry'],
  ['🏕️', 'Camp out in the backyard or lounge room'],
  ['🔦', 'Night walk with torches'],
  ['🍧', 'Make our own icy poles'],
  ['🛝', 'Find a playground we\'ve never been to'],
  ['🌱', 'Grow something from a seed'],
  ['🍿', 'Family movie night with popcorn'],
  ['🧺', 'Picnic in a park'],
  ['💌', 'Send a letter to someone far away'],
  ['📚', 'Visit the library and get new books'],
  ['🧑‍🍳', 'Kids cook dinner (with help)'],
  ['🌧️', 'Dance in the rain (no thunder!)'],
  ['🏰', 'Build the biggest sandcastle ever']
];

SD.AVATARS = ['🐨', '🦘', '🐢', '🐬', '🦜', '🐧', '🦉', '🐙', '🦀', '🐳', '🦊', '🐸', '🦋', '🐝', '🦖', '🐯', '🐼', '🦄'];
SD.KID_COLOURS = ['#E2714A', '#1F8A8A', '#8C6BC8', '#D9A21B'];

/* Parent guides (trusted, authored content) */
SD.GUIDES = [
  { id: 'intro', e: '🎬', title: 'Introducing Sundial to the kids (10 minutes)', html: `
<p><b>Before:</b> finish setup, put the House on the kitchen bench (plugged in), and pick a calm moment: after breakfast, not when anyone is tired or hungry. Both grown-ups if you can.</p>
<ol>
<li><b>0–1 min · Meet the House.</b> "We've got a helper for the holidays. It lives here and it's called Sundial. It knows what's happening today, it has heaps of ideas for when you're bored, and it knows all our family answers. <i>We grown-ups have to follow it too.</i>"</li>
<li><b>1–3 min · Make it theirs.</b> Each child opens My Summer ▸ 🐾 Change my animal and picks theirs. "That's you. Your animal shows on your lists and your turns."</li>
<li><b>3–4 min · The sun.</b> "The sun walks across our day. Where is it now? What's next?" Let the younger one press 🔊 to hear Now and Next.</li>
<li><b>4–6 min · Ask the House.</b> Let them ask about screens and snacks. Then say the key line: <i>"When you ask us 'Can I…?', we'll say 'What does the House say?' The House doesn't change its mind if you ask again, not for you and not for us."</i> Ask the older one: "What's a question you ask us a lot?" If it's missing, write it down for the family meeting.</li>
<li><b>6–8 min · I'm bored.</b> Each child taps <b>I'm bored</b>, sees 3 cards and picks one. Explain: one shuffle, then choose. The older one adds an idea of their own with 💡. "Your ideas go in the deck once we say OK."</li>
<li><b>8–9 min · My Summer.</b> Each picks 2–3 collections. "There's nothing to win and nothing to lose. It's your summer story. Missing a day doesn't matter."</li>
<li><b>9–10 min · Rules and Sort it out.</b> Read the rules together. Ask: "Which one is hardest for you? Which one is hardest for us grown-ups?" Show the turn timer. Finish with: "Let's do your first card right now." Tap <b>Go!</b></li>
</ol>
<p><b>After a week:</b> hold a 5-minute family meeting. Each child can suggest changing one answer they think is unfair. Giving them a real voice is what makes the rules theirs.</p>` },
  { id: 'mediate', e: '🤝', title: 'When they fight: mediate, don\'t referee', html: `
<p>When parents were trained to <b>help children negotiate</b> instead of deciding who's right, their children got better at sorting things out themselves (Smith &amp; Ross, 2007, a randomised trial with 5–10-year-olds).</p>
<ol>
<li><b>Safety first.</b> If someone is hurt, look after them, and let everyone calm down apart. Mediate afterwards.</li>
<li><b>Ground rules:</b> "One person talks at a time. No put-downs. We're finding a fix, not a winner."</li>
<li><b>Each says what happened and what they want.</b> Repeat it back simply: "So you want a turn on the beanbag."</li>
<li><b>Help each understand the other:</b> "What does {small} want? Why does it matter to them?"</li>
<li><b>Ask them for fixes.</b> Help them pick one that works for both: turns (use the turn timer), swap, do it together, do something else. Check back later.</li>
</ol>
<p>Small disputes: point them to <b>Sort it out</b> on the House first. With a 5-year-old involved, stay close. Young pairs do better with a grown-up nearby than left to it.</p>` },
  { id: 'praise', e: '💬', title: 'Praise that helps (and why there are no points)', html: `
<ul>
<li><b>Describe what they did:</b> "You kept going when the tower fell down." "You let {small} go first without being asked."</li>
<li><b>Praise effort, strategy and kindness</b>, not being clever or "the best".</li>
<li><b>Never compare siblings:</b> not even kindly ("You're better at this than your brother").</li>
<li><b>Surprise celebrations are fine</b> (an end-of-summer look-back night). <b>Promised prizes for things they already enjoy are not</b>: expected, tangible rewards tend to reduce children's own interest in reading, play and making things (Deci, Koestner &amp; Ryan, 1999), and paying toddlers for helping made them help less (Warneken &amp; Tomasello, 2008).</li>
<li><b>Screens are never earned or taken away for unrelated behaviour.</b> Using screens as a reward or punishment is linked to more screen time (Tang et al., 2018).</li>
<li><b>Brave Tastes:</b> stamps are for <i>trying</i>, never for finishing. Don't trade dessert for vegetables. It can take many tastes before a child likes a new food.</li>
</ul>` },
  { id: 'fair', e: '⚖️', title: 'Fair isn\'t the same', html: `
<p>Children accept different treatment as fair when it's explained by age or need (Kowal &amp; Kramer, 1997). Unexplained differences are what cause trouble.</p>
<ul>
<li>Say the reason out loud: "{big}'s bedtime is later because they're {bigAge}. When you're {bigAge}, yours will be too."</li>
<li>The House shows age reasons on bedtime and on together cards ("little kid shoots from the close line").</li>
<li><b>Today's Picker</b> alternates by date, so there's nothing to keep score of. Outing days count too.</li>
<li>Give the older child status that isn't babysitting: the reader, the designer, the scribe. Never make them responsible for the little ones.</li>
</ul>` },
  { id: 'safety', e: '🛟', title: 'Sydney summer safety', html: `
<ul>
<li><b>Water:</b> under-5s stay within arm's reach of an adult around water, with your full attention. Most toddler drownings happen when a carer's attention is split (Royal Life Saving, Keep Watch). Tip out buckets, tubs and paddling pools straight after use. Sundial hides water cards while "I'm working" is on.</li>
<li><b>Sun:</b> in NSW, UV is 3 or more for at least 10 months of the year, and it peaks in the middle of the day. Hat, SPF50+ sunscreen, shade, sunnies (Cancer Council).</li>
<li><b>Heat:</b> young children overheat more easily. On hot days, stay inside in the hottest part of the day, offer drinks often, and never leave a child in a car (NSW Health).</li>
<li><b>Small parts:</b> anything smaller than a 50c coin is a choking hazard for {baby}. Button batteries and magnets are an emergency if swallowed. Go to hospital straight away. Poisons Information: <b>13 11 26</b>. Emergency: <b>000</b>.</li>
<li><b>Storms:</b> when thunder roars, go indoors. No water play in a storm.</li>
</ul>` },
  { id: 'how', e: '🧭', title: 'How Sundial works (2 minutes a day)', html: `
<ul>
<li><b>Morning (30 seconds):</b> Grown-ups ▸ Today. Pick the day (Home or Cosy), the weather, and switch on "I'm working" if you need to.</li>
<li><b>During the day:</b> tap <b>Bub asleep</b> / <b>Bub awake</b>. Going out? Tap <b>Out &amp; About</b> or <b>Beach</b>, then <b>We're home</b>. Running late? <b>+30 min</b>.</li>
<li><b>Forgot?</b> It still works: it remembers yesterday's settings and moves along by the usual times.</li>
<li><b>Changing a rule or answer:</b> do it together, on the House, ideally with the kids watching. That's the habit that keeps both of you consistent.</li>
<li><b>Backup:</b> Grown-ups ▸ Family ▸ Save a backup, once a week. That same file copies everything to another phone or tablet.</li>
</ul>` }
];
