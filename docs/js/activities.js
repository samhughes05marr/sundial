/* Sundial activity deck.
 *
 * Every activity uses things a normal home already has (anything else is marked "optional").
 *
 * Fields
 *  id      unique id
 *  t       title
 *  e       picture (emoji)
 *  age     [youngest, oldest] it suits
 *  who     'solo' (one child) | 'together' (needs both) | 'either'
 *  min     roughly how many minutes
 *  mess    0 none | 1 a little | 2 messy
 *  energy  'calm' | 'busy' (moving about) | 'active' (running, jumping)
 *  place   'in' | 'out' | 'either' | 'beach'
 *  help    0 kids can do it alone | 1 a grown-up sets it up / does one step | 2 a grown-up stays and watches
 *  quiet   true if it is OK while Bub is asleep
 *  kind    move | make | pretend | think | nature | kitchen | help | game | story
 *  hot     true if it suits the middle of a hot day (indoors, or water play in shade)
 *  wet     true if it suits a rainy day (indoors, or rain play)
 *  travel  true if it needs nothing at all (car, queues, outings)
 *  bubUp   true if it only makes sense while Bub is awake
 *  flags   safety notes (see SD_FLAGS in content.js)
 *  need    what you need
 *  steps   [picture, words]
 *  harder  an extra challenge for an older child
 *  roles   how two children of different ages share it
 */
