# BACKEND_FACTS.md

This document contains backend and database facts extracted directly from the codebase of the AI Interview application. Every fact is verifiable in code and accompanied by its exact source file path. Features or architectural components that do not exist in the codebase are explicitly stated as **not implemented**. No secrets, API keys, or real user credentials are included.

---

## 1. Tech Stack & Exact Versions

All versions are extracted directly from `server/package.json` and resolved in `server/package-lock.json`.

| Component | Technology | Exact Version | Source File Reference |
| :--- | :--- | :--- | :--- |
| **Runtime Environment** | Node.js | v22.14.0 (engines unpinned in package.json) | `server/package.json` |
| **Backend Framework** | Express | `5.2.1` | `server/package.json` line 21 |
| **Database** | MongoDB (Atlas / Cloud / Local) | MongoDB Wire Protocol | `server/src/db/db.js` line 1 |
| **Driver / ODM** | Mongoose | `9.9.1` | `server/package.json` line 26 |
| **Distributed Cache / Rate Limiter** | ioredis | `6.0.0` | `server/package.json` line 23 |
| **Database Fallback Rate Limiter**| MongoDB TTL Collection | In-house (`RateLimit` Model) | `server/src/models/rateLimit.model.js` lines 1-30 |
| **AI / LLM SDK** | @google/genai | `2.23.0` | `server/package.json` line 18 |
| **AI LLM Model** | `gemini-3.5-flash-lite` | Runtime configuration | `server/src/services/ai.service.js` line 934 |
| **Schema Validation** | Zod | `4.4.3` | `server/package.json` line 30 |
| **Authentication & Tokens** | jsonwebtoken | `9.0.3` | `server/package.json` line 25 |
| **Password Hashing** | bcrypt | `6.0.0` | `server/package.json` line 19 |
| **CORS Middleware** | cors | `2.8.6` | `server/package.json` line 20 |
| **Email Transport** | nodemailer | `10.0.9` | `server/package.json` line 27 |
| **Environment Configuration** | dotenv | `17.4.2` | `server/package.json` line 22 |
| **Development Monitor** | nodemon | `3.1.14` | `server/package.json` line 33 |
| **Database Migrations** | *Not implemented* | None (managed via Mongoose schemas) | `server/package.json` |
| **Centralized Logging Framework** | *Not implemented* | Uses Node console (`console.log`, `console.error`) | `server/src/app.js` |
| **Cloud Hosting / Serverless** | Vercel Serverless Function | Serverless Function Runtime (`api/index.js`) | `server/vercel.json` lines 1-14 |

---

## 2. Server Folder Structure

Every file in `server/` (excluding `node_modules/`) with its one-line purpose:

```
server/
├── .env                                       # Local environment variables containing database, auth, and API credentials (git-ignored).
├── .env.example                               # Template defining required environment variable keys for configuration.
├── .gitignore                                 # Git rules ignoring local node_modules, .env, and system logs.
├── index.js                                   # Main Node.js server entrypoint that mounts Express app and binds HTTP port.
├── package-lock.json                          # Lockfile with frozen dependency trees and cryptographic package hashes.
├── package.json                               # Project configuration, script definitions, and package dependencies.
├── vercel.json                                # Vercel serverless deployment config routing all traffic to api/index.js with 60s timeout.
├── test-ai-service.js                         # Automated unit/integration tests for AI retry, exponential backoff, and mock responses.
├── test-audit-production.js                   # Automated test script checking database indexes, schemas, and production error formats.
├── test-concurrency.js                        # Concurrency tests validating Compare-and-Swap locks on question generation and answering.
├── test-forgot-password.js                    # Test suite validating password reset token hashing, expiration, and session revocation.
├── test-pagination.js                         # Test suite verifying pagination limits, default page sizes, and score aggregation.
├── test-phases-and-modes.js                   # Tests verifying interview phase progressions and practice vs. mock mode behaviors.
├── test-production-e2e.js                     # End-to-end integration test executing the complete user and interview lifecycle.
├── test-rate-limit.js                         # Test suite validating sliding window rate limiters and 429 response headers.
├── test-resume-handling.js                    # Tests validating resume character limits, storage, and AI prompt inclusion.
├── test-validation.js                         # Tests validating Zod schema validation rules and standard 400 error structures.
├── api/
│   └── index.js                               # Vercel serverless function entrypoint exporting the Express application.
└── src/
    ├── app.js                                 # Express application setup, CORS policy, body parsers, DB hook, routes, and error middleware.
    ├── controllers/
    │   ├── ai.controller.js                   # Controllers testing Gemini connectivity and on-demand interview plan generation.
    │   ├── auth.controller.js                 # Controllers managing user registration, login, email verification, and password resets.
    │   ├── interview.controller.js            # Controllers managing interview CRUD, question progression, answers, and reports.
    │   ├── profile.controllers.js             # Redundant/unused controller file returning partial profile fields (name, email).
    │   └── user.controller.js                 # Active controller fetching the authenticated user's profile record.
    ├── db/
    │   └── db.js                              # MongoDB connection manager caching connection promises across serverless invocations.
    ├── middleware/
    │   ├── auth.middleware.js                 # Authentication middleware validating JWT tokens and revoking sessions after password changes.
    │   ├── error.middleware.js                # Central error handler converting Mongoose, CastError, Zod, and system errors into JSON.
    │   ├── rateLimiter.middleware.js          # Rate limiter middleware factories for IP and user-based request throttling.
    │   └── validate.middleware.js             # Request validation middleware parsing request body, params, and queries with Zod schemas.
    ├── models/
    │   ├── interview.model.js                 # Mongoose model and schema for interviews, conversation items, locking tokens, and final reports.
    │   ├── rateLimit.model.js                 # Mongoose model and schema for rate limiting counters with MongoDB TTL auto-expiry.
    │   └── user.model.js                      # Mongoose model and schema for user credentials, tokens, and bcrypt pre-save hashing.
    ├── routes/
    │   ├── ai.routes.js                       # Route declarations for AI diagnostics and interview plan test endpoints.
    │   ├── auth.routes.js                     # Route declarations for user registration, authentication, verification, and recovery.
    │   ├── interview.routes.js                # Route declarations for interview session management, questions, answers, and completion.
    │   └── user.routes.js                     # Route declarations for retrieving user profile data.
    ├── services/
    │   ├── ai.service.js                      # Gemini LLM integration generating plans, questions, evaluations, follow-ups, and reports.
    │   ├── email.services.js                  # Nodemailer client delivering account verification and password reset emails via SMTP.
    │   └── rateLimitStore.js                  # Storage layer abstracting Redis and MongoDB TTL counters for rate limiting.
    └── validators/
        ├── aiRequest.validator.js             # Zod schema validating ad-hoc interview plan generation request payloads.
        ├── answer.validator.js                # Zod schema validating AI evaluation outputs for candidate answers.
        ├── auth.validator.js                  # Zod schemas validating user registration, login, and password reset requests.
        ├── finalReport.validator.js           # Zod schema validating AI-generated final interview report structures.
        ├── followUp.validators.js             # Zod schema validating AI adaptive follow-up decisions and question models.
        ├── interviewPlan.validator.js         # Zod schema validating structured multi-phase interview strategy plans.
        ├── interviewRequest.validator.js      # Zod schemas validating client inputs for creating, updating, and answering interviews.
        ├── question.validator.js              # Zod schema validating AI-generated interview question payloads.
        └── testInterviewPlanValidator.js      # Standalone verification script testing interview plan schemas against mock objects.
```

---

## 3. Database Collections, Fields, Constraints, and Indexes

The database uses MongoDB managed via Mongoose models (`server/src/models/`). There are three collections.

### 3.1. Collection: `users`
**Model definition:** `server/src/models/user.model.js` lines 4–70.

