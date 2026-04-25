# HireHub Mobile App 📱

A fully featured React Native (TypeScript) mobile app for the HireHub job portal, mirroring all web app features across three roles: **Job Seeker**, **Recruiter**, and **Admin**.

---

## 🗂 Folder Structure

```
HireHubMobile/
├── App.tsx                          # Root: GestureHandler + SafeArea + Redux + Navigation
├── index.js                         # App registry entry point
├── app.json                         # App name config
├── package.json
├── tsconfig.json
├── babel.config.js
├── metro.config.js
│
└── src/
    ├── api/
    │   └── index.ts                 # All API calls (JWT interceptor, AsyncStorage token)
    │
    ├── store/
    │   ├── index.ts                 # Redux store
    │   └── authSlice.ts             # Auth state, login/register/hydrate thunks
    │
    ├── types/
    │   └── index.ts                 # All TypeScript interfaces
    │
    ├── theme/
    │   └── index.ts                 # Colors, Typography, Spacing, Radius, Shadow, STATUS_COLORS
    │
    ├── components/
    │   ├── UI.tsx                   # Spinner, StatusBadge, KpiCard, Button, Input, Card,
    │   │                            # EmptyState, SectionHeader, Avatar, BarChart, SkillChip
    │   ├── JobCard.tsx              # Reusable job card with Apply/Save actions
    │   └── Header.tsx               # Screen header with back button & right action slot
    │
    ├── navigation/
    │   ├── index.tsx                # Root navigator (auth gate → role routing)
    │   ├── SeekerNavigator.tsx      # Bottom tabs: Dashboard, Browse, Recommended, Applications, Saved
    │   ├── RecruiterNavigator.tsx   # Bottom tabs: Dashboard, Jobs, Candidates, Pipeline, Search
    │   └── AdminNavigator.tsx       # Bottom tabs: Overview, Users, All Jobs
    │
    └── screens/
        ├── auth/
        │   ├── LoginScreen.tsx      # Email/password + 3 demo login buttons
        │   └── RegisterScreen.tsx   # Registration with role selector (Seeker/Recruiter)
        │
        ├── seeker/
        │   ├── SeekerDashboard.tsx         # KPIs, skill-matched recs, application tracker, skill bar chart
        │   ├── BrowseJobsScreen.tsx        # Search, work-type filter, pagination, apply modal + resume pick
        │   ├── RecommendationsScreen.tsx   # Skill-matched jobs with % match bar
        │   ├── MyApplicationsScreen.tsx    # Status filter chips, KPIs, withdraw confirmation
        │   └── SavedJobsScreen.tsx         # Saved jobs with unsave + quick apply
        │
        ├── recruiter/
        │   ├── RecruiterDashboard.tsx      # KPIs, top candidates, applications-by-role chart, active jobs
        │   ├── RecruiterJobsScreen.tsx     # Job list with close/delete + stats
        │   ├── PostJobScreen.tsx           # Full job form with skills tag input
        │   ├── CandidatesScreen.tsx        # Search + status filter, advance/reject per candidate
        │   ├── PipelineScreen.tsx          # Stage conversion bar + horizontal Kanban view
        │   └── CandidateSearchScreen.tsx  # Filter by skill/location/exp + profile modal + message
        │
        ├── admin/
        │   └── AdminScreens.tsx    # AdminDashboard, AdminUsers, AdminJobs (all exported)
        │
        └── shared/
            ├── JobDetailScreen.tsx  # Full job view, apply modal, save toggle, similar jobs, company info
            ├── MessagesScreen.tsx   # Conversation list + chat thread view
            └── ProfileScreen.tsx   # 5 tabs: Overview, Experience, Education, Skills, Security
```

---

## 🚀 Setup & Running

### Prerequisites
- Node.js 18+
- React Native CLI (`npm install -g react-native-cli`)
- For Android: Android Studio + emulator or physical device
- For iOS: Xcode (macOS only)
- Your HireHub Spring Boot backend running

### 1. Install dependencies

```bash
cd HireHubMobile
npm install
```

### 2. Configure the backend URL

Open `src/api/index.ts` and update `BASE_URL`:

```ts
// Android emulator (default)
export const BASE_URL = 'http://10.0.2.2:8080/api';

// iOS Simulator
// export const BASE_URL = 'http://localhost:8080/api';

// Physical device (use your LAN IP)
// export const BASE_URL = 'http://192.168.1.X:8080/api';
```

Also update CORS in your Spring Boot `application.properties`:
```properties
hirehub.cors.allowed-origins=http://localhost:3000,http://10.0.2.2:3000,http://YOUR_LAN_IP:3000
```

### 3. iOS setup (macOS only)

```bash
cd ios && pod install && cd ..
```

### 4. Start Metro bundler

```bash
npm start
```

### 5. Run the app

```bash
# Android
npm run android

# iOS
npm run ios
```

---

## 🎭 Demo Login Credentials

| Role      | Email                  | Password |
|-----------|------------------------|----------|
| Seeker    | seeker@demo.com        | demo123  |
| Recruiter | recruiter@demo.com     | demo123  |
| Admin     | admin@demo.com         | demo123  |

---

## ✨ Features by Role

### 🔍 Job Seeker
- Dashboard with KPIs, skill-matched recommendations, application tracker, skill bar chart
- Browse Jobs with search (keyword + location), work-type filters, pagination
- Apply with resume selection + cover letter
- Save/unsave jobs
- Skill-matched recommendations with match % bar
- My Applications with status filters and withdraw support
- Full Profile with 5 tabs: Overview, Experience, Education, Skills, Security
- Direct Messages with recruiters
- Job Detail view with company info, similar jobs, match score

### 🏢 Recruiter
- Dashboard with KPIs, top candidates, applications-by-role chart
- Post Jobs with skills tag input
- Manage all posted jobs (close, delete, view applicants)
- Candidates list with search, status filter, advance/reject
- Hiring Pipeline with Kanban-style stage view
- Candidate Search by skill, location, experience
- Full candidate profile modal
- Direct Messages with candidates
- Personal Profile management

### 🛡 Admin
- Platform Overview: KPIs, recent registrations, user growth chart, application funnel
- User Management: search, filter by role, deactivate/reactivate
- Job Management: search, filter by status, close active jobs

---

## 🏗 Architecture Notes

| Layer       | Technology                              |
|-------------|----------------------------------------|
| Framework   | React Native 0.75.4 + TypeScript       |
| Navigation  | React Navigation 6 (Stack + Bottom Tabs) |
| State       | Redux Toolkit + AsyncStorage (JWT)     |
| HTTP        | Axios with JWT interceptor             |
| UI          | Custom design system (no third-party UI lib) |
| Icons       | Unicode symbols (no native icon fonts) |

---

## 🔧 Troubleshooting

**Metro bundler issues:**
```bash
npx react-native start --reset-cache
```

**Android build issues:**
```bash
cd android && ./gradlew clean && cd ..
npm run android
```

**Network error on device:**
- Make sure backend is running on port 8080
- Update `BASE_URL` to your machine's LAN IP
- Ensure your firewall allows port 8080
- For Android emulator, `10.0.2.2` maps to your host's localhost

**iOS pod issues:**
```bash
cd ios && pod deintegrate && pod install
```
