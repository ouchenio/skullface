// Skull Face — THE BOYKA PATH. The whole program: training split, stretches, looks, the daily line.
// Content only; the screens live in programui.js.

// ---------- every move, explained ----------
export const MOVE_INFO = {
  pushup: { name: 'Push-up', cat: 'PUSH', why: 'Chest, shoulders and triceps — the armour on the front of you.', steps: ['Hands under shoulders, a little wider.', 'Body one straight plank from heels to head.', 'Lower until your chest is a fist from the floor.', 'Drive the floor away. Lock out, keep the plank.'], cues: ['Squeeze your glutes.', 'Elbows at 45°, not flared.', 'Chest to fist. Every rep.'], mistakes: ['Hips sagging or piked up.', 'Half reps. Half reps make half men.'] },
  squat: { name: 'Goblet squat', cat: 'LEGS', why: 'Legs and hips that carry kicks and absorb the ground.', steps: ['Hold one dumbbell at your chest. Feet shoulder width, toes slightly out.', 'Sit down between your heels, chest proud.', 'Go until thighs pass parallel.', 'Stand by pushing the floor through your whole foot.'], cues: ['Knees track over toes.', 'Chest up, weight on the heels.', 'Slow down, fast up.'], mistakes: ['Heels lifting.', 'Knees caving in.'], swap: 'No dumbbell? Hold a backpack loaded with books.' },
  jumpsquat: { name: 'Jump squat', cat: 'POWER', why: 'Explosive legs. This is where kick speed is born.', steps: ['Feet shoulder width.', 'Dip into a quarter-to-half squat, arms back.', 'Explode up, arms swing high.', 'Land soft, straight into the next rep.'], cues: ['Land quiet like a cat.', 'Every jump is max effort.', 'Arms drive you up.'], mistakes: ['Landing stiff-legged.', 'Going slow. Power is speed.'] },
  pullup: { name: 'Pull-up', cat: 'PULL', why: 'A wide back and strong grip. The V-shape starts here.', steps: ['Hang from the bar, hands a bit wider than shoulders.', 'Pull your shoulder blades down first.', 'Drive elbows to your ribs until chin clears the bar.', 'Lower all the way under control.'], cues: ['Chest to the bar.', 'No swinging.', 'Full hang at the bottom.'], mistakes: ['Kipping and swinging.', 'Stopping halfway down.'], swap: 'Can\'t do one yet? Jump to the top and lower yourself over 5 seconds.' },
  plank: { name: 'Plank', cat: 'CORE', why: 'A core that doesn\'t fold when you get hit or when you kick.', steps: ['Forearms under shoulders.', 'Legs straight, on your toes.', 'Body a straight line — squeeze glutes and abs.', 'Breathe slowly and hold.'], cues: ['Push the floor away.', 'Ribs down.', 'Breathe. Don\'t hold your breath.'], mistakes: ['Hips too high or sagging.', 'Looking up and cranking your neck.'] },
  kneeraise: { name: 'Hanging knee raise', cat: 'CORE', why: 'Lower abs and hip flexors — the engine that lifts your knee for every kick.', steps: ['Hang from the bar, shoulders active.', 'Curl your knees up toward your chest.', 'Tilt the pelvis up at the top.', 'Lower slowly, no swing.'], cues: ['Curl, don\'t just lift.', 'Control the way down.', 'No momentum.'], mistakes: ['Swinging to get the reps.', 'Dropping the legs.'], swap: 'No bar? Lie on your back and do reverse crunches.' },
  row: { name: 'One-arm dumbbell row', cat: 'PULL', why: 'Thick upper back and the posture that comes with it.', eachSide: true, steps: ['Hinge forward, flat back, free hand on your knee or a bench.', 'Let the dumbbell hang under your shoulder.', 'Pull your elbow toward your hip.', 'Lower slowly to a full stretch.'], cues: ['Elbow to the hip.', 'Flat back.', 'Pause at the top.'], mistakes: ['Twisting the torso to cheat.', 'Shrugging the weight up.'], swap: 'No dumbbell? A bag with water bottles works.' },
  rdl: { name: 'Romanian deadlift', cat: 'HINGE', why: 'Hamstrings and glutes — strength AND flexibility for high kicks.', steps: ['Stand tall holding the weight in front.', 'Soft knees, push your hips back.', 'Slide the weight down your legs, back flat.', 'Stop at the hamstring stretch, drive hips forward to stand.'], cues: ['Hips back, not down.', 'Flat back always.', 'Feel the hamstrings load.'], mistakes: ['Rounding the back.', 'Turning it into a squat.'] },
  ohp: { name: 'Overhead press', cat: 'PUSH', why: 'Round shoulders. Broad shoulders change how you look in any shirt.', steps: ['Dumbbells at shoulder height, palms forward.', 'Brace your abs and squeeze glutes.', 'Press straight up until arms lock.', 'Lower back to the shoulders under control.'], cues: ['Ribs down, no lean back.', 'Biceps by your ears at the top.', 'Control the descent.'], mistakes: ['Arching the lower back.', 'Pressing forward instead of up.'] },
  teep: { name: 'Teep (push kick)', cat: 'KICK', why: 'The straight kick that keeps people off you. Boyka\'s range-finder.', eachSide: true, steps: ['Fighting stance, hands up.', 'Lift the knee high — the chamber.', 'Drive the ball of the foot straight forward, hips push through.', 'Re-chamber and step back to stance.'], cues: ['Knee up first.', 'Push with the hips.', 'Hands stay up.'], mistakes: ['Kicking from a straight leg.', 'Dropping the hands.'] },
  roundhouse: { name: 'Roundhouse kick', cat: 'KICK', why: 'The power kick. Hips, flexibility and speed together.', eachSide: true, steps: ['Fighting stance, hands up.', 'Pivot on the standing foot, heel turns toward the target.', 'Swing the hip over, shin whips through the target.', 'Return the same path to stance.'], cues: ['Pivot the standing foot.', 'Turn the hip over.', 'Kick through, not to.'], mistakes: ['No pivot — the knee takes the stress.', 'Kicking higher than you control.'] },
  knee: { name: 'Knee strike', cat: 'KICK', why: 'Short, brutal power from the hips. Core and balance.', eachSide: true, steps: ['Hands up as if holding a head.', 'Pull the hands down as the knee drives up.', 'Push the hips forward into the knee.', 'Step back to stance.'], cues: ['Hips through.', 'Pull down, knee up.', 'Stay tall.'], mistakes: ['Leaning back.', 'Knee goes up, hips stay back.'] },
  jabcross: { name: 'Jab – cross (shadowbox)', cat: 'STRIKE', why: 'Hand speed, footwork and cardio with zero equipment.', steps: ['Fighting stance, chin down, hands up.', 'Jab: snap the lead hand straight out and back.', 'Cross: rotate the back hip and shoulder, punch straight.', 'Return to guard after every punch.'], cues: ['Snap it back.', 'Rotate the hip on the cross.', 'Chin down.'], mistakes: ['Dropping the other hand.', 'Pushing punches instead of snapping.'] },
  bagwork: { name: 'Bag rounds', cat: 'STRIKE', why: 'Real impact, real conditioning. Fight-shape cardio.', steps: ['Stand at range from the bag.', 'Throw combos: jab-cross, jab-cross-knee, teep.', 'Move after every combo — never stand still.', 'Breathe out on every strike.'], cues: ['Combos, then move.', 'Breathe out on impact.', 'Hands home.'], mistakes: ['Arm-punching with no hips.', 'Gassing out in the first minute.'], swap: 'No bag? Shadowbox the same combos.' },
  jumprope: { name: 'Jump rope', cat: 'CONDITIONING', why: 'Light feet, calves of steel, heart like an engine.', steps: ['Elbows close, turn the rope with your wrists.', 'Small jumps on the balls of your feet.', 'Stay relaxed — shoulders down.', 'Find a rhythm and keep it.'], cues: ['Wrists, not arms.', 'Small jumps.', 'Breathe.'], mistakes: ['Jumping too high.', 'Landing on the heels.'], swap: 'No rope? Do the same bounce without it.' },
  highknees: { name: 'High knees', cat: 'CONDITIONING', why: 'Fast hip flexors and lungs. Wakes the whole body.', steps: ['Run in place.', 'Drive each knee to hip height.', 'Pump the arms.', 'Stay on the balls of your feet.'], cues: ['Knees to hip height.', 'Fast feet.', 'Arms pump.'], mistakes: ['Knees too low.', 'Leaning back.'] },
  burpee: { name: 'Burpee', cat: 'CONDITIONING', why: 'Whole-body conditioning. Hated by everyone, respected by everyone.', steps: ['Squat down, hands on the floor.', 'Jump the feet back to a plank.', 'Jump the feet back in.', 'Explode up, arms overhead.'], cues: ['Flat plank, no sag.', 'Explode up.', 'Keep a steady pace.'], mistakes: ['Sloppy plank.', 'Starting too fast and dying.'] },
  legswing: { name: 'Leg swings', cat: 'DYNAMIC FLEX', why: 'Opens the hips before kicking. The safest way to gain height.', eachSide: true, steps: ['Hold a wall for balance.', 'Swing the leg forward and back, relaxed.', 'Start low, go a bit higher each swing.', 'Keep the standing leg straight and tall.'], cues: ['Relaxed leg.', 'Higher each swing.', 'Stand tall.'], mistakes: ['Forcing it on the first swings.', 'Bending the standing leg.'] },
  hipflexor: { name: 'Hip flexor lunge stretch', cat: 'STRETCH', why: 'Sitting all day at work locks the hips. This unlocks them — for kicks and for posture.', eachSide: true, steps: ['Kneel on one knee, the other foot forward.', 'Tuck your pelvis under — squeeze the back glute.', 'Shift forward gently until the front of the hip stretches.', 'Reach the arms up to deepen it.'], cues: ['Tuck the pelvis.', 'Squeeze the back glute.', 'Breathe into it.'], mistakes: ['Arching the lower back.', 'Bouncing.'] },
  pike: { name: 'Seated pike stretch', cat: 'STRETCH', why: 'Hamstrings that let your kicks go high without pulling.', steps: ['Sit with legs straight together.', 'Sit tall first, then fold from the hips.', 'Reach for your shins, ankles or toes.', 'Relax deeper on each breath out.'], cues: ['Fold from the hips.', 'Long spine.', 'Breathe out, go deeper.'], mistakes: ['Rounding the back to fake depth.', 'Bouncing.'] },
  deepsquat: { name: 'Deep squat hold', cat: 'MOBILITY', why: 'Ankles, hips and lower back — the human resting position.', steps: ['Feet shoulder width, toes out.', 'Sink all the way down, heels on the floor.', 'Elbows push the knees out.', 'Chest up, breathe and relax.'], cues: ['Heels down.', 'Elbows push the knees.', 'Relax into it.'], mistakes: ['Heels popping up.', 'Collapsing the back.'], swap: 'Heels lift? Hold a door frame or put a book under them.' },
  frontsplit: { name: 'Front split progression', cat: 'STRETCH', why: 'The Boyka flexibility. Months of patience, not one brave day.', eachSide: true, steps: ['Start in a low lunge.', 'Slide the front heel forward, back leg straight behind.', 'Support yourself with hands or yoga blocks.', 'Go only to a strong stretch — never pain.'], cues: ['Hips square.', 'Hands support you.', 'Strong stretch, no pain.'], mistakes: ['Forcing depth.', 'Twisting the hips open.'] },
  armcircles: { name: 'Arm circles', cat: 'WARM-UP', why: 'Warms the shoulders before anything overhead or any punch.', steps: ['Stand tall, arms by your sides.', 'Make big slow circles forward.', 'Then backward.', 'Keep the ribs down.'], cues: ['Big circles.', 'Slow and controlled.', 'Both directions.'], mistakes: ['Tiny fast circles.', 'Shrugging.'] },
  posture: { name: 'Posture reset', cat: 'POSTURE', why: 'You\'re 6\'2". Stand like it. Posture is the cheapest looks upgrade there is.', steps: ['Feet under hips.', 'Ribs down, glutes lightly on.', 'Shoulder blades back and down.', 'Chin tucked — ears over shoulders. Grow tall.'], cues: ['Ears over shoulders.', 'Blades down and back.', 'Grow tall.'], mistakes: ['Puffing the chest and arching.', 'Pushing the chin forward.'] },
  breathe: { name: 'Box breathing', cat: 'RECOVERY', why: 'Calms the nervous system so sleep comes fast and deep.', steps: ['Sit or lie down comfortably.', 'Breathe in through the nose for 4.', 'Hold for 4.', 'Breathe out for 4, hold for 4. Repeat.'], cues: ['In for four.', 'Hold.', 'Out for four.'], mistakes: ['Forcing it.', 'Shallow chest breathing.'] }
};
export const info = id => MOVE_INFO[id] || { name: id, cat: '', why: '', steps: [], cues: [], mistakes: [] };
export const animOf = id => (MOVE_INFO[id] && MOVE_INFO[id].anim) || id;