| Field Name | BSON Type | Required | Default | Constraints & Validations | Purpose |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `_id` | ObjectId | Yes (Auto) | Auto-generated | MongoDB Primary Key | Unique user identifier |
| `name` | String | Yes | None | `trim: true` | User full display name |
| `email` | String | Yes | None | `unique: true`, `trim: true` | Unique login email address |
| `password` | String | Yes | None | `minlength: 6` (bcrypt hashed in pre-save hook) | Hashed password |
| `isVerified` | Boolean | No | `false` | None | Email verification status |
| `verificationToken` | String | No | `undefined` | 32-byte hex crypto string | Email verification token |
| `verificationTokenExpires`| Date | No | `undefined` | 24 hours from issuance | Email verification token expiration |
| `resetPasswordToken` | String | No | `null` | SHA-256 hashed 32-byte hex string | Password reset token |
| `resetPasswordExpires` | Date | No | `null` | 1 hour from issuance | Password reset token expiration |
| `passwordChangedAt` | Date | No | `null` | Set on password reset | Timestamp for revoking stale JWT tokens |
| `createdAt` | Date | Yes (Auto) | Current Date | Mongoose timestamps | Account creation timestamp |
| `updatedAt` | Date | Yes (Auto) | Current Date | Mongoose timestamps | Account update timestamp |

**Pre-save Hook (`server/src/models/user.model.js` lines 56–62):**
- Checks `this.isModified("password")`.
- If modified, hashes password with `bcrypt.hash(this.password, 10)`.

**Indexes (`server/src/models/user.model.js` lines 14, 65, 66):**
1. `{ email: 1 }` (Unique index created by schema).
2. `{ verificationToken: 1 }` with `{ sparse: true }`.
3. `{ resetPasswordToken: 1 }` with `{ sparse: true }`.

**Fake Sample Document (`users`):**
```json
{
  "_id": "67471234567890abcdef1001",
  "name": "Jane Developer",
  "email": "jane.developer@example.com",
  "password": "$2b$10$e8wFvU8Zc8wP1mN3hYq9I.8hDskKx7bXJ9X0M8O9XyL2qP4K8vC5O",
  "isVerified": true,
  "verificationToken": null,
  "verificationTokenExpires": null,
  "resetPasswordToken": null,
  "resetPasswordExpires": null,
  "passwordChangedAt": "2026-11-20T10:00:00.000Z",
  "createdAt": "2026-11-20T09:30:00.000Z",
  "updatedAt": "2026-11-20T10:00:00.000Z"
}
```

---

### 3.2. Collection: `interviews`
**Model definition:** `server/src/models/interview.model.js` lines 3–367.

#### Top-Level Fields (`interviews`)
| Field Name | BSON Type | Required | Default | Constraints & Enum Values | Purpose |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `_id` | ObjectId | Yes (Auto) | Auto-generated | MongoDB Primary Key | Unique interview identifier |
| `user` | ObjectId | Yes | None | `ref: "User"` (Relationship to `users._id`) | Owner of the interview |
| `title` | String | Yes | None | `trim: true` | Display title (defaults to role) |
| `role` | String | Yes | None | `trim: true` | Target job title |
| `mode` | String | No | `"practice"` | Enum: `["practice", "mock"]` | Feedback mode (instant vs. delayed) |
| `currentPhase` | String | No | `"warmup"` | Enum: `["warmup", "resume", "technical", "problem_solving", "behavioral"]` | Current stage of interview |
| `greeting` | String | No | `null` | None | Initial greeting text from AI |
| `difficulty` | String | Yes | None | Enum: `["easy", "medium", "hard"]` | Question difficulty target |
| `jobDescription`| String | No | `""` | Max 10,000 chars (enforced by validator) | Raw job description text |
| `resumeText` | String | No | `""` | Max 50,000 chars (enforced by validator) | Candidate raw resume text |
| `interviewPlan` | Subdocument | No | Nested object | Conforms to `interviewPlanSchema` | Pre-computed interview strategy |
| `conversation` | Array | No | `[]` | Array of `conversationSchema` subdocuments | History of questions & answers |
| `currentQuestion`| Number | No | `0` | None | Counter of questions asked |
| `followUpCount` | Number | No | `0` | Max 2 follow-ups per thread | Counter of follow-ups in phase |
| `status` | String | No | `"in-progress"` | Enum: `["in-progress", "completed"]` | Interview progress state |
| `durationMinutes`| Number | No | `20` | None | Allocated interview duration |
| `expiresAt` | Date | No | `null` | Wall-clock session expiration deadline | Hard cutoff timestamp |
| `questionLock` | Subdocument | No | Nested object | `{ token: String, expiresAt: Date }` | CAS lock for question generation |
| `answerLock` | Subdocument | No | Nested object | `{ token: String, questionId: ObjectId, expiresAt: Date }` | CAS lock for answer evaluation |
| `finalReport` | Subdocument | No | Nested object | Overall score, strengths, weaknesses, tips | Final generated evaluation report |
| `createdAt` | Date | Yes (Auto) | Current Date | Mongoose timestamps | Session creation timestamp |
| `updatedAt` | Date | Yes (Auto) | Current Date | Mongoose timestamps | Last update timestamp |

#### Subdocument: `conversation` Items (`conversationSchema`)
`server/src/models/interview.model.js` lines 3–113:
- `_id`: ObjectId (Auto-generated unique subdocument identifier).
- `question`: String (Required).
- `answer`: String (Default: `""`).
- `phase`: String (Enum: `["warmup", "resume", "technical", "problem_solving", "behavioral"]`, Default: `"warmup"`).
- `is_followup`: Boolean (Default: `false`).
- `based_on`: String (Default: `""`).
- `transition`: String (Default: `null`).
- `headline`: String (Default: `""`).
- `score`: Number (Default: `null`, range 0–100).
- `strengths`: Array of Strings (Default: `[]`).
- `improvements`: Array of Strings (Default: `[]`).
- `subscores`: Subdocument:
  - `structure`: Number (Default: `null`, range 0–100).
  - `depth`: Number (Default: `null`, range 0–100).
  - `impact`: Number (Default: `null`, range 0–100).
  - `relevance`: Number (Default: `null`, range 0–100).
- `stronger_answer`: String (Default: `""`).
- `enough_signal`: Boolean (Default: `false`).
- `reason`: String (Default: `""`).
- `evaluation`: String (Default: `""`, legacy compatibility).
- `weaknesses`: Array of Strings (Default: `[]`, legacy compatibility).
- `status`: String (Enum: `["unanswered", "evaluating", "answered"]`, Default: `"unanswered"`).
- `category`: String (Default: `"technical"`).
- `topic`: String (Default: `""`).
- `decision`: String (Default: `""`).

#### Subdocument: `finalReport`
`server/src/models/interview.model.js` lines 332–353:
- `overallScore`: Number (Default: `null`, range 0–100).
- `strengths`: Array of Strings (Default: `[]`).
- `weaknesses`: Array of Strings (Default: `[]`).
- `recommendations`: Array of Strings (Default: `[]`).

**Indexes (`server/src/models/interview.model.js` lines 360, 363):**
1. `{ user: 1, createdAt: -1, _id: -1 }` (Optimizes user interview history queries and cursor pagination).
2. `{ user: 1, status: 1 }` (Optimizes status filtering and aggregation queries for user stats).

