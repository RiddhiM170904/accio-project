# 🏏 Krikbuzz Live – Real-Time Cricket Match Centre with AI

A real-time cricket match centre that brings live scores, ball-by-ball commentary, AI-powered insights, fan predictions, leaderboards, and live fan discussions into one platform.

Krikbuzz Live is designed to deliver a fast, interactive cricket experience where fans can follow every delivery, predict match outcomes, compete with other fans, and ask questions about the ongoing match.

## 🚀 Key Features

### 1. Live Match Centre
- Real-time scoreboard with runs, wickets, overs, and run rate.
- Ball-by-ball updates with unique, increasing sequence numbers.
- Live commentary for every delivery.
- Automatic score calculation with legal-ball tracking.
- Always-live demo match (`demo`) powered by a ball simulator.

### 2. Real-Time Communication
- WebSocket-based live score broadcasting.
- Automatic synchronization for all connected fans.
- Reconnection support using the last received sequence number.
- Missed-ball replay to ensure no delivery is skipped.
- Real-time fan chat for each match.

### 3. AI-Powered Features
- **AI Commentary:** Generates contextual one-line commentary using ball data.
- **Ask the Match:** Allows fans to ask questions about match statistics and events.
- **AI Moderation:** Detects and blocks abusive messages before publication.
- **Grounded Responses:** AI answers are generated using stored match data rather than fabricated statistics.

### 4. Fan Predictions
- Predict the total runs scored in the upcoming over.
- Three prediction buckets:
  - `0-5`
  - `6-10`
  - `11+`
- Predictions lock automatically when an over begins.
- One prediction per user per over.
- Scoring system:
  - 10 points for the correct prediction.
  - 3 points for the adjacent prediction.
  - 0 points otherwise.

### 5. Live Leaderboard
- Tracks fan prediction performance.
- Automatically updates scores after each completed over.
- Displays rankings based on accumulated points.

### 6. Authentication & Authorization
- Secure user registration and login.
- JWT-based authentication.
- Role-based access control (`fan` and `admin`).
- Admin-only match simulation endpoint.

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React.js / Next.js |
| Styling | Tailwind CSS |
| Backend | Node.js, Express.js |
| Real-time Communication | WebSockets / Socket.IO |
| Database | MySQL |
| Authentication | JWT, bcrypt |
| AI Integration | Gemini / Groq / OpenRouter |
| Real-time Scaling | Redis Pub/Sub |
| Testing | Jest / Supertest |

*Replace the technologies above with the actual libraries and services used in your implementation.*

---

## 🏗️ System Architecture

```mermaid
flowchart TD
    A[Fan / Admin] --> B[React Web Client]
    B --> C[REST API]
    B <--> D[WebSocket Hub]

    C --> E[Authentication]
    C --> F[Match & Prediction APIs]
    C --> G[Chat & Ask APIs]

    F --> H[(Database)]
    G --> H

    I[Ball Simulator] --> J[Ball Processing Engine]
    J --> H
    J --> D

    J --> K[AI Commentary Service]
    G --> L[AI Moderation]
    G --> M[Grounded Match Q&A]

    D --> N[Connected Fans]
```

### Live Ball Processing Flow

1. The ball simulator generates a delivery for the demo match.
2. The backend validates the delivery and calculates the updated score.
3. The ball is assigned a unique, increasing sequence number.
4. The delivery is persisted in the database.
5. The WebSocket hub broadcasts the ball to connected clients.
6. The frontend updates the scoreboard and ball-by-ball feed.
7. AI commentary is generated asynchronously without blocking live score delivery.

---

## 🔌 API Endpoints

### Health Check
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | Backend health status |

### Authentication
| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/signup` | Register a new user |
| POST | `/api/auth/login` | Authenticate an existing user |

### Matches
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/matches` | Retrieve available matches |
| GET | `/api/matches/:id/balls?since=:seq` | Retrieve balls after a sequence number |
| POST | `/api/matches/:id/simulate` | Trigger match simulation (admin only) |

### Predictions & Leaderboard
| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/matches/:id/predictions` | Submit an over prediction |
| GET | `/api/matches/:id/leaderboard` | Retrieve prediction rankings |

### Chat & AI
| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/matches/:id/chat` | Send a fan chat message |
| POST | `/api/matches/:id/ask` | Ask questions about the match |

### WebSocket

**Connection:**

```text
/ws?matchId=demo&since=120
```

Example ball event:

```json
{
  "type": "ball",
  "seq": 121,
  "innings": 1,
  "over": 5,
  "ball": 2,
  "runs": 4,
  "wicket": false,
  "commentary": "Driven through the covers for four!"
}
```

The `since` parameter enables clients to recover missed deliveries after disconnection.

---

## 🔄 Handling WebSocket Reconnection

Krikbuzz Live uses sequence-based synchronization to prevent missing deliveries.

- Every persisted delivery receives a monotonically increasing sequence number.
- Clients maintain their latest successfully processed sequence number.
- When reconnecting, clients provide that sequence number through the WebSocket connection.
- The server replays all missed deliveries in ascending sequence order.
- Live events are delivered after replay, without gaps or duplicates.