// ---------- 12 weeks, three phases, then it repeats harder ----------
export const PHASES = [
  { key: 'FOUNDATION', weeks: '1–4', line: 'Learn every move clean. Build the habit. Leave a little in the tank.' },
  { key: 'FORGE', weeks: '5–8', line: 'More sets, more reps. The body adapts or it breaks — it will adapt.' },
  { key: 'FURY', weeks: '9–12', line: 'Peak volume and speed. This is where people quit. You won\'t.' }
];

// one block: m = move, s = sets per phase, r = reps per phase OR t = seconds per phase, rest = seconds per phase
const b = (m, s, r, rest, note) => ({ m, s, r, rest, note });
const bt = (m, s, t, rest, note) => ({ m, s, t, rest, note });
const w = (m, t) => ({ m, t }); // warm-up / routine item, seconds (each side when the move is one-sided)

export const SESSIONS = {
  1: {
    id: 'strA', name: 'STRENGTH A', sub: 'Upper body — pull & push', focus: 'Back, chest, shoulders, core',
    warm: [w('armcircles', 40), w('jumprope', 120), w('highknees', 30)],
    blocks: [
      b('pullup', [4, 4, 5], ['4–6', '6–8', '8–10'], [120, 120, 90], 'Can\'t do one yet? Slow negatives.'),
      b('pushup', [4, 4, 5], ['10–12', '12–15', '15–20'], [90, 75, 75]),
      b('row', [3, 4, 4], ['10', '12', '12'], [75, 75, 60]),
      b('ohp', [3, 3, 4], ['8–10', '10–12', '10–12'], [90, 75, 75]),
      bt('plank', [3, 3, 3], [30, 45, 60], [45, 45, 45]),
      bt('highknees', [3, 3, 4], [20, 30, 30], [30, 30, 30], 'Finisher. Empty the tank.')
    ]
  },
  2: {
    id: 'kick', name: 'KICKS & FLEX', sub: 'Technique, speed, then stretch', focus: 'Hips, kicks, hamstrings',
    warm: [w('jumprope', 180), w('legswing', 30), w('armcircles', 30)],
    blocks: [
      b('teep', [4, 4, 5], ['8', '10', '10'], [45, 45, 45], 'Technique first. Speed later.'),
      b('roundhouse', [4, 4, 5], ['8', '10', '12'], [60, 60, 45], 'Kick at waist height you control.'),
      b('knee', [3, 3, 4], ['10', '12', '12'], [45, 45, 45]),
      bt('jabcross', [3, 3, 4], [60, 90, 120], [60, 60, 60], 'Shadowbox. Move after every combo.'),
      bt('hipflexor', [2, 2, 2], [45, 60, 60], [15, 15, 15]),
      bt('frontsplit', [2, 2, 3], [45, 60, 60], [15, 15, 15], 'Strong stretch, never pain.'),
      bt('pike', [2, 2, 2], [60, 60, 90], [15, 15, 15])
    ]
  },
  3: {
    id: 'strB', name: 'STRENGTH B', sub: 'Legs & explosive power', focus: 'Legs, glutes, hamstrings, core',
    warm: [w('jumprope', 120), w('legswing', 20), w('deepsquat', 45)],
    blocks: [
      b('squat', [4, 4, 5], ['10–12', '12', '15'], [90, 90, 75]),
      b('rdl', [4, 4, 4], ['10', '12', '12'], [90, 90, 75], 'Feel the hamstrings — this is kick flexibility under load.'),
      b('jumpsquat', [4, 4, 5], ['6', '8', '10'], [90, 90, 75], 'Every rep max height.'),
      b('kneeraise', [3, 3, 4], ['8–10', '10–12', '12–15'], [60, 60, 60]),
      bt('deepsquat', [2, 2, 2], [60, 60, 90], [20, 20, 20])
    ]
  },
  4: {
    id: 'fight', name: 'FIGHT CONDITIONING', sub: 'Short and savage — 30 minutes', focus: 'Lungs, hands, feet',
    warm: [w('armcircles', 30), w('legswing', 20)],
    blocks: [
      bt('jumprope', [3, 3, 4], [120, 120, 120], [60, 45, 45]),
      bt('bagwork', [3, 4, 5], [120, 120, 120], [60, 60, 60], 'No bag? Shadowbox the same combos.'),
      b('burpee', [3, 3, 4], ['8', '10', '12'], [60, 60, 45]),
      bt('plank', [2, 2, 3], [45, 60, 60], [30, 30, 30])
    ]
  },
  5: {
    id: 'strC', name: 'STRENGTH C', sub: 'Full body calisthenics', focus: 'Everything, fast',
    warm: [w('armcircles', 40), w('jumprope', 120), w('legswing', 20)],
    blocks: [
      b('pullup', [3, 4, 4], ['max −1', 'max −1', 'max'], [120, 90, 90], 'Stop one rep before failure.'),
      b('pushup', [3, 4, 4], ['12', '15', '20'], [75, 60, 60]),
      b('jumpsquat', [3, 3, 4], ['8', '10', '10'], [75, 75, 60]),
      b('row', [3, 3, 4], ['12', '12', '15'], [60, 60, 60]),
      b('burpee', [3, 3, 3], ['8', '10', '12'], [60, 60, 45]),
      b('kneeraise', [3, 3, 3], ['10', '12', '15'], [60, 60, 45])
    ]
  },
  6: {
    id: 'flex', name: 'FLEX & SKILL', sub: 'The Boyka day — slow kicks, deep stretch', focus: 'Flexibility, balance, control',
    warm: [w('jumprope', 120), w('armcircles', 30)],
    blocks: [
      b('legswing', [3, 3, 3], ['12', '15', '15'], [20, 20, 20]),
      bt('hipflexor', [3, 3, 3], [45, 60, 60], [15, 15, 15]),
      bt('pike', [3, 3, 3], [60, 60, 90], [20, 20, 20]),
      bt('deepsquat', [2, 2, 2], [60, 90, 90], [20, 20, 20]),
      bt('frontsplit', [3, 3, 3], [45, 60, 75], [20, 20, 20], 'Patience. Months, not days.'),
      b('teep', [2, 2, 3], ['5', '6', '6'], [30, 30, 30], 'Slow motion. Hold the chamber 2 seconds.'),
      b('roundhouse', [3, 3, 3], ['5', '6', '8'], [30, 30, 30], 'Slow motion. Balance is the skill.')
    ]
  },
  0: {
    id: 'rest', name: 'REST & RESTORE', sub: 'Mobility, posture, review the week', focus: 'Recovery — rest is part of the path',
    rest: true,
    warm: [],
    blocks: [
      bt('posture', [1, 1, 1], [60, 60, 60], [10, 10, 10]),
      bt('armcircles', [1, 1, 1], [40, 40, 40], [10, 10, 10]),
      bt('deepsquat', [2, 2, 2], [60, 60, 60], [15, 15, 15]),
      bt('hipflexor', [1, 1, 1], [60, 60, 60], [10, 10, 10]),
      bt('pike', [2, 2, 2], [60, 60, 60], [15, 15, 15]),
      bt('breathe', [1, 1, 1], [120, 120, 120], [0, 0, 0])
    ]
  }
};
export const WEEK_ORDER = [1, 2, 3, 4, 5, 6, 0];
export const DAY_SHORT = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];