**Fake Sample Document (`interviews`):**
```json
{
  "_id": "6747234567890abcdef1002",
  "user": "67471234567890abcdef1001",
  "title": "Senior Backend Engineer",
  "role": "Senior Backend Engineer",
  "mode": "practice",
  "currentPhase": "technical",
  "greeting": "Hello Jane, welcome to your backend technical interview. Let's begin.",
  "difficulty": "hard",
  "jobDescription": "We are looking for a Node.js engineer with deep MongoDB indexing and distributed systems experience.",
  "resumeText": "Experienced Node.js developer specializing in high-throughput API architectures.",
  "interviewPlan": {
    "interviewStrategy": {
      "primaryFocus": "technical",
      "questionRange": { "minimum": 15, "maximum": 25 }
    },
    "technical": {
      "priority": "critical",
      "topics": ["Event Loop", "MongoDB Locks"],
      "targetDepth": "deep"
    },
    "resumeBased": {
      "priority": "high",
      "areas": ["High-throughput APIs"],
      "targetDepth": "moderate"
    },
    "projectBased": {
      "priority": "high",
      "projects": [
        {
          "name": "Payment Gateway",
          "technologies": ["Node.js", "Redis"],
          "areasToProbe": ["Idempotency"],
          "targetDepth": "deep"
        }
      ]
    },
    "problemSolving": {
      "priority": "high",
      "areas": ["Distributed Locking"],
      "difficulty": "hard"
    },
    "behavioral": {
      "priority": "medium",
      "competencies": ["Incident Response"],
      "scenarioTypes": ["Production Outage"]
    }
  },
  "conversation": [
    {
      "_id": "674734567890abcdef1003",
      "phase": "warmup",
      "question": "Could you briefly describe your background with Node.js and MongoDB?",
      "answer": "I have spent five years building microservices and optimizing database indexes in production.",
      "is_followup": false,
      "based_on": "Resume summary",
      "transition": null,
      "headline": "Clear concise overview with direct relevance",
      "score": 85,
      "strengths": ["Direct and relevant", "Mentions production experience"],
      "improvements": ["Could name specific scale metrics"],
      "subscores": { "structure": 90, "depth": 80, "impact": 85, "relevance": 90 },
      "stronger_answer": "I have spent five years building Node.js microservices handling 10k RPS and tuning MongoDB queries.",
      "enough_signal": true,
      "reason": "Sufficient context to progress to technical phase.",
      "status": "answered",
      "category": "technical",
      "topic": "Background",
      "decision": "new_topic"
    }
  ],
  "currentQuestion": 1,
  "followUpCount": 0,
  "status": "in-progress",
  "durationMinutes": 20,
  "expiresAt": "2026-11-20T10:20:00.000Z",
  "questionLock": { "token": null, "expiresAt": null },
  "answerLock": { "token": null, "questionId": null, "expiresAt": null },
  "finalReport": {
    "overallScore": null,
    "strengths": [],
    "weaknesses": [],
    "recommendations": []
  },
  "createdAt": "2026-11-20T10:00:00.000Z",
  "updatedAt": "2026-11-20T10:02:15.000Z"
}
```

---

### 3.3. Collection: `ratelimits`
**Model definition:** `server/src/models/rateLimit.model.js` lines 3–30.

| Field Name | BSON Type | Required | Default | Constraints & Index | Purpose |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `_id` | String | Yes | Provided | Rate limit key string (e.g. `rl:login:127.0.0.1:user@example.com`) | Unique bucket identifier |
| `hits` | Number | Yes | `1` | Counter of requests in the current window | Hit counter |
| `resetAt` | Date | Yes | None | Standard Date timestamp | Reset timestamp for window |
| `createdAt` | Date | Yes (Auto) | Current Date | Mongoose timestamps (`versionKey: false`) | Bucket creation timestamp |
| `updatedAt` | Date | Yes (Auto) | Current Date | Mongoose timestamps | Bucket update timestamp |

**Indexes (`server/src/models/rateLimit.model.js` line 26):**
1. `{ resetAt: 1 }` with `{ expireAfterSeconds: 0 }` (MongoDB TTL index: documents are automatically deleted by MongoDB when `resetAt <= now`).

**Fake Sample Document (`ratelimits`):**
```json
{
  "_id": "rl:login:192.168.1.50:jane.developer@example.com",
  "hits": 2,
  "resetAt": "2026-11-20T10:15:00.000Z",
  "createdAt": "2026-11-20T10:00:00.000Z",
  "updatedAt": "2026-11-20T10:01:30.000Z"
}
```

---

## 4. API Endpoints

Every endpoint registered in the Express routing tree (`server/src/routes/`):

### 4.1. `GET /`
- **Source:** `server/src/app.js` lines 64–69 (and `server/index.js` lines 6–8)
- **Auth Required:** No
- **Request Body:** None
- **Validation:** None
- **Response Shape (200):**
  ```json
  { "status": "ok", "message": "Welcome to AI interview API" }
  ```
- **Status Codes:** `200`

---

### 4.2. `POST /register`
- **Source:** `server/src/routes/auth.routes.js` lines 31–36, `server/src/controllers/auth.controller.js` lines 10–114
- **Auth Required:** No
- **Middleware:** `registerLimiter` (5 req / 15 min per IP), `validate({ body: registerSchema })`
- **Validation Rules (`registerSchema`):**
  - `name`: string, trimmed, min 2, max 100
  - `email`: string, trimmed, lowercase, valid email, max 255
  - `password`: string, min 6, max 128
  - `strict()`: rejects unknown fields
- **Request Body:**
  ```json
  { "name": "Jane Doe", "email": "jane@example.com", "password": "securepassword123" }
  ```
- **Response Shape (201 Created):**
  ```json
  {
    "message": "Registration successful! Please check your email to verify your account.",
    "emailSent": true,
    "user": { "id": "67471234567890abcdef1001", "name": "Jane Doe", "email": "jane@example.com" }
  }
  ```
- **Status Codes:** `201` (Created), `200` (Existing unverified user resend), `400` (Validation failed), `409` (Verified account already exists), `429` (Rate limit exceeded), `500` (Internal server error)

---

### 4.3. `POST /login`
- **Source:** `server/src/routes/auth.routes.js` lines 38–43, `server/src/controllers/auth.controller.js` lines 116–165
- **Auth Required:** No
- **Middleware:** `loginLimiter` (5 req / 15 min per IP:email), `validate({ body: loginSchema })`
- **Validation Rules (`loginSchema`):**
  - `email`: string, trimmed, lowercase, valid email, max 255
  - `password`: string, min 1, max 128
  - `strict()`: rejects unknown fields
- **Request Body:**
  ```json
  { "email": "jane@example.com", "password": "securepassword123" }
  ```
- **Response Shape (200 OK):**
  ```json
  {
    "message": "Login successful",
    "user": { "id": "67471234567890abcdef1001", "name": "Jane Doe", "email": "jane@example.com" },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
  ```
- **Status Codes:** `200` (OK), `400` (Validation failed), `401` (Invalid credentials), `403` (Unverified email), `429` (Rate limit exceeded), `500` (Internal server error)

---

### 4.4. `GET /verify-email/:token`
- **Source:** `server/src/routes/auth.routes.js` lines 45–50, `server/src/controllers/auth.controller.js` lines 167–200
- **Auth Required:** No
- **Middleware:** `emailVerificationLimiter` (5 req / 15 min per IP), `validate({ params: tokenParamSchema })`
- **Validation Rules (`tokenParamSchema`):** `token`: string, trimmed, min 10, max 256
- **Response Shape (200 OK):**
  ```json
  { "message": "Email verified successfully" }
  ```
- **Status Codes:** `200` (OK), `400` (Invalid or expired token), `429` (Rate limit exceeded), `500` (Server error)

---

### 4.5. `POST /resend-verification`
- **Source:** `server/src/routes/auth.routes.js` lines 52–57, `server/src/controllers/auth.controller.js` lines 202–253
- **Auth Required:** No
- **Middleware:** `emailVerificationLimiter` (5 req / 15 min per IP), `validate({ body: resendVerificationSchema })`
- **Validation Rules (`resendVerificationSchema`):** `email`: string, trimmed, lowercase, valid email, max 255
- **Request Body:**
  ```json
  { "email": "jane@example.com" }
  ```
- **Response Shape (200 OK):**
  ```json
  { "message": "Verification email sent successfully", "emailSent": true }
  ```
- **Status Codes:** `200` (OK), `400` (Already verified), `404` (User not found), `429` (Rate limit exceeded), `502` (SMTP delivery failed), `500` (Server error)

---

### 4.6. `POST /forgot-password`
- **Source:** `server/src/routes/auth.routes.js` lines 60–65, `server/src/controllers/auth.controller.js` lines 255–306
- **Auth Required:** No
- **Middleware:** `passwordResetLimiter` (3 req / 15 min per IP), `validate({ body: forgotPasswordSchema })`
- **Validation Rules (`forgotPasswordSchema`):** `email`: string, trimmed, lowercase, valid email, max 255
- **Request Body:**
  ```json
  { "email": "jane@example.com" }
  ```
- **Response Shape (200 OK - Anti-enumeration identical message):**
  ```json
  { "message": "If an account with that email exists, a password reset link has been sent." }
  ```
- **Status Codes:** `200` (Always returned to prevent user enumeration), `400` (Validation failed), `429` (Rate limit exceeded), `500` (Server error)

