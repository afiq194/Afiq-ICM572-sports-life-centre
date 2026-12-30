/* Sports Life Centre - static data (catalogue, rewards, game content).
   Everything that changes at runtime (stock, orders, profiles) lives in localStorage; see core.js. */
window.SLC_DATA = (function () {
  const CATEGORIES = [
    { id: 'racket', label: 'Rackets', icon: 'fa-table-tennis-paddle-ball' },
    { id: 'shuttle', label: 'Shuttlecocks', icon: 'fa-feather' },
    { id: 'shoes', label: 'Shoes', icon: 'fa-shoe-prints' },
    { id: 'apparel', label: 'Apparel', icon: 'fa-shirt' },
    { id: 'bag', label: 'Bags', icon: 'fa-bag-shopping' },
    { id: 'accessory', label: 'Accessories', icon: 'fa-hand-holding' }
  ];

  const SKILLS = { beginner: 'Beginner', intermediate: 'Intermediate', pro: 'Professional', all: 'All levels' };

  // Seed inventory. price in RM. Daily flash deals are picked automatically in core.js.
  const PRODUCTS = [
    { id: 'r1', name: 'YONEX Astrox 99 Pro', brand: 'Yonex', category: 'racket', skill: 'pro', price: 789, stock: 6, color: '#c0392b', desc: 'Head-heavy power racket for steep, attacking smashes. 4U / G5, max tension 28 lbs.' },
    { id: 'r2', name: 'YONEX Nanoflare 800 Pro', brand: 'Yonex', category: 'racket', skill: 'pro', price: 699, stock: 4, color: '#2c3e8f', desc: 'Head-light speed racket for fast drives and quick defence. 4U / G5.' },
    { id: 'r3', name: 'Li-Ning Axforce 80', brand: 'Li-Ning', category: 'racket', skill: 'pro', price: 650, stock: 5, color: '#16213e', desc: 'Stiff shaft with a solid frame for advanced attacking players. 4U / G5.' },
    { id: 'r4', name: 'Victor Thruster Ryuga II', brand: 'Victor', category: 'racket', skill: 'intermediate', price: 459, stock: 7, color: '#6c3483', desc: 'Balanced power racket that forgives off-centre hits. 4U / G5.' },
    { id: 'r5', name: 'YONEX Arcsaber 11 Play', brand: 'Yonex', category: 'racket', skill: 'intermediate', price: 289, stock: 9, color: '#a93226', desc: 'Even-balance control racket for clears, drops and placement. Pre-strung.' },
    { id: 'r6', name: 'Apacs Feather Weight 55', brand: 'Apacs', category: 'racket', skill: 'beginner', price: 139, stock: 12, color: '#1abc9c', desc: 'Ultra-light 55 g frame that is easy to swing for new players. Pre-strung.' },
    { id: 'r7', name: 'YONEX Muscle Power 29 Light', brand: 'Yonex', category: 'racket', skill: 'beginner', price: 169, stock: 3, color: '#2980b9', desc: 'Durable aluminium-graphite starter racket. Pre-strung at 22 lbs.' },
    { id: 's1', name: 'YONEX Aerosensa 30 (12 pcs)', brand: 'Yonex', category: 'shuttle', skill: 'pro', price: 119, stock: 30, color: '#f5f5f5', desc: 'Tournament-grade goose feather shuttlecocks, speed 77.' },
    { id: 's2', name: 'RSL Classic Tourney (12 pcs)', brand: 'RSL', category: 'shuttle', skill: 'intermediate', price: 99, stock: 25, color: '#f0f0f0', desc: 'Consistent feather shuttles for club games and league nights.' },
    { id: 's3', name: 'Li-Ning A+60 (12 pcs)', brand: 'Li-Ning', category: 'shuttle', skill: 'intermediate', price: 89, stock: 18, color: '#fafafa', desc: 'Durable duck feather shuttles with good flight stability.' },
    { id: 's4', name: 'YONEX Mavis 350 Nylon (6 pcs)', brand: 'Yonex', category: 'shuttle', skill: 'beginner', price: 49, stock: 40, color: '#f1c40f', desc: 'Long-lasting nylon shuttles, ideal for practice and beginners.' },
    { id: 'f1', name: 'YONEX Power Cushion Aerus Z', brand: 'Yonex', category: 'shoes', skill: 'pro', price: 529, stock: 6, color: '#e84393', sizes: true, desc: 'Ultra-light 270 g court shoe with Power Cushion+ for explosive footwork.' },
    { id: 'f2', name: 'Victor P9200 Court Shoes', brand: 'Victor', category: 'shoes', skill: 'intermediate', price: 389, stock: 8, color: '#0984e3', sizes: true, desc: 'Stable, cushioned court shoe for long training sessions.' },
    { id: 'f3', name: 'Li-Ning Ranger Court Shoes', brand: 'Li-Ning', category: 'shoes', skill: 'beginner', price: 199, stock: 10, color: '#636e72', sizes: true, desc: 'Non-marking rubber sole with good grip for indoor courts.' },
    { id: 'a1', name: 'Sports Life Centre Club Jersey', brand: 'SLC', category: 'apparel', skill: 'all', price: 59, stock: 35, color: '#e8457a', sizes: true, desc: 'Our official quick-dry club jersey. Wear it to SLC tournaments.' },
    { id: 'a2', name: 'YONEX Tournament Shirt', brand: 'Yonex', category: 'apparel', skill: 'intermediate', price: 129, stock: 14, color: '#1e2a44', sizes: true, desc: 'Breathable tournament shirt with Very Cool Dry fabric.' },
    { id: 'a3', name: 'Li-Ning Training Shorts', brand: 'Li-Ning', category: 'apparel', skill: 'beginner', price: 69, stock: 20, color: '#2d3436', sizes: true, desc: 'Light shorts with stretch fabric and a zip pocket.' },
    { id: 'b1', name: 'YONEX Pro Racquet Bag (9 pcs)', brand: 'Yonex', category: 'bag', skill: 'pro', price: 359, stock: 4, color: '#d63031', desc: 'Thermal-lined compartments for 9 rackets plus a shoe pocket.' },
    { id: 'b2', name: 'Victor Backpack BR3025', brand: 'Victor', category: 'bag', skill: 'intermediate', price: 179, stock: 9, color: '#2d3436', desc: 'Backpack with a racket sleeve and laptop pocket for students.' },
    { id: 'c1', name: 'Super Tac Grip (3 pcs)', brand: 'SLC', category: 'accessory', skill: 'all', price: 25, stock: 60, color: '#fd79a8', desc: 'Tacky overgrip for a secure hold, even with sweaty hands.' },
    { id: 'c2', name: 'YONEX BG66 Ultimax String Set', brand: 'Yonex', category: 'accessory', skill: 'all', price: 32, stock: 45, color: '#ffeaa7', desc: '0.65 mm string for sharp repulsion and crisp feel.' },
    { id: 'c3', name: 'Wristband Pair', brand: 'SLC', category: 'accessory', skill: 'all', price: 15, stock: 50, color: '#74b9ff', desc: 'Soft cotton wristbands that keep sweat off your grip.' },
    { id: 'c4', name: 'Sports Towel', brand: 'SLC', category: 'accessory', skill: 'all', price: 29, stock: 2, color: '#55efc4', desc: 'Quick-dry microfibre towel with the SLC logo.' }
  ];

  const SHOE_SIZES = ['UK 5', 'UK 6', 'UK 7', 'UK 8', 'UK 9', 'UK 10'];
  const APPAREL_SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];

  // Stringing service
  const LABOUR_FEE = 15;
  const STRINGS = [
    { id: 'bg65', name: 'Yonex BG65', price: 22, note: 'Durable all-rounder' },
    { id: 'bg66', name: 'Yonex BG66 Ultimax', price: 32, note: 'Sharp repulsion, thin gauge' },
    { id: 'bg80', name: 'Yonex BG80', price: 30, note: 'Hard feel for power' },
    { id: 'exbolt63', name: 'Yonex Exbolt 63', price: 38, note: 'Fast, crisp sound' },
    { id: 'kizuna', name: 'Kizuna Z58', price: 28, note: 'Control and durability' },
    { id: 'lining1', name: 'Li-Ning No.1', price: 30, note: 'Bright sound, high tension' },
    { id: 'ashaway', name: 'Ashaway Zymax 62', price: 34, note: 'Elastic, comfortable feel' }
  ];
  const TENSION_GUIDE = { beginner: '18-22 lbs', intermediate: '23-26 lbs', pro: '27-30+ lbs' };

  // Athlete levels by lifetime XP (= points ever earned)
  const LEVELS = [0, 200, 400, 650, 950, 1300, 1700, 2200, 2800];
  const TITLES = ['Rookie', 'Rookie', 'Amateur', 'Amateur', 'Pro Player', 'Pro Player', 'Court Legend', 'Court Legend', 'Court Master'];
  const MILESTONES = [
    { level: 3, coins: 100, unlock: 'theme:carbon', label: 'Carbon Fiber Locker Theme + 100 SLC Coins' },
    { level: 5, coins: 150, unlock: 'theme:retro', label: 'Retro Wooden Locker Theme + 150 SLC Coins' },
    { level: 7, coins: 300, unlock: 'title:Court Legend', label: '"Court Legend" title + 300 SLC Coins' }
  ];

  // Points redemption store
  const REDEMPTIONS = [
    { id: 'grip', cost: 50, label: 'Free Super Tac Grip', desc: 'A free Super Tac Grip (3 pcs) added to your next order.', kind: 'grip', icon: 'fa-hand-holding' },
    { id: 'pct10', cost: 100, label: '10% Storewide Discount', desc: '10% off your whole cart at checkout.', kind: 'pct', value: 10, icon: 'fa-percent' },
    { id: 'string', cost: 120, label: 'Free Stringing Labour', desc: 'Waives the RM15 labour fee on one restringing booking.', kind: 'stringing', icon: 'fa-screwdriver-wrench' },
    { id: 'pct15', cost: 200, label: '15% Exclusive Discount', desc: '15% off your whole cart at checkout.', kind: 'pct', value: 15, icon: 'fa-crown' }
  ];
  const COUPON_DAYS = 14;

  const BADGES = [
    { id: 'style', name: 'Style Pioneer', desc: 'Customised your athlete avatar (hair, jersey or racket).', icon: 'fa-palette' },
    { id: 'shopper', name: 'Pro Shopper', desc: 'Purchased a professional-grade item from the catalogue.', icon: 'fa-bag-shopping' },
    { id: 'elite', name: 'Elite Spender', desc: 'Checked out a cart worth over 100 points in one order.', icon: 'fa-gem' },
    { id: 'stringing', name: 'Stringing Patron', desc: 'Booked a professional racket stringing service.', icon: 'fa-screwdriver-wrench' },
    { id: 'smash100', name: 'Smash Centurion', desc: 'Scored 100 or higher in Smash Master.', icon: 'fa-bolt' },
    { id: 'smash250', name: 'Court Legend', desc: 'Scored 250 or higher in Smash Master.', icon: 'fa-crown' },
    { id: 'trivia', name: 'Trivia Whiz', desc: 'Answered all 5 daily trivia questions correctly.', icon: 'fa-brain' },
    { id: 'streak', name: 'Streak Master', desc: 'Completed a 7-day login streak and opened the Legendary Chest.', icon: 'fa-fire' },
    { id: 'voice', name: 'Community Voice', desc: 'Voted in an SLC Community poll.', icon: 'fa-check-to-slot' },
    { id: 'team', name: 'Team Player', desc: 'Joined a Group-Buying Challenge.', icon: 'fa-people-group' },
    { id: 'collector', name: 'Gear Collector', desc: 'Bought a rare item with SLC Coins.', icon: 'fa-box-open' },
    { id: 'story', name: 'Rising Shuttler', desc: 'Finished Chapter 1 of the Shuttler Storyline.', icon: 'fa-book-open' },
    { id: 'lucky', name: 'Lucky Spinner', desc: 'Won the legendary Golden Racket on the wheel.', icon: 'fa-clover' },
    { id: 'critic', name: 'Shop Critic', desc: 'Sent feedback to the Sports Life Centre team.', icon: 'fa-comment-dots' }
  ];

  // Avatar options
  const HAIR_STYLES = [
    { id: 'short', label: 'Short' },
    { id: 'spiky', label: 'Spiky' },
    { id: 'pony', label: 'Ponytail' },
    { id: 'bun', label: 'Bun' }
  ];
  const HAIR_COLORS = ['#ff4f8b', '#f1e3b1', '#e63946', '#f39c12', '#9b59b6', '#1e2a44', '#eef0f3'];
  const SKIN_TONES = ['#f6d5b8', '#e0ac7e', '#b97a4f', '#7d4a2c'];
  const JERSEYS = [
    { id: 'pink', label: 'SLC Pink', a: '#e8457a', b: '#ffffff' },
    { id: 'navy', label: 'Navy Classic', a: '#1e2a44', b: '#d4a72c' },
    { id: 'mint', label: 'Mint Fresh', a: '#16a085', b: '#ffffff' },
    { id: 'gold', label: 'Gold Star', a: '#d4a72c', b: '#1e2a44', level: 3 },
    { id: 'tiger', label: 'Tiger Stripes', a: '#e67e22', b: '#1e1e1e', level: 5 }
  ];
  const RACKETS = [
    { id: 'std', label: 'Standard', color: '#7f8c8d' },
    { id: 'red', label: 'Red Power', color: '#c0392b' },
    { id: 'blue', label: 'Blue Speed', color: '#2c3e8f' },
    { id: 'sapphire', label: 'Astrox 100ZZ Sapphire', color: '#1f5fbf', rare: 'rg1' },
    { id: 'golden', label: 'Golden Racket', color: '#f1c40f', rare: 'rg0' }
  ];

  const LOCKER_THEMES = [
    { id: 'metal', label: 'Standard Metal', cost: 0, how: 'Free' },
    { id: 'neon', label: 'Neon Grid', cost: 100, how: '100 SLC Coins' },
    { id: 'carbon', label: 'Carbon Fiber', level: 3, how: 'Reach Level 3' },
    { id: 'retro', label: 'Retro Wooden', level: 5, how: 'Reach Level 5' }
  ];

  // Rare gear bought with SLC Coins (virtual collectibles shown in the Kit Bag)
  const RARE_GEAR = [
    { id: 'rg1', name: 'YONEX Astrox 100ZZ Sapphire', cost: 600, icon: 'fa-table-tennis-paddle-ball', color: '#1f5fbf', rarity: 'Epic' },
    { id: 'rg2', name: 'Yonex Aerus Z Pearl Shoes', cost: 450, icon: 'fa-shoe-prints', color: '#f8c8dc', rarity: 'Epic' },
    { id: 'rg3', name: 'Carbon Elite Racket Bag', cost: 350, icon: 'fa-bag-shopping', color: '#2d3436', rarity: 'Rare' },
    { id: 'rg4', name: 'Neon Shuttle Trophy', cost: 200, icon: 'fa-trophy', color: '#00cec9', rarity: 'Rare' },
    { id: 'rg5', name: 'Champion Headband', cost: 150, icon: 'fa-ribbon', color: '#e8457a', rarity: 'Common' },
    { id: 'rg6', name: 'Pro Wristband Set', cost: 120, icon: 'fa-circle-notch', color: '#fdcb6e', rarity: 'Common' },
    { id: 'rg0', name: 'Golden Racket', cost: null, icon: 'fa-star', color: '#f1c40f', rarity: 'Legendary', note: 'Only from the Spin Wheel' }
  ];

  const WHEEL = [
    { label: '10 Coins', type: 'coins', value: 10, weight: 24, color: '#f7d794' },
    { label: '+15 Points', type: 'points', value: 15, weight: 18, color: '#f8a5c2' },
    { label: '25 Coins', type: 'coins', value: 25, weight: 18, color: '#f3e6b5' },
    { label: 'Free Grip', type: 'coupon', value: 'grip', weight: 7, color: '#e8457a' },
    { label: '50 Coins', type: 'coins', value: 50, weight: 12, color: '#f7d794' },
    { label: '+40 Points', type: 'points', value: 40, weight: 9, color: '#f8a5c2' },
    { label: '150 Coins', type: 'coins', value: 150, weight: 9, color: '#f3e6b5' },
    { label: 'Golden Racket', type: 'legend', value: 'rg0', weight: 3, color: '#1e2a44' }
  ];

  const TRIVIA = [
    { q: 'How many points do you need to win a standard badminton game?', a: ['15', '21', '25', '30'], c: 1, why: 'A game is played to 21 points (rally-point scoring).' },
    { q: 'At 29-all, the side that scores the next point wins. What is the maximum score in a game?', a: ['29', '30', '31', '35'], c: 1, why: 'The game is capped at 30 points.' },
    { q: 'How many feathers does a feather shuttlecock have?', a: ['12', '14', '16', '20'], c: 2, why: 'A feather shuttlecock has 16 feathers fixed into the cork base.' },
    { q: 'What is the height of the net at the centre of the court?', a: ['1.524 m', '1.55 m', '1.60 m', '1.40 m'], c: 0, why: 'The net is 1.524 m (5 ft) high at the centre.' },
    { q: 'Which stroke is usually the fastest in badminton?', a: ['Drop shot', 'Clear', 'Smash', 'Net shot'], c: 2, why: 'The smash is the fastest, most attacking shot.' },
    { q: 'The Thomas Cup is the world team championship for…', a: ['Men', 'Women', 'Mixed teams', 'Juniors'], c: 0, why: 'Thomas Cup is men\'s teams; Uber Cup is women\'s teams.' },
    { q: 'The Uber Cup is the world team championship for…', a: ['Men', 'Women', 'Mixed teams', 'Veterans'], c: 1, why: 'Uber Cup is the women\'s team championship.' },
    { q: 'The Sudirman Cup is contested by…', a: ['Men\'s teams', 'Women\'s teams', 'Mixed teams', 'Juniors'], c: 2, why: 'The Sudirman Cup is the mixed team championship.' },
    { q: 'Badminton became a full Olympic medal sport in which year?', a: ['1988', '1992', '1996', '2000'], c: 1, why: 'It became a full medal sport at Barcelona 1992.' },
    { q: 'What is the full length of a badminton court?', a: ['12.0 m', '13.4 m', '14.2 m', '15.0 m'], c: 1, why: 'A court is 13.4 m long.' },
    { q: 'What is the width of a doubles court?', a: ['5.18 m', '5.80 m', '6.10 m', '6.70 m'], c: 2, why: 'A doubles court is 6.10 m wide; singles is 5.18 m.' },
    { q: 'What is the width of a singles court?', a: ['5.18 m', '5.50 m', '6.10 m', '4.90 m'], c: 0, why: 'A singles court is 5.18 m wide.' },
    { q: 'What does a "let" mean?', a: ['A point to the server', 'A fault', 'The rally is replayed', 'End of the game'], c: 2, why: 'A let stops play and the rally is replayed.' },
    { q: 'At what score do players get a 60-second interval in a game?', a: ['When the leader reaches 7', 'When the leader reaches 11', 'At 15-all', 'At 20-all'], c: 1, why: 'There is an interval when the leading score reaches 11.' },
    { q: 'Which body governs badminton worldwide?', a: ['FIFA', 'BWF', 'ITTF', 'FIBA'], c: 1, why: 'The Badminton World Federation (BWF).' },
    { q: 'A gentle shot that just tumbles over the net is called a…', a: ['Smash', 'Clear', 'Net shot', 'Drive'], c: 2, why: 'A net shot is played softly close to the net.' },
    { q: 'Racket string tension is most commonly measured in…', a: ['Newtons', 'lbs', 'Bars', 'Grams'], c: 1, why: 'Tension is usually quoted in pounds (lbs), sometimes kg.' },
    { q: 'For most players, a higher string tension gives more…', a: ['Power', 'Control', 'Durability', 'Weight'], c: 1, why: 'Higher tension gives more control but needs good technique to generate power.' },
    { q: 'A high, deep shot to the back of the opponent\'s court is called a…', a: ['Clear', 'Drop', 'Kill', 'Lift serve'], c: 0, why: 'A clear sends the shuttle high and deep.' },
    { q: 'Under current BWF rules, the whole shuttle must be below what height when served?', a: ['1.00 m', '1.15 m', '1.30 m', 'Waist height'], c: 1, why: 'Since 2018 the shuttle must be below 1.15 m from the court surface.' },
    { q: 'Which grip is used for most forehand shots?', a: ['Panhandle grip', 'Forehand (handshake) grip', 'Bevel grip', 'Thumb grip'], c: 1, why: 'The handshake forehand grip is the basic grip.' },
    { q: 'In doubles, which service line marks the back of the service box?', a: ['Back boundary line', 'Long service line for doubles', 'Centre line', 'Short service line'], c: 1, why: 'In doubles the long service line is 0.76 m inside the back boundary.' }
  ];

  // Shuttler Storyline. Effects change Power / Control / Speed.
  const STORY = {
    1: {
      title: 'Chapter 1: First Day at the Club',
      reward: { points: 50, coins: 40 },
      opponent: { name: 'ShuttleNinja', power: 9 },
      scenes: [
        { id: 'mentor', text: 'You walk into the Sports Life Centre training hall in Tanah Merah. Two coaches are looking for a new student. Who will mentor you?',
          choices: [
            { label: 'Coach Lee - power smash specialist', mentor: 'Coach Lee', fx: { pow: 3, spd: 1 } },
            { label: 'Sarah Tan - net play and control expert', mentor: 'Sarah Tan', fx: { ctrl: 3, spd: 1 } }
          ] },
        { id: 'drill', text: '{mentor} hands you a shuttle tube. "Pick today\'s drill. Choose wisely, your first friendly match is this weekend."',
          choices: [
            { label: 'Shadow footwork - six corners', fx: { spd: 2 } },
            { label: 'Multi-shuttle smash practice', fx: { pow: 2 } },
            { label: 'Net kill and tumble drill', fx: { ctrl: 2 } }
          ] },
        { id: 'twist', twist: true, text: '', choices: [] },
        { id: 'match', match: true, text: 'Weekend friendly match against {opponent}! Your stats decide the outcome, with a little luck.' }
      ],
      twists: [
        { text: 'Plot twist! Your racket string snaps in the middle of a drill.', choices: [
          { label: 'Book a restringing at SLC (+Control)', fx: { ctrl: 2 } },
          { label: 'Borrow a teammate\'s racket and keep moving (+Speed)', fx: { spd: 2 } } ] },
        { text: 'Surprise! A senior player challenges you to a smash contest.', choices: [
          { label: 'Accept and smash with everything (+Power)', fx: { pow: 2 } },
          { label: 'Watch and study his footwork (+Speed, +Control)', fx: { spd: 1, ctrl: 1 } } ] },
        { text: 'It starts raining hard and the hall loses power for an hour.', choices: [
          { label: 'Do strength work in the gym (+Power)', fx: { pow: 2 } },
          { label: 'Watch match videos with your mentor (+Control)', fx: { ctrl: 2 } } ] }
      ]
    },
    2: {
      title: 'Chapter 2: Tanah Merah District Open',
      unlockLevel: 2,
      reward: { points: 80, coins: 60 },
      opponent: { name: 'DropShotDiva', power: 15 },
      scenes: [
        { id: 'plan', text: 'You entered the District Open! {mentor} asks how you want to prepare for two weeks.',
          choices: [
            { label: 'Interval sprints and court coverage', fx: { spd: 3 } },
            { label: 'Jump smash and body strength', fx: { pow: 3 } },
            { label: 'Deception and drop shots', fx: { ctrl: 3 } }
          ] },
        { id: 'gear', text: 'The night before the tournament, what do you check?',
          choices: [
            { label: 'Fresh grip and a new string job', fx: { ctrl: 2 } },
            { label: 'New court shoes for better grip', fx: { spd: 2 } }
          ] },
        { id: 'twist', twist: true, text: '', choices: [] },
        { id: 'match', match: true, text: 'Quarter-final against {opponent}. The crowd from SLC is cheering for you!' }
      ],
      twists: [
        { text: 'Your opponent scouted you and knows your favourite shot.', choices: [
          { label: 'Change tactics completely (+Control)', fx: { ctrl: 2 } },
          { label: 'Trust your strength and attack (+Power)', fx: { pow: 2 } } ] },
        { text: 'You arrive late because of traffic, with only 5 minutes to warm up.', choices: [
          { label: 'Quick dynamic warm-up (+Speed)', fx: { spd: 2 } },
          { label: 'Stay calm and breathe (+Control)', fx: { ctrl: 2 } } ] }
      ]
    }
  };

  // Leaderboard community players (fictional local players, not real athletes)
  const BOTS = [
    { name: 'SmashKing99', xp: 5000, avatar: { hair: 'spiky', hairColor: '#1e2a44', skin: '#e0ac7e', jersey: 'navy', racket: 'red' }, gear: ['YONEX Astrox 99 Pro', 'YONEX Power Cushion Aerus Z', 'Yonex BG80 @ 29 lbs'] },
    { name: 'KelantanFalcon', xp: 4000, avatar: { hair: 'short', hairColor: '#1e2a44', skin: '#b97a4f', jersey: 'tiger', racket: 'blue' }, gear: ['YONEX Nanoflare 800 Pro', 'Victor P9200 Court Shoes', 'Yonex Exbolt 63 @ 28 lbs'] },
    { name: 'CourtQueen', xp: 3500, avatar: { hair: 'pony', hairColor: '#9b59b6', skin: '#f6d5b8', jersey: 'pink', racket: 'sapphire' }, gear: ['YONEX Astrox 100ZZ Sapphire', 'YONEX Power Cushion Aerus Z', 'Yonex BG66 Ultimax @ 27 lbs'] },
    { name: 'BackhandBoss', xp: 3200, avatar: { hair: 'bun', hairColor: '#e63946', skin: '#e0ac7e', jersey: 'gold', racket: 'red' }, gear: ['Li-Ning Axforce 80', 'Li-Ning Ranger Court Shoes', 'Li-Ning No.1 @ 28 lbs'] },
    { name: 'NetPlayPro', xp: 2000, avatar: { hair: 'short', hairColor: '#f39c12', skin: '#f6d5b8', jersey: 'mint', racket: 'blue' }, gear: ['Victor Thruster Ryuga II', 'Victor P9200 Court Shoes', 'Kizuna Z58 @ 26 lbs'] },
    { name: 'DropShotDiva', xp: 900, avatar: { hair: 'pony', hairColor: '#ff4f8b', skin: '#b97a4f', jersey: 'pink', racket: 'std' }, gear: ['YONEX Arcsaber 11 Play', 'Li-Ning Ranger Court Shoes', 'Yonex BG65 @ 24 lbs'] },
    { name: 'ShuttleNinja', xp: 280, avatar: { hair: 'spiky', hairColor: '#eef0f3', skin: '#7d4a2c', jersey: 'navy', racket: 'std' }, gear: ['Apacs Feather Weight 55', 'Li-Ning Training Shorts', 'Yonex BG65 @ 22 lbs'] }
  ];

  const POLL = {
    question: 'Which badminton string brand should Sports Life Centre feature for next month\'s promotion?',
    options: [
      { id: 'yonex', label: 'Yonex (BG80 / BG66 series)', seed: 96 },
      { id: 'kizuna', label: 'Kizuna (Z58 / Z69)', seed: 41 },
      { id: 'lining', label: 'Li-Ning (No.1 / No.5)', seed: 58 },
      { id: 'ashaway', label: 'Ashaway (Zymax)', seed: 27 }
    ],
    reward: 15
  };

  const GROUP_BUYS = [
    { id: 'gb1', productId: 'r1', target: 10, seedJoined: 9, pct: 30, days: 3 },
    { id: 'gb2', productId: 'f1', target: 15, seedJoined: 9, pct: 30, days: 5 }
  ];

  const FAQ = [
    { q: 'How long does racket stringing take?', a: 'Most racket restrings are ready on the same day if you drop off before 3 pm. During tournament season, allow 1-2 days.' },
    { q: 'What string tension should I choose?', a: 'Beginners usually play best at 18-22 lbs, intermediate players at 23-26 lbs and advanced players at 27 lbs and above. Higher tension needs good technique; ask our technician if unsure.' },
    { q: 'Are your products authentic?', a: 'Yes. All Yonex, Li-Ning, Victor and Apacs products come from authorised distributors and include the original warranty card where applicable.' },
    { q: 'Can I return or exchange an item?', a: 'Unused items in original packaging can be exchanged within 7 days with a receipt. Strung rackets and used shuttlecocks cannot be returned. See the Return & Exchange Policy for details.' },
    { q: 'How long does delivery take?', a: 'Orders within Kelantan arrive in 1-3 working days. Peninsular Malaysia takes 2-5 working days and Sabah / Sarawak 5-7 working days. Store pickup is free.' },
    { q: 'How do points and SLC Coins work?', a: 'You earn Points from purchases (1 point for every RM5), daily check-ins, trivia, voting and Smash Master. Points raise your Athlete Level and can be exchanged for coupons. SLC Coins come from the Spin Wheel, chests and milestones, and buy cosmetic items and rare gear in your Locker Room.' },
    { q: 'Do points and coupons expire?', a: 'Points do not expire. Coupons from the Point Redemptions Store expire 14 days after you redeem them.' },
    { q: 'Can I shop without an account?', a: 'Yes. You can browse everything and check out as a guest. Create a free account to earn points, badges and rewards.' }
  ];

  const EVENTS = [
    { date: '2027-01-16', title: 'SLC New Year Smash Cup (U-18)', text: 'Open singles tournament for school players at Dewan Badminton Tanah Merah. Registration at the counter, RM10 per player.' },
    { date: '2027-02-06', title: 'Free Stringing Clinic', text: 'Our technician shows how string type and tension change your game. Bring your racket, free entry.' },
    { date: '2027-03-01', title: 'Ramadan Late-Night Sale', text: 'Extended hours with up to 25% off selected rackets and shoes after Tarawih.' }
  ];

  const SHOP = {
    name: 'Sports Life Centre',
    address: 'PT 5678, Ground Floor, Jalan Humaira 7, Bandar Baru Tanah Merah, 17500 Tanah Merah, Kelantan',
    phone: '018-983 7338',
    whatsapp: '60189837338',
    mapQuery: 'Bandar Baru Tanah Merah, 17500 Tanah Merah, Kelantan'
  };

  return { CATEGORIES, SKILLS, PRODUCTS, SHOE_SIZES, APPAREL_SIZES, LABOUR_FEE, STRINGS, TENSION_GUIDE, LEVELS, TITLES, MILESTONES,
    REDEMPTIONS, COUPON_DAYS, BADGES, HAIR_STYLES, HAIR_COLORS, SKIN_TONES, JERSEYS, RACKETS, LOCKER_THEMES, RARE_GEAR, WHEEL,
    TRIVIA, STORY, BOTS, POLL, GROUP_BUYS, FAQ, EVENTS, SHOP };
})();