export const ROUTINES = {
  morning: { id: 'morning', name: 'MORNING WAKE-UP', sub: 'Right after you rise. Unlock the body.', items: [w('armcircles', 30), w('posture', 40), w('deepsquat', 45), w('hipflexor', 30), w('legswing', 20), w('pike', 45)] },
  kickflex: { id: 'kickflex', name: 'KICK FLEXIBILITY', sub: 'For high kicks. Do it warm — after training is best.', items: [w('jumprope', 120), w('legswing', 45), w('hipflexor', 60), w('deepsquat', 60), w('frontsplit', 60), w('pike', 90), w('frontsplit', 60), w('hipflexor', 45)] },
  night: { id: 'night', name: 'NIGHT WIND-DOWN', sub: 'Before sleep. Slow the body, slow the mind.', items: [w('posture', 45), w('pike', 60), w('hipflexor', 45), w('deepsquat', 60), w('breathe', 120)] }
};

// ---------- looks ----------
export const LOOKS = [
  { id: 'build', title: 'Lean & built', tag: 'THE BIGGEST LEVER', move: 'ohp', points: ['At 6\'2" and lean, muscle is what changes your look most: shoulders, back, neck, arms.', 'Train hard 6 days a week (this program) and eat enough to grow — see FUEL below.', 'Weigh yourself once a week, same morning, same conditions. Aim for slow, steady gain.'] },
  { id: 'skin', title: 'Skin', tag: 'EVERY MORNING & NIGHT', points: ['AM: gentle cleanser, light moisturizer, sunscreen SPF 30+. Rabat sun ages skin fast.', 'PM: cleanse off the day, moisturize.', 'Add one active at a time (like niacinamide), patch-test first, give it 6 weeks.', 'Clean pillowcase every week. Hands off your face.', 'Any skin problem that won\'t clear: see a dermatologist, not the internet.'] },
  { id: 'hair', title: 'Hair & grooming', tag: 'WEEKLY', points: ['Haircut every 3–4 weeks. Find one barber and keep him.', 'Beard or clean shave — sharp neckline and cheek line every week.', 'Eyebrows: tidy only the strays between and below.', 'Nails short and clean. Small things, noticed by everyone.'] },
  { id: 'posture', title: 'Posture', tag: 'ALL DAY', move: 'posture', points: ['Ears over shoulders, shoulder blades down and back, ribs down.', 'Every hour at work: stand, posture reset, 5 breaths.', 'Rows, pull-ups and the hip flexor stretch fix posture from the inside.'] },
  { id: 'teeth', title: 'Teeth & breath', tag: 'TWICE A DAY', points: ['Brush 2 minutes, morning and night. Floss at night.', 'Clean your tongue. Water after coffee.', 'Dentist check-up and cleaning once or twice a year.'] },
  { id: 'sleep', title: 'Sleep', tag: 'THE FREE UPGRADE', move: 'breathe', points: ['You rise at 5:40 — lights out by 22:15 for 7+ hours.', 'Phone away 30 minutes before bed. Room dark and cool.', 'Sleep is when muscle grows and skin repairs. Skipping it erases the work.'] },
  { id: 'style', title: 'Style & scent', tag: 'THE FINISH', points: ['Fit beats brand. Shoulders fit, sleeves end at the wrist bone, trousers with no puddling.', 'Dark, simple colours. Black, charcoal, olive, white.', 'Clean shoes always. One good scent, two sprays, not five.'] }
];
export const LOOKS_CHECK = {
  am: [{ id: 'spf', t: 'Cleanse + moisturize + SPF' }, { id: 'teethAm', t: 'Brush teeth' }, { id: 'water', t: 'Big glass of water' }, { id: 'postAm', t: 'Posture reset before you leave' }],
  pm: [{ id: 'cleanPm', t: 'Cleanse + moisturize' }, { id: 'teethPm', t: 'Brush + floss' }, { id: 'clothes', t: 'Lay out tomorrow\'s clothes' }, { id: 'lights', t: 'Phone away, lights out by 22:15' }]
};