---

### 4.7. `POST /reset-password` & `POST /reset-password/:token`
- **Source:** `server/src/routes/auth.routes.js` lines 67–79, `server/src/controllers/auth.controller.js` lines 308–361
- **Auth Required:** No
- **Middleware:** `passwordResetLimiter` (3 req / 15 min per IP), `validate` on token param/body
- **Validation Rules:**
  - `token`: string, min 10, max 256 (in param or body)
  - `password`: string, min 6, max 128
- **Request Body:**
  ```json
  { "token": "a1b2c3d4e5...", "password": "newpassword456" }
  ```
- **Response Shape (200 OK):**
  ```json
  { "message": "Password has been successfully reset. Please log in with your new password." }
  ```
- **Status Codes:** `200` (OK), `400` (Invalid or expired token), `429` (Rate limit exceeded), `500` (Server error)

---

### 4.8. `GET /profile`
- **Source:** `server/src/routes/user.routes.js` lines 8, `server/src/controllers/user.controller.js` lines 3–31
- **Auth Required:** Yes (`authMiddleware`)
- **Request Body:** None
- **Response Shape (200 OK):**
  ```json
  {
    "message": "User profile retrieved successfully",
    "user": {
      "_id": "67471234567890abcdef1001",
      "name": "Jane Doe",
      "email": "jane@example.com",
      "isVerified": true,
      "createdAt": "2026-11-20T09:30:00.000Z",
      "updatedAt": "2026-11-20T10:00:00.000Z"
    }
  }
  ```
- **Status Codes:** `200` (OK), `401` (Unauthorized / expired / invalidated token), `404` (User not found), `500` (Server error)

---

### 4.9. `POST /interviews`
- **Source:** `server/src/routes/interview.routes.js` lines 32–38, `server/src/controllers/interview.controller.js` lines 17–53
- **Auth Required:** Yes (`authMiddleware`)
- **Middleware:** `interviewCreateLimiter` (5 interviews / hr per user), `validate({ body: createInterviewSchema })`
- **Validation Rules (`createInterviewSchema`):**
  - `role`: string, min 2, max 100
  - `difficulty`: enum `["easy", "medium", "hard"]`
  - `jobDescription`: string, min 10, max 10,000
  - `resumeText`: string, optional, nullable, max 50,000
  - `mode`: enum `["practice", "mock"]`, default `"practice"`, optional
- **Request Body:**
  ```json
  {
    "role": "Frontend Developer",
    "difficulty": "medium",
    "jobDescription": "We need a React developer proficient in Tailwind and Next.js.",
    "resumeText": "3 years experience with React and modern frontend web apps.",
    "mode": "practice"
  }
  ```
- **Response Shape (201 Created):**
  ```json
  {
    "message": "Interview created successfully",
    "interview": {
      "_id": "6747234567890abcdef1002",
      "user": "67471234567890abcdef1001",
      "title": "Frontend Developer",
      "mode": "practice",
      "currentPhase": "warmup",
      "role": "Frontend Developer",
      "difficulty": "medium",
      "jobDescription": "...",
      "resumeText": "...",
      "interviewPlan": { "..." : "..." },
      "durationMinutes": 20,
      "expiresAt": "2026-11-20T10:20:00.000Z",
      "currentQuestion": 0,
      "conversation": [],
      "status": "in-progress"
    }
  }
  ```
- **Status Codes:** `201` (Created), `400` (Validation failed), `401` (Unauthorized), `429` (Rate limit exceeded), `500` (AI generation or server error)

---

### 4.10. `GET /interviews`
- **Source:** `server/src/routes/interview.routes.js` lines 40–45, `server/src/controllers/interview.controller.js` lines 59–140
- **Auth Required:** Yes (`authMiddleware`)
- **Middleware:** `validate({ query: getMyInterviewsQuerySchema })`
- **Query Parameters:** `page` (integer >= 1, default 1), `limit` (integer 1–50, default 10)
- **Response Shape (200 OK):**
  ```json
  {
    "message": "Interviews retrieved successfully",
    "interviews": [
      {
        "_id": "6747234567890abcdef1002",
        "title": "Frontend Developer",
        "role": "Frontend Developer",
        "difficulty": "medium",
        "status": "in-progress",
        "currentQuestion": 2,
        "createdAt": "2026-11-20T10:00:00.000Z",
        "updatedAt": "2026-11-20T10:05:00.000Z",
        "durationMinutes": 20,
        "expiresAt": "2026-11-20T10:20:00.000Z",
        "finalReport": { "overallScore": null }
      }
    ],
    "pagination": {
      "total": 1,
      "page": 1,
      "limit": 10,
      "totalPages": 1,
      "hasNextPage": false,
      "hasPrevPage": false
    },
    "stats": {
      "totalInterviews": 1,
      "completedInterviews": 0,
      "inProgressInterviews": 1,
      "averageScore": 0
    }
  }
  ```
- **Status Codes:** `200` (OK), `401` (Unauthorized), `500` (Server error)

---

### 4.11. `GET /interviews/:id`
- **Source:** `server/src/routes/interview.routes.js` lines 47–52, `server/src/controllers/interview.controller.js` lines 146–185
- **Auth Required:** Yes (`authMiddleware`)
- **Validation Rules (`interviewIdParamSchema`):** `id`: 24-character hex MongoDB ObjectId regex
- **Response Shape (200 OK):**
  ```json
  {
    "message": "Interview retrieved successfully",
    "interview": {
      "_id": "6747234567890abcdef1002",
      "user": "67471234567890abcdef1001",
      "title": "Frontend Developer",
      "mode": "practice",
      "currentPhase": "warmup",
      "role": "Frontend Developer",
      "difficulty": "medium",
      "conversation": [ "..." ],
      "expiresAt": "2026-11-20T10:20:00.000Z",
      "remainingSeconds": 900
    }
  }
  ```
- **Status Codes:** `200` (OK), `400` (Invalid ID format), `401` (Unauthorized), `403` (Forbidden / not owner), `404` (Interview not found), `500` (Server error)

---

### 4.12. `PATCH /interviews/:id`
- **Source:** `server/src/routes/interview.routes.js` lines 54–59, `server/src/controllers/interview.controller.js` lines 191–239
- **Auth Required:** Yes (`authMiddleware`)
- **Validation Rules (`updateInterviewSchema`):** Optional updates to `role`, `difficulty`, `jobDescription`, `resumeText` (max 50,000 chars), `mode`
- **Request Body:**
  ```json
  { "difficulty": "hard" }
  ```
- **Response Shape (200 OK):**
  ```json
  {
    "message": "Interview updated successfully",
    "interview": { "..." : "..." }
  }
  ```
- **Status Codes:** `200` (OK), `400` (Validation failed / resume too long), `401` (Unauthorized), `404` (Not found), `500` (Server error)

---

### 4.13. `DELETE /interviews/:id`
- **Source:** `server/src/routes/interview.routes.js` lines 61–66, `server/src/controllers/interview.controller.js` lines 245–272
- **Auth Required:** Yes (`authMiddleware`)
- **Validation Rules (`interviewIdParamSchema`):** 24-char hex ObjectId
- **Response Shape (200 OK):**
  ```json
  { "message": "Interview and associated data deleted successfully" }
  ```
- **Status Codes:** `200` (OK), `401` (Unauthorized), `403` (Forbidden / not owner), `404` (Not found), `500` (Server error)

---

### 4.14. `PATCH /interviews/:id/complete`
- **Source:** `server/src/routes/interview.routes.js` lines 68–73, `server/src/controllers/interview.controller.js` lines 893–945
- **Auth Required:** Yes (`authMiddleware`)
- **Validation Rules (`interviewIdParamSchema`):** 24-char hex ObjectId
- **Request Body:** Optional `{ "timedOut": true }`
- **Response Shape (200 OK):**
  ```json
  {
    "message": "Interview completed successfully",
    "interview": {
      "_id": "6747234567890abcdef1002",
      "status": "completed",
      "finalReport": {
        "overallScore": 82,
        "strengths": ["Clear communication"],
        "weaknesses": ["Needs more edge-case handling"],
        "recommendations": ["Practice concurrency scenarios"]
      }
    }
  }
  ```
