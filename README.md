Colivio is a co-living web platform that helps women find safe, comfortable accommodation (PGs and flats) and compatible roommates.

It is a full-stack MERN application with four kinds of users: roommate seekers, sellers (property owners), technicians and admins.

## Features

- Role-based sign-up and login (bcrypt + JWT). Every API request re-checks the account, so suspended or deleted accounts are locked out immediately.
- **Roommate seekers**: fill in a lifestyle survey, get real listings ranked by budget/area fit, apply to places, get roommate matches from a learned model, Like/Pass, see contact details only for mutual matches, rate roommates, and raise maintenance requests for the place they were approved at.
- **Sellers**: publish and manage listings (beds, active/inactive), approve or reject applications (approving takes a bed), and assign technicians to tenants' maintenance requests.
- **Technicians**: accept open requests or work on assigned ones, then mark them resolved.
- **Admins**: live platform statistics, user search and suspension, system health, and the matching-model panel (weights, validation metrics, training history, retrain button).
- A secured server-to-server matching endpoint (`POST /api/omnidium/match-roommates`, API key in `x-omnidium-api-key`).

## How roommate matching works

1. **Hard rules**: same city (with aliases like Gurgaon/Gurugram), overlapping budgets, smoking compatible both ways.
2. **Pairwise features** in [0, 1] (`backend/services/matchFeatures.js`): sleep schedule, cleanliness, noise tolerance, guests, diet, work mode, shared interests, bio similarity, budget overlap and same area. Bio similarity uses OpenAI embeddings when `OPENAI_API_KEY` is set, and local TF-IDF otherwise.
3. **Learned model** (`backend/services/matchModel.js`): logistic regression predicting the chance a user will like a candidate. It is trained on real feedback: Like/Pass on suggestions, plus later roommate ratings (1-5), which count double.
   - *Cold start*: with fewer than 20 labelled pairs the model uses hand-set weights, so early rankings are a sensible weighted average.
   - *Learning*: MAP estimation with a Gaussian prior centred on those weights. A little data nudges them, a lot of data overrides them.
   - *Validation*: with 40+ samples, 20% is held out. The learned model only goes live if its AUC is not worse than the hand-set weights'.
   - *Retraining*: on startup if feedback changed, automatically every 10 feedback events, or from the admin dashboard.
   - *Personalisation*: once a user has 5+ Likes/Passes (with both kinds), a per-user model is fitted on the fly, regularised towards the global model.
4. **Reasons**: the top factors that pushed the score up are shown in plain words.

## Tech stack

- Frontend: React 19, React Router, Tailwind CSS, Axios, lucide-react
- Backend: Node.js, Express 5, Mongoose
- Database: MongoDB
- Auth and security: JWT, bcrypt, CORS
- ML: logistic regression and TF-IDF implemented in the backend (no extra dependencies); optional OpenAI embeddings

## Getting started

Prerequisites: Node.js 18+, MongoDB (local or Atlas). An OpenAI API key is optional.

### Backend

```bash
cd backend
npm install
```

Create `backend/.env`:

```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/colivio
JWT_SECRET=replace_with_a_long_random_string
OMNIDIUM_SECRET_API_KEY=replace_with_a_secret_key
# Optional: better bio similarity via embeddings
OPENAI_API_KEY=
```

```bash
node scripts/createAdmin.js admin@example.com 'StrongPassword' "Your Name"   # first admin
node server.js
```

Check http://localhost:5000/api/test.

### Frontend

```bash
cd frontend
npm install
echo REACT_APP_BACKEND_URL=http://localhost:5000 > .env
npm start
```

The app opens at http://localhost:3000. Sign up as a user, seller or technician, or log in as the admin you created.

### Development data (optional)

`node scripts/seedProfiles.js [password] [--reset]` creates 40 test roommate profiles (`seedNN@colivio.test`) so matching can be tried locally. It is for development only: don't run it against a production database, and use `--reset` to remove them. Matching learns only from real users' feedback.

## Known limitations

- Training features are computed from users' current survey answers, so editing a survey slightly changes that user's past training samples.
- Listing photos are image URLs; there is no file upload yet.
- No automated test suite in the repo yet.