export const FUEL = [
  'You\'re an ectomorph: you burn a lot. To build, eat a little more than you burn, every day.',
  'Four meals, protein in every one: eggs, chicken, sardines, lentils, chickpeas, yoghurt, cheese.',
  'Carbs are fuel, not the enemy: bread, rice, potatoes, oats, dates around training.',
  'Healthy fats make the calories easy: olive oil, nuts, amlou, avocado.',
  'Track your weight weekly. Not going up after 2 weeks? Add a snack — a handful of nuts and a glass of milk.',
  'Water: 2–3 litres a day, more on training days.'
];
export const SAFETY = ['Warm up every time. Cold muscles tear.', 'Stretches: hold, never bounce.', 'Sharp pain = stop. Burning muscles are fine, sharp joints are not.', 'Kick only as high as you can control. Height comes with time.'];

// ---------- the daily line ----------
export const DAILY = [
  { t: '05:40', title: 'RISE', sub: 'Feet on the floor before the second alarm. Water first. No phone for 20 minutes.' },
  { t: '05:50', title: 'SPIRIT', sub: 'Quiet. Reflection. Gratitude. Set the day\'s intention.', oath: 'spirit' },
  { t: '06:00', title: 'MORNING STRETCH', sub: 'A few minutes to unlock the body.', routine: 'morning' },
  { t: '06:10', title: 'LOOKS · AM', sub: 'Skin, teeth, posture.', looks: 'am' },
  { t: '06:20', title: 'BREAKFAST', sub: 'Protein + carbs. Eggs, bread, olive oil, fruit.' },
  { t: '07:00', title: 'WORK', sub: 'Do the job well. Stand and reset posture every hour.' },
  { t: '12:30', title: 'LUNCH + OUCHENIO', sub: 'Eat a full plate. Then 5 outreach messages.', oath: 'ouchenio' },
  { t: '16:30', title: 'SNACK', sub: 'Work ends. Fuel up before training: yoghurt, dates, nuts.' },
  { t: '17:30', title: 'READ', sub: '20 pages. Stoics first.', oath: 'read' },
  { t: '18:15', title: 'DINNER', sub: 'Real meal, 45 minutes before you train.' },
  { t: '19:00', title: 'TRAIN', sub: 'Today\'s session on the Boyka path.', oath: 'train', session: true },
  { t: '20:00', title: 'STUDY', sub: 'One engineering recording. Notes in hand. Then a protein snack.', oath: 'study' },
  { t: '21:15', title: 'LOOKS · PM', sub: 'Shower, skin, teeth, clothes for tomorrow.', looks: 'pm', oath: 'looks' },
  { t: '21:40', title: 'WIND-DOWN', sub: 'Night stretch. Seal the day in JUDGMENT.', routine: 'night' },
  { t: '22:15', title: 'LIGHTS OUT', sub: 'Phone away. Sleep is where you grow.' }
];