- **Status Codes:** `200` (OK), `400` (Already completed or fewer than 5 minimum questions without timeout), `401` (Unauthorized), `404` (Not found), `500` (Server error)

---

### 4.15. `POST /interviews/:id/question`
- **Source:** `server/src/routes/interview.routes.js` lines 75–81, `server/src/controllers/interview.controller.js` lines 278–468
- **Auth Required:** Yes (`authMiddleware`)
- **Middleware:** `questionGenerateLimiter` (15 questions / min per user), `validate({ params: interviewIdParamSchema })`
- **Response Shape (200 OK):**
  ```json
  {
    "message": "Question generated successfully",
    "greeting": "Welcome to your interview.",
    "question": {
      "number": 1,
      "phase": "warmup",
      "question": "Tell me about a challenging bug you diagnosed recently.",
      "is_followup": false,
      "based_on": "Resume experience",
      "transition": null,
      "category": "technical",
      "topic": "Debugging",
      "reason": "Assessing fundamental problem-solving technique"
    }
  }
  ```
- **Status Codes:** `200` (OK), `400` (Completed or previous question unanswered), `401` (Unauthorized), `403` (Forbidden), `404` (Not found), `409` (Concurrent lock contention), `410` (Session expired), `429` (Rate limit exceeded), `500` (Server error)

---

### 4.16. `POST /interviews/:id/answer`
- **Source:** `server/src/routes/interview.routes.js` lines 83–89, `server/src/controllers/interview.controller.js` lines 474–887
- **Auth Required:** Yes (`authMiddleware`)
- **Middleware:** `answerEvaluationLimiter` (15 answers / min per user), `validate({ params: interviewIdParamSchema, body: submitAnswerSchema })`
- **Validation Rules (`submitAnswerSchema`):**
  - `answer`: string, min 1, max 10,000 characters
  - `questionId`: optional 24-char hex ObjectId
- **Request Body:**
  ```json
  { "answer": "I used binary search through git commits to isolate the regression." }
  ```
- **Response Shape (Practice Mode 200 OK):**
  ```json
  {
    "message": "Answer evaluated and next question generated successfully",
    "mode": "practice",
    "evaluation": {
      "score": 88,
      "headline": "Methodical root cause isolation",
      "strengths": ["Systematic approach with git bisect"],
      "improvements": ["Add automated test details"],
      "subscores": { "structure": 90, "depth": 85, "impact": 85, "relevance": 92 },
      "stronger_answer": "I used git bisect to isolate the regression and added an end-to-end regression test.",
      "enough_signal": true,
      "reason": "Clear demonstration of engineering rigor"
    },
    "question": {
      "number": 2,
      "phase": "technical",
      "question": "How did you prevent that issue from recurring in CI?",
      "is_followup": true,
      "based_on": "Regression testing",
      "transition": null
    }
  }
  ```
- **Response Shape (Mock Mode 200 OK):** Evaluation is omitted until final interview completion (`evaluation: undefined`).
- **Response Shape (Interview Completed 200 OK):**
  ```json
  {
    "message": "Interview completed successfully",
    "evaluation": { "..." : "..." },
    "finalReport": { "overallScore": 85, "strengths": ["..."], "weaknesses": ["..."], "recommendations": ["..."] }
  }
  ```
- **Status Codes:** `200` (OK), `400` (No unanswered question or already completed), `401` (Unauthorized), `403` (Forbidden), `404` (Not found), `409` (Already answered or evaluation lock active), `410` (Session expired), `429` (Rate limit exceeded), `500` (Server error)

---

### 4.17. `GET /test-ai`
- **Source:** `server/src/routes/ai.routes.js` lines 16–19, `server/src/controllers/ai.controller.js` lines 5–22
- **Auth Required:** Yes (`authMiddleware`)
- **Request Body:** None
- **Response Shape (200 OK):**
  ```json
  { "message": " Gemini connection successful", "result": "..." }
  ```
- **Status Codes:** `200` (OK), `401` (Unauthorized), `500` (Gemini connection failed)

---

### 4.18. `POST /test-interview-plan`
- **Source:** `server/src/routes/ai.routes.js` lines 21–26, `server/src/controllers/ai.controller.js` lines 24–52
- **Auth Required:** Yes (`authMiddleware`)
- **Validation Rules (`testInterviewPlanSchema`):**
  - `role`: string, min 2, max 100
  - `difficulty`: enum `["easy", "medium", "hard"]`
  - `jobDescription`: string, min 10, max 10,000
  - `resumeText`: string, optional, nullable, max 50,000
- **Response Shape (200 OK):**
  ```json
  {
    "message": "Interview plan generated sucessfully",
    "plan": { "..." : "..." }
  }
  ```
- **Status Codes:** `200` (OK), `400` (Validation failed), `401` (Unauthorized), `500` (AI generation failed)

---

## 5. Middleware Pipeline

Registered in `server/src/app.js` lines 13–76 in the following exact execution order:

```
Incoming Request
   │
   ▼
1. app.set("trust proxy", 1)                     [server/src/app.js:14]
   │ Extracts client IP accurately from X-Forwarded-For headers.
   ▼
2. cors(corsOptions)                             [server/src/app.js:50]
   │ Evaluates req origin against allowed origins and regex.
   ▼
3. express.json({ limit: "1mb" })                [server/src/app.js:53]
   │ Parses JSON body; rejects bodies larger than 1MB with 413.
   ▼
4. DB Connection Middleware                      [server/src/app.js:55-62]
   │ Connects to MongoDB via connectDB() before route execution.
   ▼
5. Route-Specific Middleware Pipelines
   ├── Rate Limiters (registerLimiter, loginLimiter, etc.)
   ├── authMiddleware (JWT extraction, signature & password revocation check)
   └── validate({ body, query, params }) (Zod schema execution)
   ▼
6. Controller Handler Execution
   │
   ▼
7. Global errorMiddleware                        [server/src/app.js:76]
   Normalizes Mongoose CastError, duplicate keys (11000), ZodError, and 500s.
```

### 5.1. CORS Configuration
**File reference:** `server/src/app.js` lines 18–47.
- **Allowed Origins Set:**
  - `https://ai-interview-agent-omega-eight.vercel.app`
  - `https://www.ai-interview-agent-omega-eight.vercel.app`
  - `http://localhost:5173`
  - `http://127.0.0.1:5173`
  - Origin defined by `process.env.CLIENT_URL` (trimmed without trailing slash).
- **Development Wildcard:** In non-production (`NODE_ENV !== "production"`), allows any port on localhost or 127.0.0.1 via regex `/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/`.
- **Options:** `credentials: true`, `methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"]`, `allowedHeaders: ["Content-Type", "Authorization"]`.
- **Blocked Origins:** Emits warning and returns `callback(new Error("Origin <origin> is not allowed by CORS"))`.

### 5.2. Rate Limiting System
**File references:** `server/src/middleware/rateLimiter.middleware.js` lines 1–160, `server/src/services/rateLimitStore.js` lines 1–136.
- **Client IP Extraction:** Evaluates `x-forwarded-for` (first entry), fallback `x-real-ip`, fallback `req.ip` or socket address.
- **Response Headers Set:**
  - `RateLimit-Limit`: Maximum requests permitted in window.
  - `RateLimit-Remaining`: Remaining allowance.
  - `RateLimit-Reset`: Seconds remaining until quota reset.
  - `Retry-After`: Returned with HTTP `429 Too Many Requests` when exceeded.
- **Fail-Open Architecture:** If the rate limit store (Redis or Mongo) throws an error, the exception is caught, logged to `console.error`, and `next()` is called to maintain system availability (`rateLimiter.middleware.js` lines 64–69).
- **Rate Limit Buckets:**
  1. `registerLimiter`: 5 req / 15 min per IP. Key: `rl:register:<ip>`.
  2. `loginLimiter`: 5 req / 15 min per IP:email. Key: `rl:login:<ip>:<email>`.
  3. `emailVerificationLimiter`: 5 req / 15 min per IP. Key: `rl:email-verify:<ip>`.
  4. `passwordResetLimiter`: 3 req / 15 min per IP. Key: `rl:password-reset:<ip>`.
  5. `interviewCreateLimiter`: 5 req / 1 hr per User. Key: `rl:interview:create:<userId>`.
  6. `questionGenerateLimiter`: 15 req / 1 min per User. Key: `rl:interview:question:<userId>`.
  7. `answerEvaluationLimiter`: 15 req / 1 min per User. Key: `rl:interview:answer:<userId>`.

