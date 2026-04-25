// ── User / Auth ────────────────────────────────────────────────
export interface User {
  userId: number;
  fullName: string;
  email: string;
  phone?: string;
  location?: string;
  role: 'SEEKER' | 'RECRUITER' | 'ADMIN';
  profilePicture?: string;
  active?: boolean;
  createdAt?: string;
  token: string;
}

export interface AuthState {
  user: User | null;
  token: string | null;
  loading: boolean;
  error: string | null;
}

// ── Job ───────────────────────────────────────────────────────
export interface Job {
  id: number;
  title: string;
  description: string;
  companyName: string;
  companyId?: number;
  location: string;
  workType: 'REMOTE' | 'HYBRID' | 'ONSITE';
  salaryMin?: number;
  salaryMax?: number;
  experienceRequired?: string;
  skills?: string[];
  status: 'ACTIVE' | 'CLOSED' | 'DRAFT';
  postedAt?: string;
  expiresAt?: string;
  viewCount?: number;
  applicationCount?: number;
  postedByName?: string;
}

export interface JobsPage {
  content: Job[];
  totalPages: number;
  totalElements: number;
  number: number;
}

// ── Application ───────────────────────────────────────────────
export interface Application {
  id: number;
  jobId: number;
  jobTitle?: string;
  jobCompanyName?: string;
  applicantName?: string;
  applicantLocation?: string;
  status: 'APPLIED' | 'SCREENING' | 'INTERVIEW' | 'ROUND2' | 'OFFER' | 'REJECTED';
  matchScore?: number;
  appliedAt?: string;
  coverLetter?: string;
  recruiterNote?: string;
  resumeUrl?: string;
}

// ── Profile ───────────────────────────────────────────────────
export interface UserProfile {
  headline?: string;
  bio?: string;
  totalExperience?: number;
  noticePeriod?: number;
  currentCtc?: number;
  expectedCtc?: number;
  currentCompany?: string;
  currentTitle?: string;
  githubUrl?: string;
  linkedinUrl?: string;
  portfolioUrl?: string;
  openToWork?: boolean;
  profileStrength?: number;
}

export interface WorkExperience {
  id: number;
  company: string;
  title: string;
  location?: string;
  startDate: string;
  endDate?: string;
  isCurrent: boolean;
  description?: string;
}

export interface Education {
  id: number;
  institution: string;
  degree: string;
  field?: string;
  startYear?: number;
  endYear?: number;
  grade?: string;
  description?: string;
}

export interface Skill {
  id?: number;
  skill: string;
  proficiency: 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED' | 'EXPERT';
}

export interface Resume {
  id: number;
  name: string;
  url: string;
  isPrimary: boolean;
  uploadedAt: string;
  fileSize?: number;
}

export interface FullProfile {
  userId?: number;
  fullName?: string;
  email?: string;
  location?: string;
  profilePicture?: string;
  profile?: UserProfile;
  experiences?: WorkExperience[];
  educations?: Education[];
  skills?: Skill[];
  resumes?: Resume[];
}

// ── Notification ──────────────────────────────────────────────
export interface Notification {
  id: number;
  message: string;
  type: string;
  read: boolean;
  createdAt: string;
}

// ── Message / Conversation ────────────────────────────────────
export interface Conversation {
  userId: number;
  fullName: string;
  profilePicture?: string;
  unreadCount: number;
  lastMessage?: string;
  lastMessageAt?: string;
}

export interface Message {
  id: number;
  senderId: number;
  receiverId?: number;
  body: string;
  sentAt?: string;
  createdAt?: string;
  read?: boolean;
}

// ── Company ───────────────────────────────────────────────────
export interface Company {
  id: number;
  name: string;
  logo?: string;
  website?: string;
  about?: string;
  industry?: string;
  size?: string;
  headquarters?: string;
  foundedYear?: number;
}

// ── Admin ─────────────────────────────────────────────────────
export interface AdminStats {
  totalUsers: number;
  totalSeekers: number;
  totalRecruiters: number;
  activeJobs: number;
  totalJobs: number;
  totalApplications: number;
}

export interface AppStats {
  totalApplications: number;
  interviews: number;
  offers: number;
  rejected: number;
}

// ── Navigation ────────────────────────────────────────────────
export type RootStackParamList = {
  Landing: undefined;
  Login: undefined;
  Register: undefined;
  SeekerTabs: undefined;
  RecruiterTabs: undefined;
  AdminTabs: undefined;
  JobDetail: { id: number };
  CandidateProfile: { userId: number };
  Messages: { userId?: number };
  Profile: undefined;
  EditProfile: undefined;
};

export type SeekerTabParamList = {
  Dashboard: undefined;
  BrowseJobs: { keyword?: string; location?: string };
  Recommendations: undefined;
  Applications: undefined;
  SavedJobs: undefined;
};

export type RecruiterTabParamList = {
  Dashboard: undefined;
  Jobs: undefined;
  PostJob: undefined;
  Candidates: undefined;
  Pipeline: undefined;
  CandidateSearch: undefined;
};

export type AdminTabParamList = {
  Dashboard: undefined;
  Users: undefined;
  Jobs: undefined;
};