window.SD_ACTIVITIES = [

  /* ---------- Moving & outdoors ---------- */
  { id: 'obstacle', t: 'Backyard obstacle course', e: '🏃', age: [4, 10], who: 'either', min: 30, mess: 0, energy: 'active', place: 'out', help: 0, quiet: false, kind: 'move', flags: ['sun'],
    need: ['🪑 Chairs or stools', '🛋️ Cushions', '🧺 A washing basket', '🪢 A rope, skipping rope or (dry) hose'],
    steps: [['🧱', 'Make 6 stations: jump over, crawl under, hop around, throw into, balance along, spin around.'], ['🏁', 'Mark a start and a finish with two shoes.'], ['⏱️', 'Do a run. Then try to beat your OWN time.'], ['🔁', 'Change one station and go again.']],
    harder: 'Design two versions: an easy one for a little kid and a tricky one for you.',
    roles: 'Big kid: designs the course and shouts "Go!". Little kid: is the first tester.' },

  { id: 'waterpaint', t: 'Paint with water', e: '🖌️', age: [3, 8], who: 'either', min: 20, mess: 0, energy: 'busy', place: 'out', help: 1, quiet: true, kind: 'make', flags: ['bucket', 'sun'],
    need: ['🪣 A bucket or ice-cream tub of water', '🖌️ Paintbrushes, a sponge or an old pastry brush'],
    steps: [['🪣', 'Fill a small bucket with water.'], ['🖌️', 'Paint the fence, the pavers, the bricks — anything!'], ['☀️', 'Watch your painting disappear in the sun.'], ['🔤', 'Paint letters, a giant face or a racetrack.']],
    harder: 'Write a secret message and see if someone can read it before it dries.' },

  { id: 'treasure', t: 'Treasure map hunt', e: '🗺️', age: [4, 10], who: 'together', min: 30, mess: 0, energy: 'busy', place: 'either', help: 0, quiet: true, kind: 'game', wet: true, hot: true, flags: [],
    need: ['📄 Paper', '✏️ Pencil or crayons', '🧸 A small toy to be the treasure'],
    steps: [['🙈', 'One person hides the treasure while the other waits with eyes shut.'], ['✏️', 'The hider draws a map with an X.'], ['🔍', 'The finder follows the map.'], ['🔁', 'Swap jobs!']],
    roles: 'Big kid: hides first and draws the map with pictures (no words). Little kid: finds it, then hides it for the big kid.' },

  { id: 'scavenger', t: 'Backyard scavenger hunt', e: '🔍', age: [3, 9], who: 'either', min: 20, mess: 0, energy: 'busy', place: 'out', help: 0, quiet: true, kind: 'nature', flags: ['sun', 'bite'],
    need: ['🥚 An egg carton or bowl to collect in'],
    steps: [['🍂', 'Find 3 different leaves.'], ['🟡', 'Find something yellow and something round.'], ['🪶', 'Find something soft and something rough.'], ['🌸', 'Find something that smells nice. Bring it to show!']],
    harder: 'Find something for every colour of the rainbow.',
    roles: 'Big kid: reads the list out loud. Little kid: is the chief finder.' },

  { id: 'bugsafari', t: 'Bug safari', e: '🐞', age: [4, 10], who: 'either', min: 20, mess: 0, energy: 'calm', place: 'out', help: 0, quiet: true, kind: 'nature', flags: ['bite', 'sun'],
    need: ['📄 Paper', '✏️ Pencil', '🔎 Magnifying glass (optional)'],
    steps: [['🪨', 'Look under leaves, on bark and near flowers. Gently lift a pot or a rock and put it back.'], ['👀', 'Find 5 different minibeasts. Look, don\'t touch.'], ['✏️', 'Draw each one. How many legs?'], ['🏷️', 'Give your favourite a name.']],
    harder: 'Make a field guide: one page per bug, with where you found it.' },

  { id: 'shadow', t: 'Shadow tracing', e: '👤', age: [4, 10], who: 'together', min: 15, mess: 0, energy: 'calm', place: 'out', help: 0, quiet: true, kind: 'nature', flags: ['sun'],
    need: ['🖍️ Chalk (or sticks and stones on grass)'],
    steps: [['🧍', 'Stand still in a funny pose.'], ['🖍️', 'Your partner traces around your shadow.'], ['🔁', 'Swap!'], ['🕐', 'Come back later: has your shadow moved?']],
    harder: 'Trace a stick\'s shadow every hour. Can you make a sundial?' },

  { id: 'sprinkler', t: 'Hose & sprinkler games', e: '💦', age: [2, 10], who: 'either', min: 30, mess: 1, energy: 'active', place: 'out', help: 2, quiet: false, kind: 'move', hot: true, flags: ['water', 'sun'],
    need: ['🚿 Hose or sprinkler', '🩱 Swimmers', '🧴 Sunscreen'],
    steps: [['💦', 'Run through the sprinkler.'], ['🐍', 'Jump the snake: a grown-up wiggles the hose low, you jump over.'], ['🤸', 'Hose limbo: how low can you go?'], ['🪴', 'Finish by watering the garden.']],
    roles: 'Big kid: invents the next game. Little kid: chooses who gets sprayed next.' },

  { id: 'iceexcavation', t: 'Ice rescue', e: '🧊', age: [3, 10], who: 'either', min: 30, mess: 1, energy: 'calm', place: 'either', help: 1, quiet: true, kind: 'nature', hot: true, wet: true, flags: ['small', 'bucket'],
    need: ['🧊 Small toys frozen in a tub of water (freeze it the night before)', '🥄 Spoons', '🧂 Salt', '🫗 A cup of warm water'],
    steps: [['❄️', 'No ice block ready? Freeze one now for tomorrow and pick another card.'], ['🧂', 'Sprinkle salt on the ice. What happens?'], ['🫗', 'Drip warm water to melt a path.'], ['🦖', 'Rescue every toy!']],
    harder: 'Test which melts ice fastest: salt, warm water or sun. Guess first.' },

  { id: 'bubbles', t: 'Homemade bubbles', e: '🫧', age: [3, 10], who: 'either', min: 20, mess: 1, energy: 'busy', place: 'out', help: 1, quiet: false, kind: 'make', flags: ['eyes', 'sun'],
    need: ['🧴 Dishwashing liquid (2 big spoons)', '🫗 1 cup of water', '🥤 A straw, a bent wire coat-hanger or a cup with the bottom cut out'],
    steps: [['🥄', 'Gently stir 2 big spoons of dishwashing liquid into a cup of water.'], ['⭕', 'Make a wand: bend a pipe cleaner or use a straw.'], ['🫧', 'Dip and blow slowly.'], ['🏆', 'Who can make the biggest bubble? The longest-lasting?']],
    harder: 'Add a spoon of sugar and test if bubbles last longer.' },

  { id: 'mudkitchen', t: 'Mud kitchen café', e: '🥧', age: [3, 8], who: 'together', min: 40, mess: 2, energy: 'busy', place: 'out', help: 1, quiet: false, kind: 'pretend', flags: ['bucket', 'sun'],
    need: ['🍲 Old pots, pans and spoons', '🪣 A little water', '🌿 Dirt, leaves, flowers, sticks'],
    steps: [['🥣', 'Set up your kitchen in a shady spot.'], ['🥧', 'Make mud pies, leaf soup and flower cakes.'], ['📋', 'Make a menu and open the café.'], ['🧼', 'Rinse everything and wash hands after.']],
    roles: 'Big kid: writes the menu and takes orders. Little kid: is the head chef.' },

  { id: 'leafboats', t: 'Leaf boat races', e: '⛵', age: [4, 10], who: 'either', min: 20, mess: 1, energy: 'calm', place: 'out', help: 1, quiet: true, kind: 'nature', hot: true, flags: ['bucket'],
    need: ['🪣 A tub or tray of water', '🍃 Leaves, bark, corks or foil'],
    steps: [['🍃', 'Make a boat from a leaf, bark or a piece of foil.'], ['⛵', 'Add a sail: a leaf on a toothpick or stick.'], ['💨', 'Race: blow your boat across the tub.'], ['🪙', 'Which boat can carry the most pebbles before it sinks?']] },

  { id: 'ballcircuit', t: 'Ball skills circuit', e: '⚽', age: [4, 10], who: 'either', min: 20, mess: 0, energy: 'active', place: 'out', help: 0, quiet: false, kind: 'move', flags: ['sun'],
    need: ['⚽ Any ball', '🪣 A bucket or basket', '👟 Two shoes for a goal'],
    steps: [['🎯', 'Throw 10 times into the bucket.'], ['🏀', 'Bounce and catch 10 times.'], ['🥅', 'Kick 10 times between the shoes.'], ['📈', 'Do it again. Did YOU get better?']],
    harder: 'Do the circuit with your other hand and other foot.' },

  { id: 'animalmoves', t: 'Animal moves', e: '🦘', age: [3, 8], who: 'either', min: 10, mess: 0, energy: 'active', place: 'either', help: 0, quiet: false, kind: 'move', wet: true, hot: true, flags: [],
    need: [],
    steps: [['🦘', 'Hop like a kangaroo to the end and back.'], ['🦀', 'Crab-walk sideways.'], ['🐧', 'Waddle like a penguin.'], ['🐻', 'Bear-crawl, then slither like a snake!']],
    roles: 'Little kid: calls out the animals. Big kid: invents a new animal move.' },

  { id: 'statues', t: 'Freeze dance', e: '💃', age: [3, 10], who: 'together', min: 15, mess: 0, energy: 'active', place: 'in', help: 0, quiet: false, kind: 'move', wet: true, hot: true, flags: [],
    need: ['🎵 Some music (a radio or a grown-up\'s phone)'],
    steps: [['🎵', 'One person is the DJ.'], ['💃', 'Everyone dances while the music plays.'], ['🧊', 'When it stops: FREEZE!'], ['🔁', 'Anyone who wobbles becomes the DJ.']],
    roles: 'Big kid: DJ first. Little kid: chooses the dance style (robot, slow-mo, animal).' },

  { id: 'paperplanes', t: 'Paper plane test flights', e: '✈️', age: [5, 10], who: 'either', min: 30, mess: 0, energy: 'busy', place: 'either', help: 0, quiet: true, kind: 'make', wet: true, hot: true, flags: [],
    need: ['📄 Paper (any)'],
    steps: [['✈️', 'Fold 3 different planes (pointy, wide, and one you invent).'], ['📏', 'Test: which flies furthest? Measure in foot-steps.'], ['🎯', 'Test: which can land in a washing basket?'], ['🏁', 'Give your best plane a name and a number.']],
    harder: 'Add a paperclip to the nose. Does it fly better or worse? Why?',
    roles: 'Big kid: folds and teaches one design. Little kid: decorates and is chief tester.' },

  { id: 'sockball', t: 'Sock basketball', e: '🧦', age: [3, 10], who: 'either', min: 15, mess: 0, energy: 'busy', place: 'in', help: 0, quiet: true, kind: 'game', wet: true, hot: true, flags: [],
    need: ['🧦 Clean socks rolled into balls', '🧺 A washing basket'],
    steps: [['🧦', 'Roll 10 pairs of socks into balls.'], ['🧺', 'Put the basket against a wall.'], ['📏', 'Make 3 lines: close, middle, far.'], ['🏀', 'Score 1, 2 or 3 points. Then put the socks away!']],
    roles: 'Little kid shoots from the close line, big kid from the far line. Fair isn\'t the same!' },

  { id: 'frisbeegolf', t: 'Paper-plate golf', e: '🥏', age: [4, 10], who: 'either', min: 20, mess: 0, energy: 'busy', place: 'either', help: 0, quiet: true, kind: 'game', wet: true, hot: true, flags: [],
    need: ['🍽️ A few paper plates (or cardboard circles)', '🧺 Baskets, buckets or boxes as "holes"'],
    steps: [['🧺', 'Put 5 "holes" around the room or yard.'], ['🥏', 'Throw your plate toward hole 1.'], ['🔢', 'Count your throws until it lands in.'], ['⛳', 'Fewest throws wins. Try to beat your own score.']] },

  { id: 'relay', t: 'Spoon relay races', e: '🥄', age: [4, 10], who: 'together', min: 20, mess: 0, energy: 'active', place: 'out', help: 0, quiet: false, kind: 'move', flags: ['sun'],
    need: ['🥄 2 big spoons', '🥔 2 potatoes, lemons or balls', '🛏️ Pillowcases (for sack races)'],
    steps: [['🏁', 'Mark a start and a turning point.'], ['🥄', 'Carry the potato on the spoon there and back. Drop it? Start again from that spot.'], ['🛏️', 'Sack race: jump inside a pillowcase.'], ['🦀', 'Invent your own race.']],
    roles: 'Big kid: carries the spoon in the "wrong" hand. Little kid: gets a head start.' },

  { id: 'chalktown', t: 'Chalk town', e: '🏘️', age: [3, 9], who: 'together', min: 30, mess: 1, energy: 'busy', place: 'out', help: 0, quiet: true, kind: 'pretend', flags: ['sun'],
    need: ['🖍️ Chalk (or masking tape)', '🚗 Toy cars, scooter or bike'],
    steps: [['🛣️', 'Draw roads, a roundabout and car parks on the pavers.'], ['🏠', 'Add houses, a shop, a beach and a car wash.'], ['🛑', 'Add stop signs and a pedestrian crossing.'], ['🚗', 'Drive around your town!']],
    roles: 'Big kid: draws the roads and signs. Little kid: draws the shops and decides the rules.' },

  { id: 'hopscotch', t: 'Hopscotch & long jump', e: '🦶', age: [4, 10], who: 'either', min: 20, mess: 0, energy: 'active', place: 'out', help: 0, quiet: false, kind: 'move', flags: ['sun'],
    need: ['🖍️ Chalk or masking tape', '🪨 A small flat stone'],
    steps: [['🔢', 'Draw a hopscotch grid with numbers 1 to 10.'], ['🪨', 'Throw the stone onto a square. Hop over it and back.'], ['📏', 'Long jump: mark your best jump with chalk.'], ['🔁', 'Can you beat your own mark?']] },

  { id: 'puddles', t: 'Puddle jumping', e: '🌧️', age: [2, 10], who: 'either', min: 20, mess: 2, energy: 'active', place: 'out', help: 1, quiet: false, kind: 'move', wet: true, onlyWet: true, flags: ['storm'],
    need: ['🥾 Gumboots or bare feet', '🧥 Old clothes', '🏖️ A towel by the door'],
    steps: [['⚡', 'Check: no thunder, no lightning. Ask a grown-up.'], ['💦', 'Find the biggest puddle.'], ['🦘', 'Who makes the biggest splash?'], ['🧺', 'Wet clothes straight in the laundry basket.']] },

  { id: 'raingauge', t: 'Rain gauge', e: '🫙', age: [5, 10], who: 'either', min: 10, mess: 0, energy: 'calm', place: 'either', help: 0, quiet: true, kind: 'nature', wet: true, onlyWet: true, flags: [],
    need: ['🫙 A clear jar with straight sides', '📏 A ruler or a strip of tape with lines', '✏️ Paper'],
    steps: [['📏', 'Stick a strip of tape up the jar and mark every centimetre.'], ['🌧️', 'Put the jar outside in the open.'], ['🕐', 'Check it after Lunch and after Quiet Time.'], ['📊', 'Draw a chart: how much rain fell?']] },

  { id: 'stormwatch', t: 'Storm watch: flash to boom', e: '⛈️', age: [4, 10], who: 'together', min: 15, mess: 0, energy: 'calm', place: 'in', help: 0, quiet: true, kind: 'nature', wet: true, onlyStorm: true, flags: ['storm'],
    need: ['🪟 A window to watch from (inside!)'],
    steps: [['🪟', 'Sit by a window — inside.'], ['⚡', 'When you see lightning, shout "FLASH!"'], ['🔢', 'Count slowly until you hear thunder: one-hippopotamus, two-hippopotamus...'], ['🧮', 'Divide by 3: that\'s how many kilometres away the storm is. Is it coming or going?']],
    roles: 'Little kid: shouts "Flash!". Big kid: counts and does the dividing.' },

  { id: 'garden', t: 'Garden helper', e: '🪴', age: [4, 10], who: 'either', min: 20, mess: 1, energy: 'busy', place: 'out', help: 1, quiet: true, kind: 'help', flags: ['sun', 'bite'],
    need: ['🚿 A watering can or the hose', '🧤 Gloves (optional)'],
    steps: [['💧', 'Water the pots and thirsty plants (best early or late, not midday).'], ['🌿', 'Ask a grown-up which weeds to pull. Pull 10.'], ['🐌', 'Snail patrol: move snails off the veggies.'], ['🌸', 'Pick one flower or leaf to put in a cup inside.']] },

  { id: 'bikewash', t: 'Bike & scooter wash', e: '🚲', age: [4, 10], who: 'together', min: 30, mess: 1, energy: 'busy', place: 'out', help: 1, quiet: false, kind: 'help', hot: true, flags: ['bucket', 'sun'],
    need: ['🪣 A bucket of soapy water', '🧽 Sponges or old cloths', '🚿 Hose for rinsing'],
    steps: [['🚲', 'Line up the bikes, scooters and toy cars.'], ['🧽', 'Scrub them with soapy water.'], ['🚿', 'Rinse (a grown-up turns on the hose).'], ['☀️', 'Let them dry in the sun. Tip the bucket out.']],
    roles: 'Big kid: runs the car wash and takes "payment" (high-fives). Little kid: chief scrubber.' },

  { id: 'lava', t: 'The floor is lava', e: '🌋', age: [3, 10], who: 'either', min: 15, mess: 1, energy: 'active', place: 'in', help: 0, quiet: false, kind: 'move', wet: true, hot: true, flags: [],
    need: ['🛋️ Cushions and pillows', '🧺 Towels, mats or newspaper as stepping stones'],
    steps: [['🛋️', 'Lay cushions and towels across the room as stepping stones.'], ['🌋', 'Shout: "The floor is lava!"'], ['🦶', 'Cross the room without touching the floor. No climbing on shelves or tables.'], ['🧹', 'Put the cushions back when you\'re done.']] },

  { id: 'playground', t: 'Playground challenge', e: '🛝', age: [3, 10], who: 'either', min: 30, mess: 0, energy: 'active', place: 'out', help: 0, quiet: false, kind: 'move', trip: true, flags: ['sun'],
    need: ['🛝 A playground', '💧 Water bottle'],
    steps: [['🧗', 'Can you get from one end to the other without touching the ground?'], ['🔢', 'Count the monkey bars you can do. Try for one more.'], ['🕵️', 'Invent a game with a rule nobody has thought of.'], ['💧', 'Drink stop in the shade!']] },

  /* ---------- Making & building (lots are good while Bub sleeps) ---------- */
  { id: 'blanketfort', t: 'Blanket fort', e: '🏰', age: [3, 10], who: 'together', min: 30, mess: 1, energy: 'busy', place: 'in', help: 0, quiet: true, kind: 'make', wet: true, hot: true, flags: [],
    need: ['🛏️ Sheets and blankets', '🪑 Chairs', '🧷 Pegs or clips', '🛋️ Cushions'],
    steps: [['🪑', 'Put two chairs back-to-back with a gap.'], ['🛏️', 'Throw a sheet over and peg it on.'], ['🛋️', 'Cushions on the floor. Add a torch and books.'], ['🪧', 'Make a sign with the fort\'s name and the password.']],
    roles: 'Big kid: engineer (keeps it standing). Little kid: decorator and password-keeper.' },

  { id: 'taperoad', t: 'Masking-tape road', e: '🚗', age: [3, 7], who: 'either', min: 30, mess: 0, energy: 'calm', place: 'in', help: 1, quiet: true, kind: 'pretend', wet: true, hot: true, flags: [],
    need: ['📏 Masking tape or painter\'s tape (ask where it\'s OK to stick it)', '🚗 Toy cars'],
    steps: [['📏', 'Stick tape on the floor to make roads.'], ['🔄', 'Add a roundabout, a bridge (a book) and a car park.'], ['🏠', 'Use blocks or boxes for houses and shops.'], ['🚗', 'Drive! Then peel up the tape and roll it into a ball.']] },

  { id: 'sockpuppet', t: 'Sock puppet show', e: '🧦', age: [3, 10], who: 'either', min: 30, mess: 1, energy: 'calm', place: 'in', help: 0, quiet: true, kind: 'pretend', wet: true, hot: true, flags: [],
    need: ['🧦 An old sock', '🖊️ Markers, or paper and tape for eyes', '🛏️ A table and a sheet for a stage'],
    steps: [['🧦', 'Put the sock on your hand. Draw or stick on eyes and a mouth.'], ['🎭', 'Give your puppet a name and a voice.'], ['🛏️', 'Drape a sheet over a table: that\'s the stage.'], ['🎟️', 'Put on a show (whisper version if Bub is asleep).']],
    roles: 'Big kid: writes the story. Little kid: does the voices.' },

  { id: 'comic', t: 'Make a comic strip', e: '💬', age: [6, 12], who: 'solo', min: 30, mess: 0, energy: 'calm', place: 'in', help: 0, quiet: true, kind: 'story', wet: true, hot: true, flags: [],
    need: ['📄 A sheet of paper', '✏️ Pencil and colours'],
    steps: [['📄', 'Fold the paper into 6 boxes.'], ['🦸', 'Hero idea: you as a superhero, or the dog on holiday.'], ['💬', 'Draw one moment per box. Add speech bubbles.'], ['💥', 'Add sound words: KABOOM! SPLASH!']],
    harder: 'Make it a series: Episode 2 tomorrow.' },

  { id: 'letter', t: 'Letter to someone far away', e: '💌', age: [4, 10], who: 'either', min: 20, mess: 0, energy: 'calm', place: 'in', help: 0, quiet: true, kind: 'story', wet: true, hot: true, flags: [],
    need: ['📄 Paper', '✏️ Pencils', '✉️ An envelope (or fold the paper)'],
    steps: [['🧓', 'Pick someone: a grandparent, cousin, friend or teacher.'], ['🎨', 'Draw a picture of your holidays so far.'], ['✍️', 'Write (or say, and someone writes) 3 things you did.'], ['📮', 'Ask a grown-up for the address and a stamp.']],
    roles: 'Little kid: tells the news and draws. Big kid: writes it down neatly.' },

  { id: 'minibook', t: 'Make your own book', e: '📖', age: [4, 10], who: 'either', min: 40, mess: 0, energy: 'calm', place: 'in', help: 0, quiet: true, kind: 'story', wet: true, hot: true, flags: [],
    need: ['📄 3 sheets of paper', '📎 Stapler or tape', '✏️ Pencils'],
    steps: [['📄', 'Fold 3 sheets in half and staple along the fold.'], ['💡', 'Choose a story: "The Day the Wombat Went to the Beach".'], ['🎨', 'One picture and one sentence per page.'], ['📚', 'Make a cover with the title and your name. Add it to the bookshelf!']],
    roles: 'Little kid: tells the story and draws. Big kid: writes the words.' },

  { id: 'housemap', t: 'Map of our house', e: '🧭', age: [6, 10], who: 'solo', min: 30, mess: 0, energy: 'calm', place: 'in', help: 0, quiet: true, kind: 'think', wet: true, hot: true, flags: [],
    need: ['📄 Paper', '✏️ Pencil and colours'],
    steps: [['🦅', 'Imagine you\'re a bird looking down on the house.'], ['🏠', 'Draw every room as a box. Add doors and windows.'], ['🛋️', 'Add beds, the table, the couch.'], ['❌', 'Mark a secret spot with an X and hide a note there for someone.']] },

  { id: 'chatterbox', t: 'Paper fortune teller', e: '🔮', age: [6, 10], who: 'either', min: 20, mess: 0, energy: 'calm', place: 'in', help: 0, quiet: true, kind: 'make', wet: true, hot: true, flags: [],
    need: ['📄 A square of paper (fold a corner of A4 and cut off the strip)', '✏️ Pencils'],
    steps: [['📐', 'Fold corners to the middle, flip, and fold corners to the middle again.'], ['🎨', 'Colour the 4 outside flaps. Number the 8 inside triangles.'], ['📝', 'Write silly fortunes under the flaps: "You will meet a dancing kangaroo."'], ['🤲', 'Play: pick a colour, spell it, pick a number, read the fortune.']],
    roles: 'Big kid: folds and writes the fortunes. Little kid: picks colours and numbers.' },

  { id: 'cardgames', t: 'Card games: Snap, Go Fish, Memory', e: '🃏', age: [4, 10], who: 'together', min: 20, mess: 0, energy: 'calm', place: 'either', help: 0, quiet: true, kind: 'game', wet: true, hot: true, flags: [],
    need: ['🃏 A pack of cards (or draw 10 matching pairs on paper squares)'],
    steps: [['🧠', 'Memory: lay cards face down, turn over two, keep pairs.'], ['🐟', 'Go Fish: "Have you got any 7s?"'], ['👋', 'Snap: be first to slap matching cards. Gentle hands!'], ['🔁', 'Loser picks the next game.']],
    roles: 'Little kids are often better at Memory than big kids. Big kid shuffles and explains the rules.' },

  { id: 'buildchallenge', t: 'Build challenge cards', e: '🧱', age: [5, 10], who: 'either', min: 30, mess: 0, energy: 'calm', place: 'in', help: 0, quiet: true, kind: 'make', wet: true, hot: true, flags: ['small'],
    need: ['🧱 Lego, blocks or anything stackable'],
    steps: [['🎲', 'Pick a challenge: a boat, a house for a toy, a car with 4 wheels, a bridge between two books.'], ['⏱️', '10 minutes on the House timer.'], ['🎤', 'Explain your build to someone.'], ['🧺', 'Small pieces back in the box, up high.']],
    harder: 'Your car must roll off a book ramp and keep going for one metre.' },

  { id: 'coloursort', t: 'Colour sort rainbow', e: '🌈', age: [3, 6], who: 'solo', min: 15, mess: 0, energy: 'calm', place: 'in', help: 0, quiet: true, kind: 'think', wet: true, hot: true, flags: [],
    need: ['🥣 6 bowls or cups', '🧸 Toys, pegs, blocks or pencils (big ones)'],
    steps: [['🥣', 'Put out 6 bowls.'], ['🔴', 'Put all the red things in one bowl. Then blue, yellow, green...'], ['🌈', 'Make a rainbow line across the floor.'], ['🧺', 'Put it all back.']] },

  { id: 'marblerun', t: 'Cardboard tube run', e: '🌀', age: [5, 10], who: 'either', min: 45, mess: 1, energy: 'busy', place: 'in', help: 0, quiet: true, kind: 'make', wet: true, hot: true, flags: ['small'],
    need: ['🧻 Toilet rolls and paper-towel tubes', '📏 Masking tape', '✂️ Scissors', '⚪ A pom-pom, scrunched foil ball or marble'],
    steps: [['✂️', 'Cut some tubes in half the long way to make slides.'], ['📏', 'Tape them down a door or a wall in a zig-zag.'], ['⚪', 'Drop the ball in at the top.'], ['🔧', 'Fix the bits where it falls off. Add a loop or a jump!']],
    harder: 'Make it take exactly 5 seconds from top to bottom.',
    roles: 'Big kid: cuts and tapes. Little kid: tests and shouts where it falls out.' },

  { id: 'secretcode', t: 'Invent a secret code', e: '🔐', age: [7, 12], who: 'solo', min: 20, mess: 0, energy: 'calm', place: 'either', help: 0, quiet: true, kind: 'think', wet: true, hot: true, flags: [],
    need: ['📄 Paper', '✏️ Pencil'],
    steps: [['🔤', 'Make a key: A=1, B=2... or a symbol for every letter.'], ['✍️', 'Write a secret message.'], ['🕵️', 'Give the key to someone and see if they can crack it.'], ['🖼️', 'For a little kid: make a picture code (🍎 = "let\'s play").']] },

  { id: 'boardgame', t: 'Design a board game', e: '🎲', age: [5, 10], who: 'together', min: 45, mess: 0, energy: 'calm', place: 'in', help: 0, quiet: true, kind: 'make', wet: true, hot: true, flags: ['small'],
    need: ['📦 A cereal box (opened flat)', '✏️ Pencils', '🔘 Bottle tops or coins as counters', '🎲 A dice (or make a spinner)'],
    steps: [['🐍', 'Draw a path of 30 squares from START to FINISH.'], ['⭐', 'Add special squares: "Slide back 2", "Jump ahead 3", "Do 5 star jumps".'], ['🎨', 'Decorate it with a theme: beach, jungle, space.'], ['🎲', 'Play it! Then change a rule to make it better.']],
    roles: 'Big kid: writes the special squares. Little kid: decorates and plays first.' },

  { id: 'playdough', t: 'Make playdough', e: '🟣', age: [3, 10], who: 'either', min: 30, mess: 1, energy: 'calm', place: 'in', help: 1, quiet: true, kind: 'make', wet: true, hot: true, flags: ['salt'],
    need: ['🌾 1 cup plain flour', '🧂 ½ cup salt', '💧 ½ cup water', '🫒 1 tablespoon oil', '🎨 Food colouring (optional)'],
    steps: [['🥣', 'Mix flour and salt in a bowl.'], ['💧', 'Add the oil and water slowly, stirring.'], ['👐', 'Squish and knead until smooth. Too sticky? Add flour.'], ['🐢', 'Make animals, food, a whole beach. Store it in a container.']] },

  { id: 'clouddough', t: 'Cloud dough', e: '☁️', age: [3, 8], who: 'either', min: 30, mess: 2, energy: 'calm', place: 'in', help: 1, quiet: true, kind: 'make', wet: true, hot: true, flags: [],
    need: ['🌾 2 cups plain flour', '🫒 ¼ cup cooking oil', '🍱 A tray or big container', '🥄 Cups and spoons'],
    steps: [['🍱', 'Tip the flour into the tray.'], ['🫒', 'Add the oil and rub it in with your fingers.'], ['🏰', 'It squishes like wet sand: make castles with cups.'], ['🧹', 'Play over the tray, then sweep up.']] },

  { id: 'collage', t: 'Junk-mail collage', e: '✂️', age: [4, 10], who: 'either', min: 30, mess: 1, energy: 'calm', place: 'in', help: 0, quiet: true, kind: 'make', wet: true, hot: true, flags: [],
    need: ['📰 Catalogues or junk mail', '✂️ Scissors', '🧴 Glue stick or tape', '📄 Paper'],
    steps: [['✂️', 'Cut out pictures you like.'], ['🦒', 'Make a silly animal: elephant head, chicken legs, car wheels.'], ['🏝️', 'Or make your dream holiday.'], ['🖼️', 'Give it a title and hang it up.']] },

  { id: 'museum', t: 'Museum of Me', e: '🏛️', age: [4, 10], who: 'either', min: 40, mess: 0, energy: 'calm', place: 'in', help: 0, quiet: true, kind: 'pretend', wet: true, hot: true, flags: [],
    need: ['🧸 6 special things of yours', '📄 Paper for labels', '✏️ Pencils'],
    steps: [['🧸', 'Choose 6 treasures.'], ['🏷️', 'Make a label for each: what it is, and why it\'s special.'], ['🏛️', 'Set up your museum on a table or shelf.'], ['🎟️', 'Open the museum and give a tour!']],
    roles: 'Big kid: writes the labels. Little kid: is the tour guide.' },

  { id: 'measure', t: 'How many hands long?', e: '✋', age: [4, 9], who: 'either', min: 20, mess: 0, energy: 'calm', place: 'in', help: 0, quiet: true, kind: 'think', wet: true, hot: true, flags: [],
    need: ['📄 Paper', '✏️ Pencil'],
    steps: [['🤔', 'Guess: how many of your hands long is the couch?'], ['✋', 'Measure it, hand over hand.'], ['🛏️', 'Measure your bed, the table, the dog (if it stays still).'], ['🦶', 'Now measure with feet. Why are the numbers different?']] },

  { id: 'boxbuild', t: 'Big box rocket', e: '📦', age: [3, 10], who: 'together', min: 60, mess: 1, energy: 'busy', place: 'in', help: 1, quiet: true, kind: 'make', wet: true, hot: true, flags: ['sharp'],
    need: ['📦 A big cardboard box', '📏 Tape', '🖊️ Markers', '🍽️ Paper plates for dials or wheels'],
    steps: [['📦', 'Decide: rocket, car, boat or house?'], ['🔪', 'A grown-up cuts any doors or windows.'], ['🎨', 'Add dials, wheels, a number plate.'], ['🚀', 'Blast off! Where are you going?']],
    roles: 'Big kid: builds the controls. Little kid: is the pilot and chooses the destination.' },

  { id: 'shadowpuppets', t: 'Torch shadow theatre', e: '🔦', age: [4, 10], who: 'together', min: 30, mess: 0, energy: 'calm', place: 'in', help: 0, quiet: true, kind: 'pretend', wet: true, hot: true, flags: [],
    need: ['🔦 A torch', '🧱 A blank wall or a sheet', '✂️ Card and straws for puppets (optional)'],
    steps: [['🌑', 'Close the curtains.'], ['🔦', 'Shine the torch at the wall.'], ['🐇', 'Make hand shadows: a bird, a rabbit, a dog.'], ['🎭', 'Make up a shadow story together.']],
    roles: 'Big kid: holds the torch and tells the story. Little kid: makes the animals.' },

  { id: 'bowling', t: 'Bottle bowling', e: '🎳', age: [3, 10], who: 'either', min: 20, mess: 0, energy: 'busy', place: 'either', help: 0, quiet: false, kind: 'game', wet: true, hot: true, flags: [],
    need: ['🍶 6–10 empty plastic bottles', '⚽ A ball'],
    steps: [['🍶', 'Stand the bottles in a triangle.'], ['📏', 'Mark a throwing line.'], ['🎳', 'Roll the ball. How many fall?'], ['🔁', 'Two rolls each. Set them up again for the next person.']] },

  { id: 'yoga', t: 'Animal yoga', e: '🧘', age: [3, 10], who: 'either', min: 15, mess: 0, energy: 'calm', place: 'either', help: 0, quiet: true, kind: 'move', wet: true, hot: true, flags: [],
    need: ['🧺 A towel or mat'],
    steps: [['🌳', 'Tree: stand on one leg, arms up like branches.'], ['🐍', 'Snake: lie on your tummy, push up and hiss.'], ['🐱', 'Cat: on hands and knees, arch your back.'], ['🦋', 'Butterfly: sit, feet together, flap your knees. Hold each for 5 slow breaths.']],
    roles: 'Little kid: picks the animals. Big kid: counts the breaths.' },

  { id: 'audiobook', t: 'Story & draw', e: '🎧', age: [4, 10], who: 'either', min: 30, mess: 0, energy: 'calm', place: 'in', help: 1, quiet: true, kind: 'story', wet: true, hot: true, flags: [],
    need: ['🎧 A story on a speaker or the radio (a grown-up starts it, screen face-down)', '📄 Paper', '✏️ Pencils'],
    steps: [['🎧', 'Get comfy and listen to a story.'], ['✏️', 'Draw while you listen.'], ['🖼️', 'Draw your favourite part.'], ['🗣️', 'Tell someone what happened.']] },

  { id: 'storytogether', t: 'Write a story together', e: '📝', age: [5, 10], who: 'together', min: 30, mess: 0, energy: 'calm', place: 'in', help: 0, quiet: true, kind: 'story', wet: true, hot: true, flags: [],
    need: ['📄 Paper', '✏️ Pencils'],
    steps: [['🗣️', 'Little kid tells the story: who, where, what goes wrong.'], ['✍️', 'Big kid writes it down, word for word.'], ['🎨', 'Both draw the pictures.'], ['🍽️', 'Read it to the family at dinner.']],
    roles: 'Little kid: author. Big kid: scribe and illustrator.' },

  { id: 'soundhunt', t: 'Sound hunt', e: '👂', age: [4, 10], who: 'either', min: 10, mess: 0, energy: 'calm', place: 'either', help: 0, quiet: true, kind: 'nature', wet: true, hot: true, flags: [],
    need: ['📄 Paper and pencil (optional)'],
    steps: [['🤫', 'Sit very still and close your eyes.'], ['⏱️', 'Listen for 2 minutes.'], ['✏️', 'Draw or list every sound: a bird, a car, the fridge...'], ['🌳', 'Now try it outside. Which place was louder?']] },

  { id: 'postoffice', t: 'Family post office', e: '📮', age: [4, 10], who: 'together', min: 30, mess: 0, energy: 'calm', place: 'in', help: 0, quiet: true, kind: 'pretend', wet: true, hot: true, flags: [],
    need: ['📦 A shoebox', '✂️ Scissors', '📄 Paper', '✏️ Pencils'],
    steps: [['📦', 'Cut a slot in the shoebox lid: that\'s the post box.'], ['💌', 'Write or draw letters to everyone in the family.'], ['🖼️', 'Draw stamps on them.'], ['🚲', 'Deliver the mail at afternoon tea!']],
    roles: 'Big kid: postmaster (sorts the mail). Little kid: postie (delivers it).' },

  { id: 'restaurant', t: 'Family restaurant', e: '🍽️', age: [4, 10], who: 'together', min: 30, mess: 1, energy: 'busy', place: 'in', help: 1, quiet: false, kind: 'pretend', flags: [],
    need: ['📄 Paper for menus', '🍎 Real afternoon tea food (a grown-up says what)', '🧺 A tea towel over your arm'],
    steps: [['📋', 'Write a menu with drawings and silly prices.'], ['🍽️', 'Set the table with a "reserved" sign.'], ['📝', 'Take everyone\'s order.'], ['🍎', 'Serve afternoon tea and bring "the bill" (a drawing).']],
    roles: 'Big kid: waiter and menu writer. Little kid: chef and greeter.' },

  { id: 'shop', t: 'Corner shop', e: '🛒', age: [4, 9], who: 'together', min: 30, mess: 0, energy: 'calm', place: 'in', help: 0, quiet: true, kind: 'pretend', wet: true, hot: true, flags: [],
    need: ['🥫 Toys or pantry tins to sell', '📄 Paper for price tags and money', '🛍️ A bag'],
    steps: [['🏷️', 'Make price tags: 1 to 10 dollars.'], ['💵', 'Draw paper money.'], ['🛒', 'One person shops, one person is the shopkeeper.'], ['🔁', 'Swap. Put everything back after.']],
    roles: 'Little kid counts the money (great practice). Big kid gives the change.' },

  { id: 'tower', t: 'Tallest tower challenge', e: '🗼', age: [4, 10], who: 'either', min: 20, mess: 0, energy: 'busy', place: 'in', help: 0, quiet: true, kind: 'make', wet: true, hot: true, flags: [],
    need: ['🥤 Plastic cups, blocks, books or toilet rolls'],
    steps: [['⏱️', '10 minutes on the House timer.'], ['🗼', 'Build the tallest tower you can.'], ['📏', 'Measure it against yourself. Taller than your knee? Your shoulder?'], ['🌬️', 'Can it survive a gentle blow?']],
    harder: 'Only 20 pieces allowed. Plan before you build.' },

  { id: 'foil', t: 'Foil sculptures', e: '✨', age: [4, 10], who: 'either', min: 20, mess: 0, energy: 'calm', place: 'in', help: 0, quiet: true, kind: 'make', wet: true, hot: true, flags: [],
    need: ['✨ Some aluminium foil'],
    steps: [['✨', 'Tear off a piece of foil the size of a page.'], ['🦘', 'Squeeze and shape it into an animal.'], ['🏃', 'Make a person in an action pose: running, diving.'], ['👑', 'Make a crown or a ring for someone.']] },

  { id: 'familyanimals', t: 'Our family as animals', e: '🐾', age: [4, 10], who: 'either', min: 20, mess: 0, energy: 'calm', place: 'in', help: 0, quiet: true, kind: 'make', wet: true, hot: true, flags: [],
    need: ['📄 Paper', '✏️ Pencils'],
    steps: [['🤔', 'If everyone in the family was an animal, what would they be?'], ['🐨', 'Draw each person as their animal.'], ['💬', 'Add a speech bubble with something they always say.'], ['🎁', 'Give it to someone as a present.']] },

  { id: 'icepaint', t: 'Ice painting', e: '🎨', age: [3, 10], who: 'either', min: 30, mess: 2, energy: 'calm', place: 'either', help: 1, quiet: true, kind: 'make', hot: true, flags: [],
    need: ['🧊 An ice-cube tray', '🎨 Food colouring or watercolour paint', '🥢 Pegs or pop sticks for handles', '📄 Thick paper'],
    steps: [['💧', 'Fill the tray with water and a drop of colour in each.'], ['🥢', 'Add a peg handle. Freeze for 3 hours (or until tomorrow).'], ['🎨', 'Paint on paper as the ice melts.'], ['☀️', 'Leave the painting in the sun to dry.']] },

  { id: 'gallery', t: 'Hang an art gallery', e: '🖼️', age: [4, 10], who: 'either', min: 20, mess: 0, energy: 'calm', place: 'in', help: 0, quiet: true, kind: 'make', wet: true, hot: true, flags: [],
    need: ['🧵 String or wool', '🧷 Pegs', '🎨 Your drawings'],
    steps: [['🧵', 'Tie string between two chairs or door handles.'], ['🧷', 'Peg up your drawings.'], ['🏷️', 'Make a little label for each: title and artist.'], ['🎟️', 'Invite a grown-up to the opening when they\'re free.']] },

  { id: 'beanjar', t: 'Grow a bean in a jar', e: '🌱', age: [4, 10], who: 'either', min: 15, mess: 0, energy: 'calm', place: 'in', help: 0, quiet: true, kind: 'nature', wet: true, hot: true, flags: ['small'],
    need: ['🫙 A clear jar or cup', '🧻 Paper towel', '🫘 A dried bean, chickpea or lentils from the pantry'],
    steps: [['🧻', 'Scrunch damp paper towel into the jar.'], ['🫘', 'Slide 2 beans between the towel and the glass so you can see them.'], ['🪟', 'Put it on a sunny windowsill. Keep the towel damp.'], ['✏️', 'Draw it every day. When do the roots come?']] },

  { id: 'weatherreport', t: 'TV weather report', e: '🌦️', age: [4, 10], who: 'together', min: 20, mess: 0, energy: 'busy', place: 'in', help: 0, quiet: false, kind: 'pretend', wet: true, hot: true, flags: [],
    need: ['📄 Paper', '✏️ Pencils'],
    steps: [['🗺️', 'Draw a map with suns, clouds and storms.'], ['🌡️', 'Look outside: what\'s the weather really doing?'], ['🎤', 'Present the forecast like on TV: "Tomorrow: a scorcher!"'], ['📺', 'Do the show for the family at dinner.']],
    roles: 'Little kid: weather presenter. Big kid: draws the map and is the camera operator.' },

  { id: 'keepyuppy', t: 'Paper-ball keepy-uppy', e: '🎈', age: [3, 10], who: 'either', min: 10, mess: 0, energy: 'active', place: 'in', help: 0, quiet: false, kind: 'move', wet: true, hot: true, flags: [],
    need: ['📰 A sheet of scrap paper, scrunched into a ball', '🏓 Hands, books or paper-plate bats'],
    steps: [['📰', 'Scrunch a ball of paper.'], ['🖐️', 'Tap it up. How many taps before it drops?'], ['🍽️', 'Now use a paper plate as a bat.'], ['🔁', 'Together: tap it to each other. Count as a team!']] },

  /* ---------- Kitchen (a grown-up does the hot and sharp parts) ---------- */
  { id: 'fruitskewers', t: 'Rainbow fruit sticks', e: '🍓', age: [3, 10], who: 'either', min: 20, mess: 1, energy: 'calm', place: 'in', help: 1, quiet: true, kind: 'kitchen', hot: true, wet: true, flags: ['sharp'],
    need: ['🍉 Soft fruit: banana, melon, grapes (halved), berries', '🥢 Paddle-pop sticks or blunt skewers', '🍽️ A plate'],
    steps: [['🔪', 'A grown-up cuts the fruit (or you cut banana with a butter knife).'], ['🌈', 'Thread fruit in rainbow order.'], ['🍽️', 'Make enough for everyone.'], ['🧊', 'Put them in the fridge for afternoon tea.']] },

  { id: 'icypoles', t: 'Make icy poles', e: '🍧', age: [3, 10], who: 'either', min: 15, mess: 1, energy: 'calm', place: 'in', help: 1, quiet: true, kind: 'kitchen', hot: true, wet: true, flags: [],
    need: ['🧃 Juice, yoghurt or mashed fruit', '🥤 Icy-pole moulds or small cups', '🥄 Spoons or pop sticks for handles'],
    steps: [['🍓', 'Choose a flavour: juice, yoghurt and berries, or mashed mango.'], ['🥤', 'Pour into moulds or cups.'], ['🥄', 'Stand a spoon or stick in each.'], ['❄️', 'Freeze for 4 hours. Tomorrow\'s hot-afternoon treat!']] },

  { id: 'sillyface', t: 'Silly-face afternoon tea', e: '🥪', age: [3, 10], who: 'either', min: 15, mess: 1, energy: 'calm', place: 'in', help: 1, quiet: true, kind: 'kitchen', hot: true, wet: true, flags: ['sharp'],
    need: ['🍞 Bread, crackers or rice cakes', '🥒 Toppings: cucumber, carrot, cheese, sultanas'],
    steps: [['🍞', 'Spread something on the bread or cracker.'], ['🔪', 'A grown-up slices the toppings.'], ['😜', 'Make a face: cucumber eyes, carrot hair, cheese smile.'], ['😋', 'Show someone, then eat it.']] },

  { id: 'lemonade', t: 'Fresh squeezed juice', e: '🍋', age: [4, 10], who: 'either', min: 15, mess: 1, energy: 'calm', place: 'in', help: 1, quiet: false, kind: 'kitchen', hot: true, wet: true, flags: ['sharp'],
    need: ['🍊 Oranges or lemons', '🍋 A juicer (or squeeze by hand)', '💧 Cold water', '🫙 A jug'],
    steps: [['🔪', 'A grown-up cuts the fruit in half.'], ['💪', 'Squeeze every half on the juicer.'], ['💧', 'Lemons: add 4 times as much cold water. Oranges: just add ice.'], ['🥤', 'Pour a glass for everyone.']] },

  { id: 'bananacookies', t: 'Banana oat cookies', e: '🍪', age: [4, 10], who: 'together', min: 30, mess: 1, energy: 'calm', place: 'in', help: 2, quiet: true, kind: 'kitchen', wet: true, flags: ['cook'],
    need: ['🍌 2 ripe bananas', '🥣 1 cup of rolled oats', '🍇 A handful of sultanas (optional)', '🍳 Baking tray and paper'],
    steps: [['🍌', 'Mash the bananas with a fork.'], ['🥣', 'Stir in the oats (and sultanas).'], ['🥄', 'Spoon small blobs onto the tray and flatten them.'], ['🔥', 'A grown-up bakes them at 180°C for about 15 minutes.']],
    roles: 'Big kid: reads the recipe and measures. Little kid: mashes and stirs.' },

  { id: 'wrappizza', t: 'Wrap pizzas for dinner', e: '🍕', age: [3, 10], who: 'either', min: 25, mess: 1, energy: 'calm', place: 'in', help: 2, quiet: false, kind: 'kitchen', wet: true, flags: ['cook'],
    need: ['🫓 Wraps or pita bread', '🍅 Tomato paste', '🧀 Grated cheese', '🌽 Toppings from the fridge'],
    steps: [['🍅', 'Spread tomato paste on a wrap.'], ['🧀', 'Sprinkle cheese.'], ['🌽', 'Add toppings: make a face or a pattern.'], ['🔥', 'A grown-up bakes them until the cheese bubbles.']] },

  /* ---------- Helping (being a Helper, not doing chores for pay) ---------- */
  { id: 'sockmatch', t: 'Sock-matching race', e: '🧦', age: [3, 10], who: 'either', min: 10, mess: 0, energy: 'calm', place: 'in', help: 0, quiet: true, kind: 'help', wet: true, hot: true, flags: [],
    need: ['🧺 The basket of clean socks'],
    steps: [['🧺', 'Tip the clean socks onto the floor.'], ['🧦', 'Find the pairs.'], ['🎯', 'Roll each pair into a ball.'], ['📦', 'Deliver them to the right drawers.']] },

  { id: 'tidyrace', t: 'Beat-the-timer tidy', e: '🧹', age: [3, 10], who: 'either', min: 5, mess: 0, energy: 'busy', place: 'in', help: 0, quiet: true, kind: 'help', wet: true, hot: true, flags: [],
    need: ['⏱️ The House timer'],
    steps: [['⏱️', 'Set the House timer for 5 minutes.'], ['🧸', 'Put back as many things as you can, where they live.'], ['🔢', 'Count how many!'], ['🙌', 'Ta-da: room ready for the next game.']] },

  { id: 'vegprep', t: 'Dinner helper', e: '🥕', age: [4, 10], who: 'either', min: 20, mess: 1, energy: 'calm', place: 'in', help: 1, quiet: false, kind: 'help', wet: true, hot: true, flags: ['sharp'],
    need: ['🥕 Veggies for dinner', '🥬 A colander'],
    steps: [['🧼', 'Wash your hands.'], ['🥬', 'Wash the veggies. Tear the lettuce.'], ['🥕', 'Big kids: use the peeler with a grown-up nearby.'], ['🍽️', 'Set the table and put out the water jug.']] },

  { id: 'bubfun', t: 'Bub\'s entertainer', e: '👶', age: [7, 12], who: 'solo', min: 15, mess: 0, energy: 'calm', place: 'in', help: 1, quiet: false, kind: 'help', bubUp: true, wet: true, hot: true, flags: ['baby'],
    need: ['🥤 Plastic cups or containers', '📚 A board book', '⚽ A soft ball'],
    steps: [['🙈', 'Play peekaboo behind a cushion.'], ['🥤', 'Stack cups for Bub to knock down.'], ['⚽', 'Roll a soft ball back and forth.'], ['🎵', 'Sing a song with actions: Open shut them, Twinkle Twinkle.']] },

  /* ---------- Anywhere games (car, queues, outings — need nothing) ---------- */
  { id: 'ispy', t: 'I spy', e: '👀', age: [3, 10], who: 'together', min: 10, mess: 0, energy: 'calm', place: 'either', help: 0, quiet: true, kind: 'game', travel: true, wet: true, hot: true, flags: [],
    need: [],
    steps: [['👀', 'Choose something you can see. Keep it secret.'], ['🔤', 'Big kids: "I spy with my little eye something beginning with B."'], ['🎨', 'Little kids: "...something that is BLUE."'], ['🔁', 'Whoever guesses goes next.']] },

  { id: 'twentyq', t: '20 questions', e: '🤔', age: [5, 10], who: 'together', min: 10, mess: 0, energy: 'calm', place: 'either', help: 0, quiet: true, kind: 'game', travel: true, wet: true, hot: true, flags: [],
    need: [],
    steps: [['🐨', 'Think of an animal. Keep it secret.'], ['❓', 'Others ask yes-or-no questions: "Does it live in water?"'], ['🔢', 'Count the questions.'], ['🎉', 'Guessed before 20? Swap!']] },

  { id: 'wouldyourather', t: 'Would you rather…?', e: '🤪', age: [4, 10], who: 'together', min: 10, mess: 0, energy: 'calm', place: 'either', help: 0, quiet: true, kind: 'game', travel: true, wet: true, hot: true, flags: [],
    need: [],
    steps: [['🦘', 'Would you rather have a pet kangaroo or a pet penguin?'], ['🍦', '...eat ice cream for every meal or never have ice cream again?'], ['🦈', '...swim with dolphins or fly with eagles?'], ['💭', 'Take turns making up your own. Say WHY!']] },

  { id: 'storychain', t: 'Story chain', e: '🔗', age: [4, 10], who: 'together', min: 10, mess: 0, energy: 'calm', place: 'either', help: 0, quiet: true, kind: 'story', travel: true, wet: true, hot: true, flags: [],
    need: [],
    steps: [['📖', 'Start: "Once upon a time, a wombat found a magic..."'], ['🗣️', 'Next person adds one sentence.'], ['🔁', 'Keep going around.'], ['🎬', 'After 10 turns, someone has to finish it!']] },

  { id: 'alphabethunt', t: 'Alphabet hunt', e: '🔤', age: [6, 10], who: 'either', min: 15, mess: 0, energy: 'calm', place: 'either', help: 0, quiet: true, kind: 'game', travel: true, wet: true, hot: true, flags: [],
    need: [],
    steps: [['🅰️', 'Find a sign or thing starting with A.'], ['🅱️', 'Then B, then C...'], ['🚗', 'In the car: use signs and number plates.'], ['🏁', 'How far can you get? Q and Z are hard!']],
    roles: 'Little kid: hunts for colours instead (something red, something green...).' },

  { id: 'simonsays', t: 'Simon says', e: '🗣️', age: [3, 9], who: 'together', min: 10, mess: 0, energy: 'busy', place: 'either', help: 0, quiet: false, kind: 'game', travel: true, wet: true, hot: true, flags: [],
    need: [],
    steps: [['🗣️', 'One person is Simon.'], ['🙌', '"Simon says touch your nose" — do it!'], ['🚫', '"Touch your toes" without "Simon says" — don\'t move!'], ['🔁', 'Get caught? You\'re the next Simon.']] },

  { id: 'carbingo', t: 'Car window bingo', e: '🚗', age: [3, 10], who: 'either', min: 20, mess: 0, energy: 'calm', place: 'either', help: 0, quiet: true, kind: 'game', trip: true, wet: true, hot: true, flags: [],
    need: [],
    steps: [['🔴', 'Spot a red car.'], ['🐕', 'Spot a dog going for a walk.'], ['🚌', 'Spot a bus or a truck.'], ['🌉', 'Spot a bridge, a flag or a train.'], ['🙌', 'Got them all? Make your own list for the trip home.']] },

  { id: 'colourcount', t: 'Colour count', e: '🎨', age: [3, 8], who: 'either', min: 10, mess: 0, energy: 'calm', place: 'either', help: 0, quiet: true, kind: 'think', travel: true, wet: true, hot: true, flags: [],
    need: [],
    steps: [['🎨', 'Pick a colour.'], ['👀', 'Count everything that colour you can see.'], ['✋', 'Use your fingers. Run out? Start again on the other hand.'], ['🔁', 'Next stop, pick a new colour.']] },

  { id: 'scribblemonster', t: 'Scribble monsters', e: '🖍️', age: [4, 10], who: 'either', min: 15, mess: 0, energy: 'calm', place: 'either', help: 0, quiet: true, kind: 'make', travel: true, wet: true, hot: true, flags: [],
    need: ['✏️ A pen or pencil', '🧻 A napkin, receipt or scrap of paper'],
    steps: [['〰️', 'Do one quick scribble with your eyes shut.'], ['🔄', 'Turn it round. What creature is hiding in it?'], ['👁️', 'Give it eyes, legs and a mouth.'], ['🏷️', 'Name it and tell someone about it.']],
    harder: 'Draw its home, its dinner and its best friend.' },

  { id: 'numberhunt', t: 'Number hunt 1 to 10', e: '🔢', age: [5, 10], who: 'either', min: 15, mess: 0, energy: 'calm', place: 'either', help: 0, quiet: true, kind: 'think', travel: true, wet: true, hot: true, flags: [],
    need: [],
    steps: [['1️⃣', 'Find a 1: on a clock, a book, a sign or a number plate.'], ['2️⃣', 'Then a 2, then a 3...'], ['🔟', 'Can you get to 10 before we get there?'], ['⭐', 'Too easy? Keep going to 20.']] },

  { id: 'fivethings', t: '5, 4, 3, 2, 1', e: '🖐️', age: [4, 10], who: 'either', min: 5, mess: 0, energy: 'calm', place: 'either', help: 0, quiet: true, kind: 'think', travel: true, wet: true, hot: true, flags: [],
    need: [],
    steps: [['👀', 'Find 5 things you can see.'], ['✋', '4 things you can touch.'], ['👂', '3 things you can hear.'], ['👃', '2 things you can smell.'], ['😋', '1 thing you can taste, or your favourite food.']] },

  { id: 'shophelper', t: 'Shopping helper', e: '🛒', age: [4, 10], who: 'either', min: 20, mess: 0, energy: 'busy', place: 'either', help: 0, quiet: false, kind: 'help', trip: true, flags: [],
    need: ['📝 The shopping list'],
    steps: [['📝', 'Ask for 3 things off the list to find.'], ['🔍', 'Find them on the shelves. Check it matches.'], ['🧺', 'Put them gently in the trolley or basket.'], ['💳', 'Help unpack at the checkout.']],
    harder: 'Find the cheapest one of the three brands.' },

  { id: 'guesscount', t: 'Guess and count', e: '🦶', age: [4, 10], who: 'either', min: 5, mess: 0, energy: 'calm', place: 'either', help: 0, quiet: true, kind: 'think', travel: true, wet: true, hot: true, flags: [],
    need: [],
    steps: [['🤔', 'Guess: how many steps to that door, or the car?'], ['🦶', 'Walk there and count out loud.'], ['🎯', 'How close was your guess?'], ['🚦', 'Next: guess how many seconds until the light goes green.']] },

  { id: 'napkinfold', t: 'Napkin folding', e: '🪭', age: [6, 10], who: 'either', min: 10, mess: 0, energy: 'calm', place: 'either', help: 0, quiet: true, kind: 'make', travel: true, wet: true, hot: true, flags: [],
    need: ['🧻 A paper napkin or a sheet of paper'],
    steps: [['🪭', 'Fold it back and forth in a zigzag. Pinch one end: a fan!'], ['⛵', 'Try a boat: fold it in half, then fold the top corners down.'], ['🦢', 'Ask your grown-up if they know another fold.'], ['🎁', 'Give your best one away.']] },

  { id: 'singalong', t: 'Sing-along', e: '🎵', age: [2, 10], who: 'either', min: 10, mess: 0, energy: 'busy', place: 'either', help: 0, quiet: false, kind: 'game', travel: true, wet: true, hot: true, flags: [],
    need: [],
    steps: [['🎵', 'Pick a song everyone knows.'], ['🔊', 'Sing it loud. Then sing it whisper-quiet.'], ['🦖', 'Change the words: Old MacDonald had a... dinosaur?'], ['🎤', 'Take turns choosing the next song.']] },

  /* ---------- Beach day ---------- */
  { id: 'rockpool', t: 'Rockpool ramble', e: '🦀', age: [3, 10], who: 'either', min: 40, mess: 1, energy: 'busy', place: 'beach', help: 2, quiet: false, kind: 'nature', flags: ['rock', 'water', 'sun'],
    need: ['🩴 Shoes you can get wet', '🧢 Hat and sunscreen', '🕐 Low tide (a grown-up checks the time)'],
    steps: [['🧑‍🤝‍🧑', 'Stay with your grown-up and walk slowly.'], ['👀', 'Look for crabs, sea snails, anemones and little fish.'], ['🐙', 'Look, don\'t touch: some rockpool animals sting or bite.'], ['🪨', 'Turn a rock? Put it back exactly how it was.']] },

  { id: 'sandcastle', t: 'Sandcastle city', e: '🏰', age: [3, 10], who: 'together', min: 45, mess: 1, energy: 'busy', place: 'beach', help: 0, quiet: false, kind: 'make', flags: ['sun'],
    need: ['🪣 Bucket and spade (or cups and hands)'],
    steps: [['🏖️', 'Find damp sand near (not in) the water.'], ['🏰', 'Build a castle, then roads, a bridge and a moat.'], ['🐚', 'Decorate with shells and seaweed.'], ['🌊', 'Watch: will the tide reach it?']],
    roles: 'Big kid: engineer of tunnels and bridges. Little kid: chief decorator.' },

  { id: 'beachtreasure', t: 'Beach treasure sort', e: '🐚', age: [3, 10], who: 'either', min: 20, mess: 0, energy: 'calm', place: 'beach', help: 0, quiet: false, kind: 'nature', flags: ['sun'],
    need: ['🪣 A bucket'],
    steps: [['🐚', 'Collect 10 different natural things: shells, stones, seaweed, sea glass.'], ['🌈', 'Sort them by colour, then by size.'], ['🏆', 'Pick the most amazing one.'], ['🌊', 'Leave them on the beach for the next person.']] },

  { id: 'wavejump', t: 'Wave jumping between the flags', e: '🌊', age: [3, 10], who: 'either', min: 20, mess: 0, energy: 'active', place: 'beach', help: 2, quiet: false, kind: 'move', hot: true, flags: ['surf', 'water', 'sun'],
    need: ['🩱 Swimmers and rashie', '🧴 Sunscreen'],
    steps: [['🚩', 'Find the red and yellow flags. Swim only between them.'], ['🧑‍🤝‍🧑', 'Grown-up in the water, close enough to touch.'], ['🌊', 'Jump the little waves at the edge.'], ['🙋', 'Count to 10 between waves. Back on the sand for a drink.']] },

  { id: 'sanddraw', t: 'Giant sand drawings', e: '✏️', age: [4, 10], who: 'either', min: 20, mess: 0, energy: 'busy', place: 'beach', help: 0, quiet: false, kind: 'make', flags: ['sun'],
    need: ['🪵 A stick'],
    steps: [['🪵', 'Find a stick and some smooth wet sand.'], ['🔤', 'Write your name SO big you can\'t see it all from the ground.'], ['🐋', 'Draw a giant sea creature.'], ['🏃', 'Run up the beach and look back at it.']] },

  { id: 'footprints', t: 'Footprint trail', e: '👣', age: [3, 10], who: 'either', min: 15, mess: 0, energy: 'active', place: 'beach', help: 0, quiet: false, kind: 'move', flags: ['sun'],
    need: [],
    steps: [['👣', 'Find smooth wet sand, away from the waves.'], ['🦶', 'Make a trail: tiptoes, big jumps, hops, wiggles.'], ['🦀', 'Add animal tracks: walk sideways like a crab, poke bird feet with your fingers.'], ['👀', 'Can someone follow your trail to the end?']] },

  { id: 'sandbakery', t: 'Sand bakery', e: '🧁', age: [3, 8], who: 'either', min: 20, mess: 1, energy: 'busy', place: 'beach', help: 0, quiet: false, kind: 'pretend', flags: ['sun'],
    need: ['🪣 A bucket and spade', '🥤 A cup or a mould'],
    steps: [['🧁', 'Pack wet sand into a cup and tip it out: a cake!'], ['🐚', 'Decorate it with shells and seaweed.'], ['🛒', 'Open your bakery. What does a cake cost? 3 shells?'], ['🌊', 'Closing time: the waves eat the bakery.']] },

  { id: 'wavecount', t: 'Is the 7th wave biggest?', e: '🌊', age: [4, 10], who: 'either', min: 10, mess: 0, energy: 'calm', place: 'beach', help: 0, quiet: false, kind: 'nature', flags: ['sun'],
    need: ['⛱️ Some shade', '💧 Your water bottle'],
    steps: [['⛱️', 'Sit in the shade on your towel with a drink.'], ['🌊', 'Watch the waves come in. Count them: 1, 2, 3...'], ['7️⃣', 'People say every 7th wave is bigger. Is it true?'], ['🐦', 'Count the birds too. Who wins, waves or birds?']] },

  { id: 'beachcricket', t: 'Beach cricket', e: '🏏', age: [4, 10], who: 'together', min: 30, mess: 0, energy: 'active', place: 'beach', help: 0, quiet: false, kind: 'move', flags: ['sun'],
    need: ['🏏 A bat (or boogie board)', '🎾 A tennis ball', '🪣 A bucket for the stumps'],
    steps: [['🪣', 'The bucket is the stumps.'], ['🏏', 'One bats, everyone else fields.'], ['🎾', 'Bowl underarm for little kids.'], ['🔁', 'Out? Next person bats. Drink break every 2 batters.']] }
];