### 5.3. Error Handling Middleware
**File reference:** `server/src/middleware/error.middleware.js` lines 1–43.
- `err.name === "CastError"`: Returns `400` with `{"message": "Invalid resource ID"}`.
- `err.code === 11000`: Returns `409` with `{"message": "Resource already exists"}`.
- `err.name === "ZodError"`: Returns `400` with `{"message": "Validation failed", "errors": [{ "field": "...", "message": "...", "code": "..." }]}`.
- `err.name === "ValidationError"`: Returns `400` with `{"message": err.message}`.
- Default: Returns `500`. In production (`NODE_ENV === "production"`), masks message as `"Internal server error"`; in development, returns `err.message`.

---

## 6. Interview Data Lifecycle

### 6.1. Interview Creation
1. Client sends `POST /interviews` (`interview.controller.js` line 17).
2. Input validated by `createInterviewSchema` (role, difficulty, jobDescription, resumeText, mode).
3. Backend invokes `aiService.generateInterviewPlan()` with role, difficulty, job description, and resume. Gemini generates a structured plan adhering to `interviewPlanSchema` (primary focus, question ranges, topic priorities, target depths).
4. Sets `durationMinutes = 20`.
5. Sets `expiresAt = new Date(Date.now() + 20 * 60 * 1000)`.
6. Sets initial state: `status = "in-progress"`, `currentPhase = "warmup"`, `currentQuestion = 0`, `followUpCount = 0`, `conversation = []`.
7. Saves record to `interviews` collection and returns `201 Created`.

### 6.2. Question Generation Flow
1. Client requests `POST /interviews/:id/question` (`interview.controller.js` line 278).
2. Verifies:
   - Interview exists and is owned by `req.user.userId`.
   - `status === "in-progress"`.
   - `now <= expiresAt` (returns `410 Gone` if expired).
   - `currentQuestion < maximumQuestions`.
   - Last question in conversation has an answer (cannot skip questions).
3. **Lease Acquisition (CAS):** Atomically claims `questionLock` with a 30-second TTL using `Interview.findOneAndUpdate({ "questionLock.token": null, ... })`.
4. Invokes `aiService.generateQuestion()` outside database lock.
5. **Atomic Commit (CAS):** Pushes new question into `conversation` array, increments `currentQuestion`, updates `currentPhase`, and clears `questionLock`.

### 6.3. Answer Submission & Adaptive Progression
1. Client sends `POST /interviews/:id/answer` with `{ "answer": "..." }` (`interview.controller.js` line 474).
2. Verifies ownership, session expiry, and ensures current question status is `"unanswered"`.
3. **Lease Acquisition (CAS):** Claims `answerLock` with a 60-second TTL and sets `conversation.$.status = "evaluating"`.
4. Evaluates answer via `aiService.evaluateAnswer()` to generate scores (overall 0–100 and subscores: structure, depth, impact, relevance), headline, strengths, improvements, and stronger answer.
5. **Adaptive Progression Logic:**
   - **Case A (Maximum reached >= 15):** Generates final report via `aiService.generateFinalReport()`, sets `status = "completed"`.
   - **Case B (Adaptive Follow-up):** Invokes `aiService.generateFollowUp()`.
     - If decision is `complete` and `currentQuestion >= 5`: generates final report and completes interview.
     - If decision is `follow_up` and `followUpCount < 2`: stays in current phase, pushes follow-up question into `conversation`, increments `followUpCount`.
     - Otherwise (`new_topic`): computes next phase via `determineNextPhase()` (`warmup` -> `resume` -> `technical` -> `problem_solving` -> `behavioral`), resets `followUpCount = 0`, generates next question.
6. **Atomic Commit (CAS):** Updates `conversation`, clears `answerLock`. In `mock` mode, suppresses evaluation object from response.

### 6.4. Interview Completion
- Occurs either automatically via question limits in `submitAnswer` or explicitly via `PATCH /interviews/:id/complete` (`interview.controller.js` line 893).
- Requires at least 5 questions answered unless session is timed out (`timedOut: true` or `now >= expiresAt`).
- Invokes `aiService.generateFinalReport(interview)` to calculate `overallScore`, `strengths`, `weaknesses`, and `recommendations`.
- Sets `status = "completed"`.

### 6.5. Deletion & Data Retention
- Initiated via `DELETE /interviews/:id` (`interview.controller.js` line 245).
- Verifies `interview.user.toString() === req.user.userId`.
- Executes hard delete: `Interview.findByIdAndDelete(id)`.
- Cascading deletion across related collections: *Not implemented* (interviews do not spawn child documents outside their own document).

---

## 7. Session State & Timer Management

- **Deadline Storage:** Stored as absolute wall-clock timestamp `expiresAt` (Date) on the `Interview` document (`server/src/models/interview.model.js` line 301).
- **Calculation:** Initialized as `new Date(Date.now() + durationMinutes * 60 * 1000)` where `durationMinutes` defaults to `20` (`interview.controller.js` lines 29–30).
- **Remaining Time Calculation:** Calculated on `GET /interviews/:id` (`interview.controller.js` lines 171–176):
  ```javascript
  const effectiveExpiresAt = interview.expiresAt || new Date(interview.createdAt.getTime() + 30 * 60 * 1000);
  interviewObj.remainingSeconds = Math.max(0, Math.floor((new Date(effectiveExpiresAt).getTime() - now.getTime()) / 1000));
  ```
- **Session Expiration Enforcement:** Any call to `POST /interviews/:id/question` or `POST /interviews/:id/answer` checks `now > new Date(effectiveExpiresAt)`. If expired, returns `410 Gone` with `{ "message": "Interview session has expired. Time limit exceeded.", "isExpired": true }`.
- **Resuming Sessions:** Resuming an interview is done by reading the latest state via `GET /interviews/:id`. If the session is within `expiresAt` and `status === "in-progress"`, the client renders the unanswered question or prompts for the next.
- **Session Pauses:** *Not implemented*. The timer runs continuously against absolute wall-clock time; there is no pause field, elapsed pause accumulator, or freeze mechanism in the schema.

---

## 8. Integration Points

### 8.1. Authentication Integration
**Files:** `server/src/controllers/auth.controller.js`, `server/src/middleware/auth.middleware.js`, `server/src/models/user.model.js`.
- **JWT Signing:** Uses `jsonwebtoken` with secret from `process.env.JWT_SECRET` and expiration from `process.env.JWT_EXPIRES_IN || "1h"`. Payload contains `{ userId: user._id }`.
- **Password Hashing:** Uses `bcrypt` with cost factor `10` via Mongoose pre-save hook.
- **Session Invalidation:** In `auth.middleware.js` lines 23–34, inspects `user.passwordChangedAt`. If token issuance time (`decoded.iat`) is before `passwordChangedAt`, the token is rejected with `401 Unauthorized` (`"Password was recently changed. Please log in again."`).
- **Reset Token Security:** Generates raw 32-byte hex crypto token (`crypto.randomBytes(32)`), stores SHA-256 hash (`crypto.createHash("sha256").update(token).digest("hex")`) in `resetPasswordToken` with 1-hour expiration.

### 8.2. AI / LLM Module Integration (Gemini)
**Files:** `server/src/services/ai.service.js`, `server/src/controllers/interview.controller.js`.
- **Client Initialization:** `new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY?.trim() })`.
- **Model:** `gemini-3.5-flash-lite`.
- **Functions Provided to Controllers:**
  1. `generateInterviewPlan({ role, difficulty, jobDescription, resumeText })`
  2. `generateQuestion(interview, targetPhase)`
  3. `evaluateAnswer(interview, question, answer)`
  4. `generateFollowUp(interview, question, answer, evaluation)`
  5. `generateFinalReport(interview)`