// ---------- calendar maths ----------
const DAY = 864e5;
const midnight = ts => { const d = new Date(ts); d.setHours(0, 0, 0, 0); return d.getTime(); };
export function weekInfo(startTs, now = Date.now()) {
  const start = midnight(startTs || now);
  const days = Math.max(0, Math.floor((midnight(now) - start) / DAY));
  const absWeek = Math.floor(days / 7);
  const week = (absWeek % 12) + 1, cycle = Math.floor(absWeek / 12) + 1;
  const phase = week <= 4 ? 0 : week <= 8 ? 1 : 2;
  return { week, cycle, phase, days, dayInWeek: days % 7 };
}
export const sessionFor = dow => SESSIONS[dow];
const fmtR = (blk, ph) => blk.t ? secLabel(blk.t[ph]) : `${blk.r[ph]}${info(blk.m).eachSide ? ' / side' : ''}`;
export function secLabel(s) { return s >= 60 ? (s % 60 ? `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}` : `${s / 60} min`) : `${s}s`; }
export const rxLabel = (blk, ph) => `${blk.s[ph]} × ${fmtR(blk, ph)}`;

// rough minutes for a session (reps ≈ 3 s each)
export function sessionMinutes(sess, ph) {
  let s = sess.warm.reduce((a, x) => a + x.t * (info(x.m).eachSide ? 2 : 1), 0);
  for (const blk of sess.blocks) {
    const side = info(blk.m).eachSide ? 2 : 1;
    const work = blk.t ? blk.t[ph] : (parseInt(String(blk.r[ph]).split('–').pop()) || 10) * 3;
    s += blk.s[ph] * (work * side + blk.rest[ph]);
  }
  return Math.round(s / 60);
}
export function routineMinutes(r) { return Math.round(r.items.reduce((a, x) => a + x.t * (info(x.m).eachSide ? 2 : 1), 0) / 60); }