This ensures that fans with unstable internet connections can catch up with the match without losing important updates.

---

## 🤖 AI Implementation

### AI Commentary
- Uses structured delivery information as input.
- Generates short, contextual commentary.
- Runs asynchronously so AI latency does not delay score updates.
- Commentary generation failures do not interrupt the live match feed.

### Ask the Match
The AI question-answering feature uses stored match information as its source of truth.

Example questions:
- Who is the top scorer?
- How many wickets have fallen?
- What is the current run rate?
- How many runs were scored in the previous over?

The backend retrieves relevant statistics from the database and supplies them as context to the AI model. If the requested information is unavailable, the system returns an explicit response instead of inventing statistics.

### AI Chat Moderation
- Incoming messages are checked before publication.
- Abusive content is rejected with HTTP `422`.
- Chat requests are rate-limited to 5 messages per 10 seconds per user.

---

## ⚙️ Installation & Setup

### Prerequisites
- Node.js (18+)
- npm
- MySQL 8+
- Redis (optional, for multi-instance scaling)
- AI provider API key

### 1. Clone the Repository

```bash
git clone <YOUR_REPOSITORY_URL>
cd krikbuzz-live
```

### 2. Install Dependencies

```bash
npm install
```

If the project uses separate frontend and backend directories:

```bash
cd backend
npm install

cd ../frontend
npm install
```

### 3. Configure Environment Variables

Create a `.env` file in the backend directory.

```env
PORT=5000
DATABASE_URL=your_database_url
JWT_SECRET=your_jwt_secret
AI_API_KEY=your_ai_api_key
REDIS_URL=your_redis_url
```

Add the corresponding frontend environment variables if required.

### 4. Start the Backend

```bash
npm run dev
```

### 5. Start the Frontend

```bash
cd frontend
npm run dev
```

### 6. Open the Application

```text
http://localhost:3000
```

The demo match should start generating deliveries automatically, with at least one ball every three seconds.

---

## 🧪 Testing

The following areas should be covered by automated tests:

- User registration and login.
- JWT authentication and role authorization.
- Ball sequence generation and score calculations.
- Legal and illegal delivery handling.
- WebSocket broadcasting and reconnection replay.
- Prediction locking and duplicate submission prevention.
- Prediction scoring and leaderboard updates.
- Chat rate limiting and AI moderation.
- Grounded AI answers and unavailable-data handling.
- Admin-only simulation access.

Run tests:

```bash
npm test
```

---

## 📈 Scalability & Performance

The application is designed with real-time delivery and horizontal scalability in mind.

Potential scaling improvements include:

- Redis Pub/Sub to synchronize WebSocket events across multiple backend instances.
- Database indexing on match IDs and sequence numbers.
- Efficient pagination for historical ball-by-ball data.
- Background workers for AI commentary and moderation.
- Caching frequently requested match statistics.
- Horizontal scaling of stateless API servers.
- WebSocket connection management and load balancing.

For high traffic scenarios, the WebSocket layer can be scaled independently from the REST API, with Redis distributing events between instances.

---

## 🎯 Future Enhancements

- Push notifications for wickets and major match events.
- Progressive Web App (PWA) with offline scorecard access.
- Voice-based Ask the Match.
- AI-generated innings summaries with three key highlights.
- Advanced player statistics and match analytics.
- Redis-backed distributed real-time broadcasting.
- Multi-match support with personalized fan experiences.

---

## 👨‍💻 Project Objective

Krikbuzz Live explores the engineering challenges involved in building a real-time, interactive application that combines persistent event processing, WebSocket communication, AI integration, authentication, and scalable backend architecture.

The primary focus is delivering accurate live updates, reliable reconnection, fair prediction scoring, and AI-powered features grounded in actual match data.

**Built with ❤️ for cricket fans.**

🏏 *Every ball matters. Every second counts.*

## Stage 3: predictions and leaderboard

Stage 3 adds `POST /api/matches/:id/predictions` for authenticated FAN users and `GET /api/matches/:id/leaderboard`. Prediction buckets are `RUNS_0_5`, `RUNS_6_10`, and `RUNS_11_PLUS`. The first delivery event locks that over; six legal deliveries complete and score it atomically. A `leaderboard_update` WebSocket event is emitted after scoring commits.

## Stage 5: Ask the Match

The authenticated endpoint `POST /api/matches/:id/ask` classifies supported cricket questions, queries verified MySQL match data, and returns a grounded answer. Unsupported questions are refused instead of answered from invented statistics. The Match Centre also includes a delayed next-over pulse that uses a React `useState`/`async` hook with a randomized 10–15 second analysis delay for a more realistic live experience.

## MySQL setup

MySQL 8 is the configured database. Update `server/.env` with the password you created for the local MySQL user, then create the database once:

```sql
CREATE DATABASE krikbuzz CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

## Vercel demo mode

The frontend defaults to local demo mode when `VITE_DEMO_MODE` is not set to `false`. It uses `client/src/mock/demoData.json` and can be deployed to Vercel without the backend. Demo login:

```text
admin@gmail.com
admin1234
```

Then run:

```bash
npm run db:migrate
npm run db:seed
```