- **Error Classification (`isRetryableError`):**
  - **Permanent Errors (No retries, fails immediately):** HTTP 400, 401, 403, 404; errors with messages containing `"api_key_invalid"`, `"unauthenticated"`, `"permission_denied"`, `"invalid_argument"`.
  - **Transient Errors (Retried with backoff):** HTTP 429, 500, 502, 503, 504; messages containing `"rate limit"`, `"resource_exhausted"`, `"unavailable"`, `"timeout"`, `"deadline_exceeded"`, `"econnreset"`.
- **Retry Mechanism (`callGeminiWithRetry`):**
  - Up to 3 retry attempts.
  - Exponential backoff: `Math.min(maxBackoffMs, initialBackoffMs * Math.pow(2, attempt)) + jitter`.
  - Respects HTTP `Retry-After` header if provided by Gemini response.
  - Wrapped with timeout guard: `withTimeout(promise, 45000, "Gemini API Call")` (45-second execution limit).
- **JSON Sanitization (`parseCleanJsonResponse`):** Strips markdown fences (````json ... ````), extracts bracketed JSON, handles single quotes and trailing commas.
- **Failure Handling:** If `generateFollowUp` fails, falls back gracefully to `{ decision: "new_topic" }` (`interview.controller.js` lines 707–712).

### 8.3. Email Service Integration (Nodemailer)
**File:** `server/src/services/email.services.js`.
- **Transport Configuration:** Created via `nodemailer.createTransport` connecting to SMTP host (`SMTP_HOST || "smtp.gmail.com"`), port (`SMTP_PORT || 465`), SSL (`SMTP_SECURE`), and auth credentials (`SMTP_USER`, `SMTP_PASS`).
- **Templates:** HTML emails for account verification (`/verify-email/:token`) and password reset (`/reset-password/:token`).
- **Failure Handling:** Email sending errors in registration do not roll back user creation; `emailSent: false` is returned in the response allowing manual resend (`auth.controller.js` lines 86–105).

---

## 9. Query Patterns & Aggregations

**File:** `server/src/controllers/interview.controller.js` lines 80–118.

### 9.1. History & Dashboard Pagination
Executed concurrently via `Promise.all`:
```javascript
// 1. Paginated interviews fetch with field projection & lean cursor
Interview.find({ user: userId })
  .sort({ createdAt: -1, _id: -1 })
  .skip((page - 1) * limit)
  .limit(limit)
  .select(
    "_id title role difficulty status currentQuestion createdAt updatedAt durationMinutes expiresAt conversation.phase conversation.score conversation.subscores conversation.reason finalReport.overallScore"
  )
  .lean();

// 2. Count total user interviews
Interview.countDocuments({ user: userId });

// 3. Count completed interviews
Interview.countDocuments({ user: userId, status: "completed" });

// 4. Count in-progress interviews
Interview.countDocuments({ user: userId, status: "in-progress" });

// 5. Aggregate average overall score
Interview.aggregate([
  {
    $match: {
      user: new mongoose.Types.ObjectId(userId),
      status: "completed",
      "finalReport.overallScore": { $ne: null },
    },
  },
  {
    $group: {
      _id: null,
      avgScore: { $avg: "$finalReport.overallScore" },
    },
  },
]);
```
- **Sorting:** `{ createdAt: -1, _id: -1 }` (matches compound index `{ user: 1, createdAt: -1, _id: -1 }`).
- **Limits:** Hard clamp between 1 and 50 items per page (default 10).

---

## 10. Data Layer Security

1. **Input Validation:** Every mutating endpoint runs Zod schema validation via `validate.middleware.js` before reaching controller logic. Schemas use `.strict()` to forbid extraneous or malicious attributes.
2. **MongoDB Injection Protection:**
   - ObjectIds are validated via regex `/^[0-9a-fA-F]{24}$/` before querying (`interviewRequest.validator.js` line 4).
   - Parameters are passed as literal object properties to Mongoose finders rather than evaluating unescaped expressions.
3. **Data Ownership Checks (Tenant Isolation):**
   - Every interview lookup validates that the document's `user` field equals `req.user.userId`.
   - If user ID does not match, controllers return HTTP `403 Forbidden` (`{"message": "You are not authorized to access this interview"}`).
4. **Data Deletion:** Hard deletion via `Interview.findByIdAndDelete(id)` completely removes the interview and all nested subdocuments.
5. **Personal Data Stored:**
   - `User`: Name, email, bcrypt password hash.
   - `Interview`: Full candidate resume text (`resumeText`, up to 50k characters), answers given during session.

---

## 11. Configuration & Deployment

### 11.1. Environment Variable Names
Extracted from code references across `server/src/` and `server/.env.example` (no values included):
- `PORT` (Default: `3000`)
- `NODE_ENV` (`production` vs. `development`)
- `CLIENT_URL` (Frontend URL for CORS and email links)
- `MONGODB_URI` (MongoDB connection connection string)
- `JWT_SECRET` (HMAC secret for signing authentication tokens)
- `JWT_EXPIRES_IN` (Token expiration string, e.g. `"1h"`)
- `GEMINI_API_KEY` (Google Gemini AI API key)
- `SMTP_HOST` (SMTP server hostname)
- `SMTP_PORT` (SMTP server port, e.g. `465` or `587`)
- `SMTP_SECURE` (`true` or `false`)
- `SMTP_USER` / `EMAIL_USER` (SMTP username)
- `SMTP_PASS` / `EMAIL_PASS` (SMTP application password)
- `EMAIL_FROM` (Display sender in emails)
- `REDIS_URL` (Redis connection URI for ioredis rate limiting)
- `UPSTASH_REDIS_REST_URL` (Documented in `.env.example`)
- `UPSTASH_REDIS_REST_TOKEN` (Documented in `.env.example`)

### 11.2. Local vs. Vercel Serverless Deployment
- **Local Deployment (`server/index.js`):** Runs as a persistent Node.js process listening on `process.env.PORT || 3000`. Catches `EADDRINUSE` errors with instructions to kill conflicting processes.
- **Vercel Serverless Deployment (`server/vercel.json`, `server/api/index.js`):**
  - Configures `api/index.js` function with `maxDuration: 60` seconds.
  - Rewrites all paths `/(.*)` to `/api/index.js`.
  - App exports Express instance without calling `app.listen()` directly.

### 11.3. Database Connection Handling
**File:** `server/src/db/db.js` lines 1–33.
- Implements a singleton promise cache (`let connectionPromise`).
- In serverless environments, checks `mongoose.connection.readyState === 1`. If already connected, reuses the active socket pool without reconnecting.
- Configures `serverSelectionTimeoutMS: 30000`.

---

## 12. Automated Test Inventory

There are 10 test scripts in `server/`:

| Test File | Command / Execution | Area Tested | Key Assertions & Scenarios |
| :--- | :--- | :--- | :--- |
| `test-ai-service.js` | `node test-ai-service.js` | Gemini AI Service | Tests transient vs permanent error classification, Retry-After extraction, backoff with jitter, retry on 429/503, fast fail on 400/401/403, timeout handling, markdown fence stripping, and mock calls. |
| `test-audit-production.js` | `node test-audit-production.js` | Production Audit | Checks compound indexes on `User` and `Interview`, Zod schema validations, development vs production error masking, session revocation on password change, rate limiters. |
| `test-concurrency.js` | `node test-concurrency.js` | Race Conditions & Locks | Fires 5 simultaneous `getNextQuestion` calls to verify only 1 succeeds and 4 return 409; tests lock release on failure; fires 5 simultaneous `submitAnswer` calls; prevents double-answering. |
| `test-forgot-password.js` | `node test-forgot-password.js` | Password Recovery | Tests reset token generation, SHA-256 hashing, token expiration, single-use token consumption, and JWT invalidation for sessions older than `passwordChangedAt`. |
| `test-pagination.js` | `node test-pagination.js` | Pagination & Stats | Verifies default page and limit sizes, 50-item limit clamping, sorting by `{ createdAt: -1, _id: -1 }`, MongoDB score aggregation, and status count accuracy. |
| `test-phases-and-modes.js` | `node test-phases-and-modes.js` | Phases & Modes | Verifies phase transitions (`warmup` -> `resume` -> `technical` -> `problem_solving` -> `behavioral`) and practice vs mock mode (mock mode suppresses evaluation in response until final report). |
| `test-production-e2e.js` | `node test-production-e2e.js` | Full System E2E | Exercises registration, email verification, login, interview creation, question generation, answer evaluation, follow-up loop, and final report generation. |
| `test-rate-limit.js` | `node test-rate-limit.js` | Rate Limiters | Tests sliding window rate limits, Redis and Mongo store fallbacks, response headers (`RateLimit-Limit`, `RateLimit-Remaining`, `RateLimit-Reset`), and HTTP 429 responses. |
| `test-resume-handling.js` | `node test-resume-handling.js` | Resume Handling | Validates 50,000 character limit enforcement on resumes, proper storage in database, and inclusion of resume context in AI interview planning prompts. |
| `test-validation.js` | `node test-validation.js` | Zod Validation | Validates request schemas across all endpoints, verifying HTTP 400 status code and standard error formatting on invalid inputs. |