// the session as a list of steps for the guided player
export function buildSteps(sess, ph) {
  const steps = [];
  const pushTimed = (m, secs, label, extra = {}) => {
    if (info(m).eachSide) { steps.push({ kind: 'work', m, secs, label, side: 'LEFT', ...extra }); steps.push({ kind: 'work', m, secs, label, side: 'RIGHT', ...extra }); }
    else steps.push({ kind: 'work', m, secs, label, ...extra });
  };
  sess.warm.forEach(x => pushTimed(x.m, x.t, 'WARM-UP'));
  if (sess.warm.length) steps.push({ kind: 'rest', secs: 30, label: 'GET READY' });
  sess.blocks.forEach((blk, bi) => {
    const n = blk.s[ph];
    for (let i = 1; i <= n; i++) {
      const label = `${bi + 1} / ${sess.blocks.length} · SET ${i} OF ${n}`;
      if (blk.t) pushTimed(blk.m, blk.t[ph], label, { note: blk.note });
      else steps.push({ kind: 'work', m: blk.m, reps: blk.r[ph] + (info(blk.m).eachSide ? ' / SIDE' : ''), label, note: blk.note });
      const last = bi === sess.blocks.length - 1 && i === n;
      if (!last && blk.rest[ph] > 0) steps.push({ kind: 'rest', secs: blk.rest[ph], label: 'REST' });
    }
  });
  return steps;
}
export function routineSteps(r) {
  const steps = [];
  r.items.forEach(x => {
    if (info(x.m).eachSide) { steps.push({ kind: 'work', m: x.m, secs: x.t, label: r.name, side: 'LEFT' }); steps.push({ kind: 'work', m: x.m, secs: x.t, label: r.name, side: 'RIGHT' }); }
    else steps.push({ kind: 'work', m: x.m, secs: x.t, label: r.name });
  });
  return steps;
}
