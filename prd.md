# Developer Platform — Product Requirement Document (PRD)

## 1. Product Overview
**Developer Platform** is a social platform designed to help developers and students prepare for technical interviews. The platform combines the networking aspects of LinkedIn with the technical rigor of interview preparation platforms. Instead of traditional social media photos, users post their resumes to receive feedback and engage with the community.

### Key Capabilities:
* **Resume Social Feed:** Upload resumes as public posts to a social timeline.
* **AI Analysis:** Receive ATS score analysis and detailed AI-driven feedback via Google Gemini.
* **Community Interaction:** Engage through likes, comments, and upvotes.
* **Mock Interviews:** Create, host, and participate in live mock interviews powered by LiveKit.

---

## 2. Target Users
1.  **Primary Users:** Students preparing for technical interviews and active software developers seeking new opportunities.
2.  **Secondary Users:** Experienced developers who want to give back to the community by conducting mock interviews.

---

## 3. User Personas

### Persona 1 — Interview Candidate
* **Name:** Rahul (21)
* **Goal:** Prepare for backend developer interviews.
* **Needs:** Resume feedback, ATS optimization, and practice through mock interviews.

### Persona 2 — Experienced Developer
* **Name:** Aman (27)
* **Goal:** Help others by conducting mock interviews.
* **Needs:** A platform to host interviews and review community resumes efficiently.

---

## 4. Core Features (MVP)

### 4.1 Resume Upload (Post)
Users upload resumes as posts in a public feed.
* **Features:** PDF upload, optional captions, public visibility.
* **Interaction:** Users can Like, Comment, and Upvote.

### 4.2 Resume Feed
A public social timeline supporting:
* Pagination for performance.
* Engagement metrics (likes/comments/upvotes).

### 4.3 ATS Score Analysis
Post-upload processing:
* Backend extracts text from PDF.
* Text is sent to **Google Gemini**.
* **Output:** Numerical ATS score (e.g., 72/100), identified issues, and keyword suggestions.

### 4.4 AI Resume Feedback
Detailed Gemini-powered analysis focusing on:
* Formatting and structure.
* Actionable improvement tips.

### 4.5 Interview Preparation Resources
Curated guides covering:
* Data Structures & Algorithms (DSA).
* System Design basics.
* General interview behavioral tips.

### 4.6 Mock Interview System
* **Hosting:** Interviewers set titles, times, duration, and capacity.
* **Participation:** Students apply and submit their resume for the specific session.
* **Technology:** Video infrastructure powered by **LiveKit** (supports 1-on-1 and group formats).

---

## 5. Advanced Features (Future Roadmap)
* **Resume Leaderboard:** Ranking resumes by upvotes and community engagement.
* **AI Resume Improvement:** AI-generated suggestions for bullet points (e.g., converting "Built REST API" to "Built scalable REST API handling 10k+ daily requests").
* **Developer Profiles:** Centralized view of uploaded resumes, interview history, and achievements.

---

## 6. User Flows

### Registration Flow
`User visits website` → `Sign up` → `Email/Password or Google OAuth` → `Account created`.

### Resume Upload Flow
`Upload PDF` → `Storage in Cloudinary` → `Text extraction` → `Gemini Analysis` → `ATS Score Generated` → `Post appears in Feed`.

### Interview Flow
`User creates interview` → `Students apply` → `Resume submitted` → `Interview time arrives` → `LiveKit meeting starts` → `Students join`.

---

## 7. Requirements

### Functional Requirements
* **Auth:** Email/Password & Google OAuth.
* **Resume:** PDF upload, social feed integration, AI analysis.
* **Social:** Likes, comments, upvotes.
* **Interviews:** Session creation, application system, live video meeting.

### Non-Functional Requirements
* **Performance:** Feed load time < 2 seconds.
* **Security:** Secure auth, input validation.
* **Availability:** 99% uptime.

### Security Requirements
* JWT Authentication & Password hashing (bcrypt).
* Rate limiting & CORS protection.
* File upload validation.

---

## 8. API Endpoints (Examples)

| Category | Endpoint | Method |
| :--- | :--- | :--- |
| **Auth** | `/api/auth/register` | POST |
| | `/api/auth/login` | POST |
| | `/api/auth/google` | POST |
| **Resume** | `/api/resume/upload` | POST |
| | `/api/resume/feed` | GET |
| | `/api/resume/:id` | GET |
| **Social** | `/api/resume/:id/like` | POST |
| | `/api/resume/:id/comment` | POST |
| **Interview** | `/api/interview/create` | POST |
| | `/api/interview/apply` | POST |

---

## 9. Data Models

### User
* `id`, `name`, `email`, `password`, `role`, `createdAt`

### Resume Post
* `id`, `userId`, `pdfUrl`, `caption`, `atsScore`, `aiFeedback`, `likes`, `upvotes`, `createdAt`

### Interview
* `id`, `title`, `interviewerId`, `time`, `duration`, `maxStudents`

---

## 10. System & Deployment Architecture

### High-Level Architecture

1.  **Frontend:** Next.js (Deployed on Vercel).
2.  **Backend:** Express.js (Deployed on Vercel).
3.  **Database:** MongoDB Atlas.
4.  **Storage:** Cloudinary (PDFs).
5.  **AI:** Google Gemini API.
6.  **Video:** LiveKit.