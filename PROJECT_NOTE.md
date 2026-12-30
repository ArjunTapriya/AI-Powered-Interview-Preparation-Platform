# AI-Powered Interview Preparation Platform - Project Documentation

This note provides a comprehensive overview of the technologies used in the project, the file-wise execution flow, and how each architectural component works together.

---

## 1. Technologies Used

The project is built on a modern, type-safe Client-Server architecture.

### **Frontend Stack**
- **Core:** React (v19) & Vite for fast build and HMR.
- **Language:** TypeScript for type safety across components.
- **Styling:** Tailwind CSS combined with Vanilla CSS (`src/index.css`) for custom glassmorphism and animations.
- **State & Data Fetching:** React Query (`@tanstack/react-query`) for API caching and React Context (`AppContext`) for global state like Auth.
- **Routing:** React Router DOM (v7) for client-side routing.
- **Visuals & Charts:** Recharts for analytics scorecards, Framer Motion for smooth micro-animations, and Canvas Confetti for success states.
- **Icons & Markdown:** Lucide React for UI icons and React Markdown for rendering AI responses.

### **Backend Stack**
- **Core:** Node.js (v20+) & Express.js (v5.1).
- **Language:** TypeScript for type-safe backend logic matching frontend interfaces.
- **Database & ORM:** PostgreSQL managed via Supabase, with Prisma ORM (`@prisma/client`) as the type-safe database client.
- **Authentication:** Supabase SSR / Supabase-js, supplemented with JWT and bcrypt.
- **AI Integration:** Google Gemini API (`gemini-2.0-flash-lite`, `gemini-flash-lite-latest`) accessed natively via `fetch`.
- **Data Extraction & Tools:** 
  - `leetcode-query` for extracting coding problem data.
  - `pdf-parse` & `pdfkit` for document processing and report generation.
  - `multer` for handling file uploads.
  - `swagger-jsdoc` & `swagger-ui-express` for API documentation.

---

## 2. Project Flow (User to Data Extraction to API Call)

The system follows a structured flow for every practice session, moving from the frontend interface to backend services, data extraction, and AI processing.

### **Phase 1: User Onboarding & Auth Flow**
1. **User Action:** The user logs in via the Frontend UI.
2. **Component Execution:** The Auth components authenticate via Supabase.
3. **State Management:** The frontend `AppContext` stores the secure JWT.
4. **Analytics Tracking:** A global tracker issues a heartbeat request (`POST /analytics/activity/heartbeat`) every 30 seconds to the backend, which updates the `activity_logs` table via Prisma to track practice time.

### **Phase 2: Data Extraction & Session Initialization**
1. **User Action:** The user selects a topic (e.g., DSA or System Design) and starts a Mock Interview.
2. **API Call:** Frontend sends `POST /interviews/session`.
3. **Backend Logic:** The Express controller creates a new session in the Database (status: `IN_PROGRESS`). 
4. **Data Extraction:** If applicable, tools like `leetcode-query` might be used to fetch problem descriptions and starter code templates.
5. **Response:** The backend returns the Session Context and Starter Code to the frontend Editor workspace.

### **Phase 3: Interactive Mentorship & Gemini API Flow (File-Wise)**
While the user writes code, they can ask the AI mentor for help.
1. **Frontend Action:** User types a message or requests a hint in the UI workspace.
2. **API Call:** Frontend sends a message to the backend mentor endpoint.
3. **Service Layer (`backend/src/modules/ai/mentor-agent.service.ts`):** 
   - `MentorAgentService.getMentorResponseStream` is invoked.
   - It retrieves the previous conversation context and execution history via `aiContextBuilderService`.
   - It appends the user's current editor code.
4. **Provider Layer (`backend/src/modules/ai/ai.providers/gemini.provider.ts`):** 
   - `GeminiProvider.chatStream` receives the assembled prompt.
   - It makes a standard HTTP `POST` request to `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash-lite:streamGenerateContent` using the server's `GEMINI_API_KEY`.
   - It utilizes Server-Sent Events (SSE) to stream the AI's response tokens chunk-by-chunk back to the service layer.
5. **Response Delivery:** The Express route pipes this stream back to the Frontend, which renders the markdown response progressively.

### **Phase 4: Final Evaluation & Report Generation**
1. **User Action:** The user taps "Submit Interview".
2. **API Call:** Frontend sends `POST /interviews/:id/submit` containing the final code and transcript.
3. **Evaluation Process:** 
   - The backend changes the session status to `COMPLETED`.
   - It triggers the evaluation service.
   - The `GeminiProvider.evaluate` function is called, using `gemini-flash-lite-latest` with a strict JSON `responseMimeType`. It compares the submitted code against best practices and analyzes the voice/text transcript for filler words and communication skills.
4. **Database Saving:** The structured evaluation results are saved via Prisma into the `EvaluationReport` table.
5. **Frontend Rendering:** The user is redirected to the `/evaluation` route. The `EvaluationReport.tsx` component fetches this data and renders the overall score, radial metric charts, and side-by-side code comparisons.

---

## 3. How Each Component Works

- **Frontend UI Components (e.g., `RoadmapTree.tsx`, `Navbar.tsx`):** 
  Responsible for presentation and user interaction. They hold local UI state, use Tailwind for styling, and trigger React Query hooks to fetch or mutate data.
- **Frontend State (Context & React Query):**
  Context provides global application state (like user details and active session), while React Query handles asynchronous data fetching, caching, and synchronization with the backend APIs.
- **Backend Express Routes & Controllers:**
  Acts as the traffic director. It receives HTTP requests, validates payloads (using tools like Zod), and routes the request to the appropriate Service layer.
- **Backend Services (`mentor-agent.service.ts`, `ai-context-builder.service.ts`):**
  Contains the core business logic. They format data, orchestrate workflows (like compiling code history with conversation history), and interface with the AI providers.
- **AI Providers (`gemini.provider.ts`):**
  A decoupled, standardized interface wrapper around external APIs. It isolates the exact URL endpoints, fetch configurations, and data parsing (like SSE stream decoding) from the rest of the business logic.
- **Database Layer (Prisma & Supabase):**
  Prisma provides a type-safe abstraction over the PostgreSQL database, executing all CRUD operations. Supabase enforces Row-Level Security (RLS) to ensure users can only access their own sessions and reports.

---

## 4. CI/CD & Deployment

Continuous Integration and Continuous Deployment (CI/CD) in this project is achieved via platform-as-a-service (PaaS) automation and containerization:

### **Backend Deployment (Railway)**
- **Containerization:** The backend uses a multi-stage `Dockerfile` to first build the TypeScript code and generate the Prisma client, and then run it in a lightweight Node Alpine production image.
- **Railway Integration:** The deployment is configured via `railway.toml`. Upon pushing code to the repository, Railway automatically triggers a new build using the `Dockerfile`.
- **Database Migrations:** The start command in `railway.toml` (`npx prisma migrate deploy && node dist/server.js`) ensures that any pending database migrations are automatically applied during deployment before the server starts.
- **Health Checks & Restarts:** Railway performs health checks on the `/health/ready` endpoint. If the server crashes, the restart policy automatically attempts recovery.

### **Local Environment Services**
- The project includes `docker-compose.yml` and `docker-compose.judge0.yml` to orchestrate auxiliary services like the Judge0 code execution engine and local databases, ensuring consistency between development and production.

### **Frontend Deployment**
- The React/Vite frontend can be integrated with modern CI/CD platforms like Vercel or Netlify. Pushing to the main branch automatically triggers the `npm run build` command, which compiles the TypeScript assets and bundles the application via Vite.