---

## 13. Known Limitations, Discrepancies, and Code Observations

1. **Unused / Duplicate Controller:** `server/src/controllers/profile.controllers.js` exists in the repository, but `server/src/routes/user.routes.js` imports `getProfile` from `server/src/controllers/user.controller.js`. The file `profile.controllers.js` is unreferenced.
2. **Shadowed Route Definition:** Both `server/src/app.js` (line 64) and `server/index.js` (line 6) define `GET /`. Because `app.js` routes are mounted before `index.js`, the JSON response `{ status: "ok", message: "Welcome to AI interview API" }` is returned, shadowing `index.js`'s plain text response.
3. **Redis Environment Variable Discrepancy:** `server/.env.example` lists `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN`, but `server/src/services/rateLimitStore.js` (line 90) checks `process.env.REDIS_URL` for `ioredis`. If only Upstash REST variables are provided, Redis initialization is skipped and rate limiting defaults to MongoDB TTL.
4. **Question Range Discrepancy:** `interviewPlanSchema` (`server/src/validators/interviewPlan.validator.js` lines 29–30) requires `minimum: z.number().int().min(15)` and `maximum: z.number().int().max(25)`. However, `interview.controller.js` (lines 648–649) defaults to `minimumQuestions = 5` and `maximumQuestions = 15` during runtime answer processing.
5. **Database Migrations:** Not implemented. No migration framework (such as `migrate-mongo`) is installed. Index and schema modifications rely strictly on Mongoose runtime auto-indexing.
6. **Centralized Logging:** Not implemented. No structured logging library (Winston, Pino) is used for HTTP requests. The server relies on Node's native `console.log`, `console.warn`, and `console.error`.
7. **Interview Timer Pausing:** Not implemented. The session deadline is strictly wall-clock bound via `expiresAt`.

---

## 14. Architectural Diagram Specifications (Text-Described)

### 14.1. Entity-Relationship (ER) Diagram
- **`User` (1) ───< (Many) `Interview`**:
  - `User._id` is referenced by `Interview.user` as a Foreign Key relationship.
  - Deletion of a `User` does not automatically cascade-delete `Interview` documents (cascade delete is not implemented).
- **`Interview` (1) ───< (Embedded Many) `conversationSchema`**:
  - `conversation` items are embedded subdocuments within `Interview`, each having an individual `_id`.
- **`Interview` (1) ───1 (Embedded) `interviewPlan`**:
  - Structured subdocument storing multi-phase plan strategies and topic priorities.
- **`Interview` (1) ───1 (Embedded) `finalReport`**:
  - Structured subdocument holding final score and recommendations.
- **`RateLimit` (Standalone)**:
  - Key-value counter collection indexed with MongoDB TTL for sliding window rate limiting; no foreign key relationships.

### 14.2. Request Flow Architecture
- **Step 1:** Client sends HTTP Request over HTTPS.
- **Step 2:** Reverse Proxy (Vercel Edge / Cloudflare / Nginx) terminates SSL and sets `X-Forwarded-For`.
- **Step 3:** Express application executes `app.set("trust proxy", 1)`.
- **Step 4:** `cors` middleware evaluates request origin against whitelist and development regex.
- **Step 5:** `express.json({ limit: "1mb" })` parses JSON body; blocks payloads > 1MB.
- **Step 6:** DB Middleware checks Mongoose `readyState === 1`; reuses existing connection or executes `connectDB()`.
- **Step 7:** Route-level Rate Limiter checks Redis or MongoDB TTL collection; blocks with `429` if exceeded.
- **Step 8:** `authMiddleware` verifies JWT Bearer token and checks if issued before `passwordChangedAt`.
- **Step 9:** `validate` middleware parses `req.body`, `req.params`, and `req.query` with Zod schemas.
- **Step 10:** Controller executes business logic, acquiring CAS leases on `Interview` documents for atomic operations.
- **Step 11:** Controller calls external services: `@google/genai` (with 45s timeout and 3 retries) and `nodemailer`.
- **Step 12:** Response is returned to client, or forwarded to `errorMiddleware` for status code and error payload formatting.

### 14.3. Interview State Machine
- **State 1: Initializing**: Created via `POST /interviews` with `status: "in-progress"`, `currentPhase: "warmup"`, `currentQuestion: 0`.
- **State 2: Awaiting Question**: `currentQuestion` has no unanswered question in `conversation`. Triggered by `POST /interviews/:id/question`.
- **State 3: Generating Question**: `questionLock` CAS lease acquired. AI generates question. Conversation updated.
- **State 4: Awaiting Answer**: Question presented with `conversation.status: "unanswered"`.
- **State 5: Evaluating Answer**: `answerLock` CAS lease acquired. `conversation.status: "evaluating"`. Gemini generates score and subscores.
- **State 6: Phase Transition / Follow-up**:
  - If `decision === "follow_up"` and `followUpCount < 2`: stays in phase, appends follow-up question.
  - If `decision === "new_topic"`: transitions phase (`warmup` -> `resume` -> `technical` -> `problem_solving` -> `behavioral`), appends next question.
- **State 7: Completed**: Triggered when `currentQuestion >= 15`, or adaptive decision completes (>= 5 questions), or via `PATCH /interviews/:id/complete`. Sets `status: "completed"` and stores `finalReport`.
- **State 8: Expired**: Wall-clock time exceeds `expiresAt`. Any attempt to request question or submit answer returns `410 Gone`.

### 14.4. Deployment Architecture
- **Vercel Serverless Production:**
  - Client Browser ──> Vercel Edge CDN / DNS ──> Serverless Node.js Runtime (`/api/index.js`).
  - Serverless Instance ──> MongoDB Atlas (via cached Mongoose connection pool).
  - Serverless Instance ──> Upstash Redis (Optional rate limit counter via `REDIS_URL`).
  - Serverless Instance ──> Google Gemini API (`@google/genai` over HTTPS).
  - Serverless Instance ──> Gmail SMTP (`smtp.gmail.com:465` over SSL).
- **Local Monolithic Development:**
  - Client Browser (`localhost:5173`) ──> Node.js Express process (`localhost:3000` via `index.js`).
  - Express Process ──> Local/Atlas MongoDB + Google Gemini API + Gmail SMTP.

### 14.5. API Resource Map
- **Auth Resource (`/`)**:
  - `POST /register`
  - `POST /login`
  - `GET /verify-email/:token`
  - `POST /resend-verification`
  - `POST /forgot-password`
  - `POST /reset-password`
  - `POST /reset-password/:token`
- **User Resource (`/`)**:
  - `GET /profile`
- **Interview Resource (`/interviews`)**:
  - `POST /interviews` (Create session)
  - `GET /interviews` (List & paginate sessions)
  - `GET /interviews/:id` (Get session details & timer)
  - `PATCH /interviews/:id` (Update session metadata)
  - `DELETE /interviews/:id` (Delete session)
  - `PATCH /interviews/:id/complete` (Finalize session & generate report)
  - `POST /interviews/:id/question` (Generate next question)
  - `POST /interviews/:id/answer` (Submit answer & evaluate)
- **Diagnostics & AI Testing (`/`)**:
  - `GET /` (Health check)
  - `GET /test-ai` (Gemini connection test)
  - `POST /test-interview-plan` (Ad-hoc plan generation)
