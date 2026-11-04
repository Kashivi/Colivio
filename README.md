Colivio is a co-living web platform that helps women find safe, comfortable accommodation (PGs and flats) and compatible roommates.

It is a full-stack MERN application with four kinds of users:
Features
Role-based sign-up and login for users, sellers, and technicians
Password hashing with bcrypt and token-based authentication with JWT
Separate dashboards for each role, built with React and Tailwind CSS
Property listing and application pages for sellers
Flat and roommate preference surveys (loaded through an external survey widget)
A secured API endpoint for roommate matching (POST /api/omnidium/match-roommates, protected by an API key)
An AI approval controller that uses the OpenAI API with a structured prompt and returns JSON: Good Match, Maybe, or Not Recommended, plus a reason
Tech stack
Frontend: React 19, React Router, Tailwind CSS, Axios, lucide-react
Backend: Node.js, Express 5, Mongoose
Database: MongoDB
Auth and security: JWT, bcrypt, CORS
AI: OpenAI API
Getting started
Prerequisites
Node.js 18 or later
MongoDB running locally (or a MongoDB Atlas connection string)
An OpenAI API key (only needed for the AI approval feature)
1. Clone the repository
bash
git clone <your-repo-url>
cd Colivio
2. Set up the backend
bash
cd backend
npm install

Create a file named .env inside the backend folder:

env
PORT=5000
MONGO_URI=mongodb://localhost:27017/colivio
JWT_SECRET=replace_with_a_long_random_string
OMNIDIUM_SECRET_API_KEY=replace_with_a_secret_key
OPENAI_API_KEY=your_openai_api_key

Start the server:

bash
node server.js

You should see Server running on http://localhost:5000 and MongoDB connected successfully. To check it is working, open http://localhost:5000/api/test in your browser.

3. Set up the frontend

Open a second terminal:

bash
cd frontend
npm install

Create a file named .env inside the frontend folder:

env
REACT_APP_BACKEND_URL=http://localhost:5000

Start the app:

bash
npm start

The app opens at http://localhost:3000.

4. Try it out
Open http://localhost:3000 and choose Sign up.
Register as a user, a seller, or a technician.
Log in to reach that role's dashboard.

Current status and known limitations

This is a personal project that is still in progress.

The roommate-matching endpoint currently returns sample data. The real compatibility algorithm is not implemented yet.
The dashboards for users and admins use mock data for properties and approvals.
The listings and applications pages expect /api/listings and /api/applications endpoints, which are not implemented in the backend yet.
The OpenAI approval controller exists, but its route still needs to be connected in server.js.
The frontend currently calls http://localhost:5000 directly in some components.

Future improvements
Implement real roommate-compatibility scoring using survey data stored in MongoDB
Add listing and application APIs and connect them to the dashboards
Add role-based access control with JWT middleware
Add automated tests and deploy the app to a cloud platform
