// Seed 40 test roommate profiles in Delhi, Noida and Gurgaon.
// Usage (from backend/): node scripts/seedProfiles.js [password] [--reset]
//   password  login password for every seed user (default: Test@1234)
//   --reset   delete existing seed users, their profiles and feedback first
// Seed users have emails like seed01@colivio.test. Re-running updates them in place.
// With OPENAI_API_KEY set, bio embeddings are computed in one batch request.
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });
const mongoose = require('mongoose');
const User = require('../models/User');
const Profile = require('../models/Profile');
const MatchFeedback = require('../models/MatchFeedback');
const { embeddingsEnabled, embedTexts } = require('../services/embeddings');

const EMAIL_DOMAIN = 'colivio.test';

// [name, city, area, budgetMin, budgetMax, sleepSchedule, cleanliness, noiseTolerance,
//  guestsFrequency, smokes, okWithSmoker, diet, workMode, interests, bio]
const PROFILES = [
  // ---- Delhi ----
  ['Ananya Sharma', 'Delhi', 'Lajpat Nagar', 9000, 14000, 0.2, 5, 2, 2, false, false, 'vegetarian', 'office', ['yoga', 'reading', 'cooking'], 'Product analyst who is up at 6 for yoga before work. I like a calm, tidy home and cook simple vegetarian meals most evenings.'],
  ['Priya Verma', 'Delhi', 'Malviya Nagar', 10000, 15000, 0.3, 4, 2, 2, false, false, 'vegetarian', 'hybrid', ['reading', 'baking', 'podcasts'], 'Content writer, three days in office. Quiet weekday routine, Sunday baking experiments, always happy to share cookies.'],
  ['Ishita Kapoor', 'Delhi', 'Hauz Khas', 15000, 22000, 0.8, 3, 4, 4, false, true, 'non-vegetarian', 'remote', ['music', 'travel', 'photography'], 'Freelance designer and night owl. I play guitar, travel often and love having friends over for dinner on weekends.'],
  ['Meera Nair', 'Delhi', 'Saket', 12000, 18000, 0.5, 4, 3, 3, false, false, 'eggetarian', 'office', ['running', 'movies', 'cooking'], 'Bank associate from Kochi. Weekend half-marathons, Friday movie nights, and I make a mean egg curry.'],
  ['Sana Qureshi', 'Delhi', 'Jamia Nagar', 7000, 11000, 0.6, 3, 3, 3, false, false, 'non-vegetarian', 'student', ['reading', 'debate', 'movies'], 'Law student at Jamia. Long library days, so I just want a friendly, reasonably clean place to come back to.'],
  ['Kritika Bansal', 'Delhi', 'Rajouri Garden', 11000, 16000, 0.4, 5, 2, 1, false, false, 'jain', 'office', ['meditation', 'reading', 'gardening'], 'Chartered accountant. Very organised, rarely have guests, and I keep a small balcony garden going wherever I live.'],
  ['Neha Rawat', 'Delhi', 'Kalkaji', 9000, 13000, 0.7, 3, 4, 3, false, true, 'non-vegetarian', 'hybrid', ['gaming', 'anime', 'music'], 'Software tester who games late on weekends. Easygoing about noise and mess as long as common areas stay usable.'],
  ['Aditi Joshi', 'Delhi', 'Karol Bagh', 8000, 12000, 0.3, 4, 2, 2, false, false, 'vegetarian', 'student', ['yoga', 'classical dance', 'reading'], 'UPSC aspirant with a strict study schedule. Early to bed, early to rise, and I need quiet evenings.'],
  ['Zoya Khan', 'Delhi', 'Greater Kailash', 18000, 25000, 0.9, 2, 5, 5, true, true, 'non-vegetarian', 'remote', ['music', 'nightlife', 'fashion'], 'Social media strategist, I work odd hours and host often. Looking for someone relaxed and outgoing. I smoke on the balcony.'],
  ['Pooja Mehta', 'Delhi', 'Dwarka', 10000, 14000, 0.4, 4, 3, 2, false, false, 'vegetarian', 'office', ['cooking', 'fitness', 'travel'], 'HR executive near the airport line. I meal-prep on Sundays and go to the gym after work.'],
  ['Riya Malhotra', 'Delhi', 'Lajpat Nagar', 9500, 13500, 0.25, 5, 2, 2, false, false, 'vegetarian', 'office', ['yoga', 'cooking', 'podcasts'], 'Teacher at a primary school. Morning person who likes an orderly kitchen and quiet nights with a podcast.'],
  ['Tanvi Gupta', 'Delhi', 'Mukherjee Nagar', 7000, 10000, 0.6, 3, 3, 2, false, false, 'vegetarian', 'student', ['reading', 'chess', 'music'], 'Preparing for SSC exams. I study late but quietly, and enjoy a game of chess when I take a break.'],
  ['Shreya Das', 'Delhi', 'Chittaranjan Park', 12000, 17000, 0.65, 3, 3, 4, false, true, 'non-vegetarian', 'hybrid', ['art', 'music', 'cooking'], 'Bengali illustrator who loves fish curry and Rabindra Sangeet. Friends visit often, and they usually bring sweets.'],
  ['Divya Arora', 'Delhi', 'Saket', 13000, 19000, 0.5, 4, 3, 3, false, false, 'eggetarian', 'office', ['running', 'travel', 'photography'], 'Consultant who travels for client work twice a month. When home, I run in Saket and edit travel photos.'],
  // ---- Noida ----
  ['Kavya Reddy', 'Noida', 'Sector 62', 10000, 15000, 0.3, 5, 2, 2, false, false, 'vegetarian', 'office', ['yoga', 'reading', 'cooking'], 'Software engineer at an IT park in Sector 62. Morning yoga, home-cooked meals and an early night.'],
  ['Simran Kaur', 'Noida', 'Sector 18', 12000, 18000, 0.7, 3, 4, 4, false, true, 'non-vegetarian', 'hybrid', ['dance', 'music', 'movies'], 'Marketing associate who loves Bhangra classes and weekend get-togethers. Warm, chatty, a bit messy but I clean up.'],
  ['Nidhi Agarwal', 'Noida', 'Sector 137', 9000, 13000, 0.35, 4, 2, 2, false, false, 'jain', 'office', ['meditation', 'reading', 'gardening'], 'Data analyst. Calm and organised, I keep to myself on weekdays and spend weekends with plants and books.'],
  ['Ayesha Siddiqui', 'Noida', 'Sector 50', 11000, 16000, 0.55, 4, 3, 3, false, false, 'non-vegetarian', 'remote', ['cooking', 'reading', 'podcasts'], 'Remote UX researcher. I cook biryani on Sundays and like a quiet space during work calls.'],
  ['Bhavna Chauhan', 'Noida', 'Sector 76', 8000, 12000, 0.4, 4, 2, 2, false, false, 'vegetarian', 'student', ['reading', 'yoga', 'music'], 'Final-year MBA student at a Noida campus. Disciplined routine, quiet study hours, Sunday morning yoga.'],
  ['Lavanya Iyer', 'Noida', 'Sector 62', 10500, 15500, 0.25, 5, 1, 1, false, false, 'vegetarian', 'office', ['classical music', 'yoga', 'reading'], 'Embedded systems engineer and trained Carnatic singer. Very neat, very quiet, early riser.'],
  ['Mansi Tyagi', 'Noida', 'Sector 15', 9000, 14000, 0.6, 3, 3, 3, false, false, 'eggetarian', 'hybrid', ['fitness', 'movies', 'travel'], 'Recruiter, hybrid schedule. Gym in the evening, a movie on Fridays and a road trip whenever I can.'],
  ['Rashi Saxena', 'Noida', 'Sector 44', 14000, 20000, 0.8, 2, 4, 4, false, true, 'non-vegetarian', 'remote', ['gaming', 'music', 'anime'], 'Game developer working remotely with a US team, so my nights are long. Relaxed about mess and noise.'],
  ['Fatima Ansari', 'Noida', 'Sector 63', 7500, 11000, 0.5, 4, 3, 2, false, false, 'non-vegetarian', 'office', ['cooking', 'reading', 'crafts'], 'Customer support lead, day shift. I enjoy cooking, embroidery, and a peaceful home after work.'],
  ['Shalini Pandey', 'Noida', 'Sector 137', 9500, 13500, 0.3, 5, 2, 1, false, false, 'vegetarian', 'office', ['meditation', 'cooking', 'gardening'], 'Quality engineer. I like a spotless kitchen, a quiet evening and tending to my tulsi and money plants.'],
  ['Tara Bhatia', 'Noida', 'Sector 18', 13000, 19000, 0.75, 3, 4, 4, true, true, 'non-vegetarian', 'hybrid', ['nightlife', 'music', 'fashion'], 'Brand manager, social and spontaneous. I smoke occasionally, always outside. Looking for a fun, open-minded flatmate.'],
  ['Gauri Deshpande', 'Noida', 'Sector 50', 11000, 16000, 0.45, 4, 3, 3, false, false, 'vegetarian', 'remote', ['reading', 'podcasts', 'baking'], 'Technical writer from Pune, fully remote. Book club on Saturdays, baking on Sundays, quiet the rest of the week.'],
  ['Komal Yadav', 'Noida', 'Sector 76', 8500, 12500, 0.4, 3, 3, 2, false, false, 'eggetarian', 'student', ['fitness', 'music', 'movies'], 'Engineering student and college basketball player. Out most of the day, friendly when I am home.'],
  // ---- Gurgaon ----
  ['Aarohi Singh', 'Gurgaon', 'DLF Phase 3', 15000, 22000, 0.4, 4, 3, 3, false, false, 'non-vegetarian', 'office', ['fitness', 'travel', 'running'], 'Management consultant in Cyber City. Long days, so I value a clean, low-drama home and morning runs.'],
  ['Nikita Jain', 'Gurgaon', 'Sohna Road', 12000, 17000, 0.3, 5, 2, 2, false, false, 'jain', 'office', ['meditation', 'reading', 'cooking'], 'Finance analyst. Strictly Jain kitchen preferences, very tidy, and I like quiet mornings with a book.'],
  ['Sneha Pillai', 'Gurgaon', 'Golf Course Extension Road', 16000, 24000, 0.6, 4, 3, 3, false, false, 'eggetarian', 'hybrid', ['yoga', 'travel', 'photography'], 'Product manager at a fintech. Weekend treks and photography, weekday yoga. Neat but not obsessive.'],
  ['Mitali Roy', 'Gurgaon', 'Sector 56', 13000, 18000, 0.7, 3, 4, 4, false, true, 'non-vegetarian', 'remote', ['music', 'art', 'cooking'], 'Remote animator. I sketch late into the night and host a monthly potluck. Easygoing about noise.'],
  ['Harleen Gill', 'Gurgaon', 'DLF Phase 4', 18000, 26000, 0.85, 2, 5, 5, true, true, 'non-vegetarian', 'hybrid', ['nightlife', 'music', 'travel'], 'Sales lead who loves a good party. I smoke, I host, I travel, and I want a flatmate who is cool with all three.'],
  ['Deepika Rao', 'Gurgaon', 'Sector 49', 12500, 18000, 0.35, 5, 2, 2, false, false, 'vegetarian', 'office', ['yoga', 'cooking', 'reading'], 'Operations manager at an e-commerce firm. Up early, home by 7, cooking dinner and winding down with yoga.'],
  ['Prerna Sood', 'Gurgaon', 'Sushant Lok', 14000, 20000, 0.5, 4, 3, 3, false, false, 'non-vegetarian', 'office', ['fitness', 'movies', 'travel'], 'Lawyer at a corporate firm. Gym at 7, office till 8, Netflix on weekends. Reliable about chores and rent.'],
  ['Anjali Thakur', 'Gurgaon', 'Sector 14', 10000, 14000, 0.45, 4, 2, 2, false, false, 'vegetarian', 'student', ['reading', 'yoga', 'music'], 'Pursuing a master\'s in design. Quiet, organised, and I sketch or read most evenings.'],
  ['Ruchi Goyal', 'Gurgaon', 'Sohna Road', 11500, 16500, 0.3, 5, 2, 1, false, false, 'vegetarian', 'office', ['meditation', 'gardening', 'reading'], 'Audit associate. Very clean, rarely have visitors, and I unwind with meditation and my plants.'],
  ['Elena D\'Souza', 'Gurgaon', 'DLF Phase 3', 16000, 23000, 0.65, 3, 4, 3, false, true, 'non-vegetarian', 'hybrid', ['music', 'cooking', 'travel'], 'From Goa, working in hospitality tech. I love cooking seafood, live music and spontaneous weekend trips.'],
  ['Vaishnavi Kulkarni', 'Gurgaon', 'Sector 56', 13000, 19000, 0.55, 4, 3, 2, false, false, 'eggetarian', 'remote', ['reading', 'podcasts', 'baking'], 'Remote data scientist. Calm weekday routine, baking on weekends, and happy to share the oven.'],
  ['Jasmine Kaur', 'Gurgaon', 'Golf Course Extension Road', 17000, 25000, 0.75, 3, 4, 4, false, true, 'non-vegetarian', 'office', ['dance', 'fitness', 'nightlife'], 'Airline crew with irregular hours. When I am home I like company, dance workouts and the occasional night out.'],
  ['Payal Mishra', 'Gurgaon', 'Sector 49', 12000, 17000, 0.4, 4, 2, 2, false, false, 'vegetarian', 'hybrid', ['yoga', 'reading', 'cooking'], 'Business analyst, hybrid. Morning yoga, simple vegetarian cooking, a quiet and tidy flat is all I ask.'],
];

