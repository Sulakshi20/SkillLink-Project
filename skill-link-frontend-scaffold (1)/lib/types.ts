/**
 * Core Type Definitions for SkillLink
 */

export type UserRole = 'job_seeker' | 'employer' | 'institution' | 'admin';

export interface User {
  id: string;
  full_name: string;
  email: string;
  role: UserRole;
  created_at?: string;
  updated_at?: string;
  avatar_path?: string;
  avatar_url?: string;
  resume_skills?: string[];
  resume_skills_count?: number;
}

export interface AuthToken {
  access_token: string;
  token_type: string;
}

export interface AuthContextType {
  user: User | null;
  token: string | null;
  role: UserRole | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  refreshUser: () => Promise<void>;
  isAuthenticated: boolean;
}

/**
 * Jobs
 */
export interface Job {
  id: string;
  title: string;
  description: string;
  company_name: string;
  location: string;
  employment_type: 'full_time' | 'part_time' | 'contract' | 'temporary';
  salary_min?: number;
  salary_max?: number;
  salary_visible: boolean;
  skills?: string[];
  created_at: string;
  updated_at: string;
}

export interface RecommendedJobItem {
  job: Job;
  score_pct: number;
  skill_score_pct: number;
  semantic_score_pct: number;
  matched_skills?: string[];
  missing_skills?: string[];
  explanations?: string[];
}

export interface RecommendedJobsResponse {
  items: RecommendedJobItem[];
}

export interface JobCreatePayload {
  title: string;
  description: string;
  location: string;
  employment_type: 'full_time' | 'part_time' | 'contract' | 'temporary';
  company_name: string;
  salary_min?: number;
  salary_max?: number;
  salary_visible: boolean;
  skills?: string[];
}

export interface JobMatchResponse {
  match_score: number;
  skill_match: number;
  semantic_match: number;
  missing_skills?: string[];
}

/**
 * Applications
 */
export interface Application {
  id: string;
  job_id: string;
  job?: Job;
  user_id: string;
  status: 'pending' | 'reviewed' | 'accepted' | 'rejected';
  created_at: string;
  updated_at: string;
}

/**
 * Resume & Skills
 */
export interface ResumeSkills {
  extracted_skills: string[];
  skills_count?: number;
  confidence_scores?: Record<string, number>;
}

/**
 * Programs
 */
export interface Program {
  id: string;
  title: string;
  description?: string;
  program_type?: 'diploma' | 'degree' | 'master' | 'certificate';
  mode?: 'online' | 'onsite' | 'hybrid' | 'physical';
  location?: string;
  institution_id: string;
  institution_name?: string;
  duration_months?: number;
  price_min?: number;
  price_max?: number;
  link?: string;
  is_active?: boolean;
  skills_required?: string[];
  created_at: string;
  updated_at: string;
}

export interface ProgramCreatePayload {
  title: string;
  program_type: 'diploma' | 'degree' | 'master' | 'certificate';
  description?: string;
  duration_months?: number;
  mode?: 'online' | 'onsite' | 'hybrid' | 'physical';
  location?: string;
  price_min?: number;
  price_max?: number;
  link?: string;
  is_active?: boolean;
}

export type ProgramRecommendedResponse =
  | Program[]
  | {
      items?: Program[];
      programs?: Program[];
      results?: Program[];
      data?: Program[];
    };

export interface ProgramInterest {
  program_id: string;
  created_at: string;
}

export interface ProgramInterestEnriched {
  program_id: string;
  program: Program;
  interested_at: string;
}

export interface ProgramInterestLearnerUser {
  id: string;
  full_name?: string;
  email?: string;
  avatar_path?: string;
  intro_video_path?: string;
}

export interface ProgramInterestLearner {
  id: string;
  program_id: string;
  user_id: string;
  created_at?: string;
  user?: ProgramInterestLearnerUser;
}

/**
 * Institutions
 */
export interface InstitutionProfile {
  id: string;
  name: string;
  description?: string;
  website?: string;
  email?: string;
  phone?: string;
  address?: string;
  city?: string;
  created_at?: string;
  updated_at?: string;
}

export interface InstitutionCreatePayload {
  name: string;
  description?: string;
  website?: string;
  email?: string;
  phone?: string;
  address?: string;
  city?: string;
}

/**
 * Salary Prediction
 */
export interface SalaryPredictionRequest {
  title: string;
  location: string;
  employment_type: 'full_time' | 'part_time' | 'contract' | 'temporary';
}

export interface SalaryPredictionResponse {
  predicted_salary_min: number;
  predicted_salary_max: number;
  confidence: number;
  market_data?: Record<string, any>;
}

/**
 * Notifications
 */
export interface Notification {
  id: string;
  user_id: string;
  title: string;
  message: string;
  type: 'job_match' | 'application_update' | 'message' | 'program_interest';
  read: boolean;
  created_at: string;
  link?: string;
}

/**
 * Analytics
 */
export interface AnalyticsMetrics {
  total_users: number;
  total_jobs: number;
  total_applications: number;
  total_programs: number;
}

export interface SkillTrendItem {
  skill: string;
  count: number;
  trend_pct: number;
}

export interface EmploymentTypeTrend {
  employment_type: string;
  count: number;
}

/**
 * Chatbot
 */
export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
  timestamp?: string;
}

export interface ChatbotAction {
  type: string;
  label: string;
  payload?: Record<string, any>;
}

export interface ChatbotResponse {
  reply: string;
  intent: string;
  confidence: number;
  actions: ChatbotAction[];
  suggestions: string[];
  meta: Record<string, any>;
}

/**
 * Profile - Education, Experience, External Links
 */
export interface Education {
  id: number;
  user_id?: number;
  degree?: string;
  institution?: string;
  field_of_study?: string;
  start_date?: string;
  end_date?: string;
  grade?: string;
  created_at?: string;
  updated_at?: string;
}

export interface EducationPayload {
  degree?: string;
  institution?: string;
  field_of_study?: string;
  start_date?: string;
  end_date?: string;
  grade?: string;
}

export interface Experience {
  id: number;
  user_id?: number;
  title: string;
  company?: string;
  location?: string;
  description?: string;
  start_date?: string;
  end_date?: string;
  is_current?: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface ExperiencePayload {
  title: string;
  company?: string;
  location?: string;
  description?: string;
  start_date?: string;
  end_date?: string;
  is_current?: boolean;
}

export interface ExternalLink {
  id: number;
  user_id?: number;
  label?: string;
  url: string;
  created_at?: string;
  updated_at?: string;
}

export interface ExternalLinkPayload {
  label?: string;
  url: string;
}

export interface UserProfile {
  id: string;
  full_name: string;
  email: string;
  role: UserRole;
  avatar_url?: string;
  resume_skills?: string[];
  resume_skills_count?: number;
  education: Education[];
  experience: Experience[];
  external_links: ExternalLink[];
  created_at?: string;
  updated_at?: string;
}