const FIELDS = [
  'name', 'city', 'area', 'budgetMin', 'budgetMax', 'sleepSchedule', 'cleanliness', 'noiseTolerance',
  'guestsFrequency', 'smokes', 'okWithSmoker', 'diet', 'workMode', 'interests', 'bio',
];

const emailFor = (i) => `seed${String(i + 1).padStart(2, '0')}@${EMAIL_DOMAIN}`;

const main = async () => {
  const args = process.argv.slice(2);
  const reset = args.includes('--reset');
  const password = args.find((a) => !a.startsWith('--')) || 'Test@1234';

  if (PROFILES.length !== 40) throw new Error(`Expected 40 profiles, found ${PROFILES.length}`);
  const rows = PROFILES.map((values) => Object.fromEntries(FIELDS.map((f, i) => [f, values[i]])));

  await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/colivio');

  if (reset) {
    const seedUsers = await User.find({ email: new RegExp(`@${EMAIL_DOMAIN.replace('.', '\\.')}$`) }).distinct('_id');
    await MatchFeedback.deleteMany({ $or: [{ user: { $in: seedUsers } }, { matchedUser: { $in: seedUsers } }] });
    await Profile.deleteMany({ user: { $in: seedUsers } });
    await User.deleteMany({ _id: { $in: seedUsers } });
    console.log(`Removed ${seedUsers.length} existing seed users`);
  }

  let embeddings = [];
  if (embeddingsEnabled()) {
    try {
      embeddings = await embedTexts(rows.map((r) => r.bio));
      console.log(`Computed ${embeddings.length} bio embeddings`);
    } catch (err) {
      console.warn('Skipping bio embeddings:', err.message);
    }
  } else {
    console.log('OPENAI_API_KEY not set: seeding without bio embeddings');
  }

  for (const [i, { name, ...survey }] of rows.entries()) {
    const email = emailFor(i);
    let user = await User.findOne({ email });
    if (!user) user = new User({ email, role: 'user' });
    user.set({ name, password, role: 'user' });
    await user.save();

    let profile = await Profile.findOne({ user: user._id });
    if (!profile) profile = new Profile({ user: user._id });
    profile.set(survey);
    profile.bioEmbedding = embeddings[i];
    await profile.save();
  }

  console.log(`Seeded ${rows.length} profiles (${emailFor(0)} … ${emailFor(rows.length - 1)}, password "${password}")`);
  await mongoose.disconnect();
};

main().catch(async (err) => {
  console.error('Seeding failed:', err.message);
  await mongoose.disconnect().catch(() => {});
  process.exit(1);
});
