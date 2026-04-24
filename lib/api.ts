/**
 * API Client for FastAPI backend
 *
 * All API responses use camelCase keys consistently.
 *
 * Endpoints:
 * - Auth: POST /auth/signup, POST /auth/login, POST /auth/logout, GET /auth/me
 * - Jobs: GET /api/jobs, GET /api/jobs/{job_id}
 * - Selected Jobs: POST /api/users/selected-jobs, GET /api/users/selected-jobs
 * - Profile: POST /profile, GET /profile
 */

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8001";

// ============ Types ============

export interface AuthResponse {
  userId: number;
  email: string;
  accessToken: string;
  tokenType: string;
}

export interface User {
  userId: string;
  email: string;
  fullName?: string;
}

export interface JobData {
  id: string;
  title: string;
  company?: string;
  companyName?: string;
  location?: string;
  description?: string;
  salaryRange?: string;
  employmentType?: string;
  companyUrl?: string;
  jobUrl?: string;
  postedAt?: string;
  applicantsCount?: number;
  source?: string;
  createdAt?: string;
  isAcceptingApplications?: boolean;
  applicationDeadline?: string;
}

export interface JobsListResponse {
  page: number;
  total: number;
  pageSize: number;
  jobs: JobData[];
}

export interface SaveSelectedJobsResponse {
  success: boolean;
  savedCount: number;
  skippedCount: number;
  message: string;
}

export interface SectionedProfileData {
  personal_details?: Record<string, unknown>;
  contact?: Record<string, unknown>;
  education?: Record<string, unknown>;
  work_experience?: Record<string, unknown>;
  skills?: Record<string, unknown>;
  certifications?: Record<string, unknown>;
  projects?: Record<string, unknown>;
  documents?: Record<string, unknown>;
  disclosures?: Record<string, unknown>;
  other?: Record<string, unknown>;
}

// ============ Token Management ============

const TOKEN_KEY = "auth_token";
const USER_KEY = "user";

export function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token: string): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(TOKEN_KEY, token);
  document.cookie = `auth_token=${token}; path=/; max-age=${60 * 60 * 24 * 7}; SameSite=Lax`;
}

export function removeToken(): void {
  if (typeof window === "undefined") return;
  localStorage.removeItem(TOKEN_KEY);
  document.cookie = "auth_token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 UTC";
}

export function setUser(user: { userId: number; email: string }): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(USER_KEY, JSON.stringify(user));
}

export function getUser(): { userId: number; email: string } | null {
  if (typeof window === "undefined") return null;
  const userData = localStorage.getItem(USER_KEY);
  if (!userData) return null;
  const parsed = JSON.parse(userData);
  // Handle legacy snake_case format
  if (parsed.user_id && !parsed.userId) {
    return { userId: parsed.user_id, email: parsed.email };
  }
  return parsed;
}

export function removeUser(): void {
  if (typeof window === "undefined") return;
  localStorage.removeItem(USER_KEY);
}

export function isAuthenticated(): boolean {
  return !!getToken();
}

// ============ Helper ============

async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const url = `${API_BASE_URL}${endpoint}`;
  const token = getToken();

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string>),
  };

  // Add Authorization header if token exists
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const response = await fetch(url, {
    ...options,
    credentials: "include",
    headers,
  });

  // Handle 401 Unauthorized - token expired or invalid
  if (response.status === 401) {
    removeToken();
    removeUser();
    if (typeof window !== "undefined") {
      window.location.href = "/login";
    }
  }

  if (!response.ok) {
    const error = await response.json().catch(() => ({ detail: "Request failed" }));
    throw new Error(error.detail || `HTTP ${response.status}`);
  }

  return response.json();
}

// ============ Auth API ============

export async function signup(email: string, password: string): Promise<AuthResponse> {
  console.log("[auth] signup request for:", email);
  const response = await apiRequest<AuthResponse>("/auth/signup", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });

  console.log("[auth] signup response:", response);

  // Store token and user info
  setToken(response.accessToken);
  setUser({ userId: response.userId, email: response.email });

  console.log("[auth] token stored:", response.accessToken);
  console.log("[auth] cookie:", document.cookie);

  return response;
}

export async function login(email: string, password: string): Promise<AuthResponse> {
  console.log("[auth] login request for:", email);
  const response = await apiRequest<AuthResponse>("/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });

  console.log("[auth] login response:", response);

  // Store token and user info
  setToken(response.accessToken);
  setUser({ userId: response.userId, email: response.email });

  console.log("[auth] token stored:", response.accessToken);
  console.log("[auth] cookie:", document.cookie);

  return response;
}

export async function logout(): Promise<{ message: string }> {
  const result = await apiRequest<{ message: string }>("/auth/logout", { method: "POST" });

  // Clear local storage
  removeToken();
  removeUser();

  return result;
}

export async function getCurrentUser(): Promise<User> {
  // No need to pass userId - it's extracted from the JWT token
  const userData = await apiRequest<{ userId: string; email: string; createdAt: string }>(
    "/auth/me"
  );

  return {
    userId: String(userData.userId),
    email: userData.email,
  };
}

// ============ Jobs API ============

export interface GetJobsParams {
  page?: number;
  pageSize?: number;
  company?: string;
  location?: string;
  employmentType?: string;
  title?: string;
  experienceLevel?: string;
}

export async function getJobs(params: GetJobsParams = {}): Promise<JobsListResponse> {
  const searchParams = new URLSearchParams();
  if (params.page) searchParams.set("page", params.page.toString());
  if (params.pageSize) searchParams.set("page_size", params.pageSize.toString());
  if (params.company) searchParams.set("company", params.company);
  if (params.location) searchParams.set("location", params.location);
  if (params.employmentType) searchParams.set("employment_type", params.employmentType);
  if (params.title) searchParams.set("title", params.title);
  if (params.experienceLevel) searchParams.set("experience_level", params.experienceLevel);

  const queryString = searchParams.toString();
  const raw = await apiRequest<any>(`/api/jobs${queryString ? `?${queryString}` : ""}`);

  // Map API response fields to JobData interface
  const jobs: JobData[] = (raw.jobs || []).map((j: any) => ({
    id: String(j.id),
    title: j.title || "",
    company: j.companyName || "",
    companyName: j.companyName || "",
    location: j.location || "",
    description: j.descriptionText || "",
    salaryRange: j.salary || "",
    employmentType: j.employmentType || "",
    jobUrl: j.applyUrl || "",
    postedAt: j.dateTimesAgo || "",
    applicantsCount: j.applicantsCount || null,
    companyUrl: j.companyLinkedinProfile || "",
    createdAt: j.createdAt || "",
  }));

  return {
    jobs,
    total: raw.total || 0,
    page: raw.page || 1,
    pageSize: raw.pageSize || 20,
  };
}

export async function getJobById(jobId: string): Promise<JobData> {
  const j = await apiRequest<any>(`/api/jobs/${jobId}`);
  return {
    id: String(j.id),
    title: j.title || "",
    company: j.companyName || "",
    companyName: j.companyName || "",
    location: j.location || "",
    description: j.descriptionText || "",
    salaryRange: j.salary || "",
    employmentType: j.employmentType || "",
    jobUrl: j.applyUrl || "",
    postedAt: j.dateTimesAgo || "",
    applicantsCount: j.applicantsCount || null,
    companyUrl: j.companyLinkedinProfile || "",
    createdAt: j.createdAt || "",
  };
}

// ============ Selected Jobs API ============

export async function saveSelectedJobs(jobIds: string[], sessionId?: string): Promise<SaveSelectedJobsResponse> {
  const session_id = sessionId || crypto.randomUUID();
  return apiRequest<SaveSelectedJobsResponse>("/api/users/selected-jobs", {
    method: "POST",
    body: JSON.stringify({ job_ids: jobIds, session_id }),
  });
}

export async function getSelectedJobs(sessionId?: string): Promise<{ jobs: JobData[] }> {
  const queryString = sessionId ? `?session_id=${encodeURIComponent(sessionId)}` : "";
  return apiRequest(`/api/users/selected-jobs${queryString}`);
}

// ============ Profile API ============

export async function submitProfile(profile: SectionedProfileData): Promise<{ status: string; message: string }> {
  return apiRequest("/profile", {
    method: "POST",
    body: JSON.stringify(profile),
  });
}

export interface GetProfileResponse {
  userId: string;
  profile: SectionedProfileData;
  sections: string[];
}

export async function getProfile(): Promise<GetProfileResponse> {
  return apiRequest<GetProfileResponse>("/profile");
}

export async function updateProfile(data: Record<string, unknown>): Promise<{ status: string; message: string }> {
  return apiRequest("/profile/update", {
    method: "PATCH",
    body: JSON.stringify(data),
  });
}

// ============ Resume Parsing API ============

const PDF_EXTRACTOR_URL = API_BASE_URL;

export interface ParsedResumeData {
  success: boolean;
  data?: {
    metadata: {
      filename: string;
      pageCount: number;
      isScanned: boolean;
      ocrApplied: boolean;
    };
    keyValues: Array<{
      key: string;
      value: string;
      confidence: string;
    }>;
    sections: Array<{
      title: string;
      content: string;
      level: number;
    }>;
    rawText: string;
  };
  error?: string;
}

export async function parseResume(file: File): Promise<ParsedResumeData> {
  const formData = new FormData();
  formData.append("file", file);

  const response = await fetch(`${PDF_EXTRACTOR_URL}/extract`, {
    method: "POST",
    body: formData,
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ detail: "Failed to parse resume" }));
    throw new Error(error.detail || `HTTP ${response.status}`);
  }

  return response.json();
}


// ============ Analytics API ============

export interface AnalyticsStats {
  totalApplied: number;
  totalAppliedTrend: string;
  interviews: number;
  interviewsTrend: string;
  offers: number;
  offersTrend: string;
  rejections: number;
  rejectionsTrend: string;
}

export interface FunnelStage {
  stage: string;
  count: number;
  percentage: number;
}

export interface WeeklyActivity {
  day: string;
  count: number;
  height: string;
}

export interface RecentActivity {
  company: string;
  role: string;
  status: string;
  date: string;
}

export interface AnalyticsResponse {
  stats: AnalyticsStats;
  funnel: FunnelStage[];
  weeklyActivity: WeeklyActivity[];
  recentActivity: RecentActivity[];
}

export async function getAnalytics(): Promise<AnalyticsResponse> {
  return apiRequest<AnalyticsResponse>("/api/analytics");
}

// ============ Dashboard Stats API ============

export interface DashboardStats {
  formsFilled: number;
  inProgress: number;
  coldEmailsSent: number;
  offersReceived: number;
}

export interface ProfileCompletionResponse {
  percentage: number;
  missingFields: string[];
  suggestion?: string;
}

export interface RecentApplication {
  id: string;
  title: string;
  company: string;
  location: string;
  type: string;
  experience: string;
  status: "Applied" | "Interview" | "Screening" | "Assessment" | "Offering" | "Rejected" | "In Progress";
  createdAt: string;
  logo?: string;
  logoColor?: string;
}

export interface DashboardResponse {
  stats: DashboardStats;
  profileCompletion: ProfileCompletionResponse;
  recentApplications: RecentApplication[];
}

export async function getDashboardData(): Promise<DashboardResponse> {
  return apiRequest<DashboardResponse>("/api/dashboard");
}

export async function getProfileCompletion(): Promise<ProfileCompletionResponse> {
  return apiRequest<ProfileCompletionResponse>("/api/profile/completion");
}

export async function getRecentApplications(limit: number = 6): Promise<{ applications: RecentApplication[] }> {
  return apiRequest<{ applications: RecentApplication[] }>(`/api/applications/recent?limit=${limit}`);
}

// Application data for the applications list page
export interface ApplicationData {
  id: string;
  title: string;
  company: string;
  location?: string;
  status: "pending" | "in_progress" | "completed" | "failed";
  result: "success" | "failure" | null;
  appliedAt?: string;
  createdAt?: string;
  formUrl?: string;
  error?: string;
  fieldsFilledCount?: number;
}

export interface ApplicationsListResponse {
  applications: ApplicationData[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface ApplicationDetailResponse extends ApplicationData {
  aiGeneratedDetails?: {
    coverLetter?: string;
    answers?: Record<string, string>;
    customizations?: string[];
  };
  filledFields?: {
    fieldName: string;
    fieldLabel?: string;
    fieldType?: string;
    filledValue: string;
    source: string;
    confidence?: string;
  }[];
  actionsCount?: number;
}

export async function getApplications(
  page: number = 1,
  pageSize: number = 50,
  status?: string
): Promise<ApplicationsListResponse> {
  const params = new URLSearchParams({ page: String(page), page_size: String(pageSize) });
  if (status) params.append("status", status);
  return apiRequest<ApplicationsListResponse>(`/api/applications?${params.toString()}`);
}

export async function getApplicationDetails(applicationId: string): Promise<ApplicationDetailResponse> {
  return apiRequest<ApplicationDetailResponse>(`/api/applications/${applicationId}`);
}

export async function getAppliedJobIds(): Promise<{ ids: string[] }> {
  return apiRequest<{ ids: string[] }>("/api/applications/ids");
}

// ============ Application Status API ============

export async function updateApplicationStatus(
  applicationId: string,
  status: string
): Promise<{ success: boolean; message: string }> {
  return apiRequest(`/api/applications/${applicationId}/status`, {
    method: "PATCH",
    body: JSON.stringify({ status }),
  });
}

// ============ Saved Jobs API ============

export interface SavedJob {
  id: string;
  jobTitle?: string;
  companyName?: string;
  jobLocation?: string;
  employmentType?: string;
  savedAt: string;
  notes?: string;
  // Job fields from join
  descriptionText?: string;
  jobPostSalary?: string;
  jobPostDate?: string;
  jobPostUrl?: string;
}

export interface SavedJobsResponse {
  total: number;
  jobs: SavedJob[];
}

export async function saveJob(jobId: string, notes?: string): Promise<{ success: boolean; message: string }> {
  return apiRequest("/api/saved-jobs", {
    method: "POST",
    body: JSON.stringify({ job_id: jobId, notes }),
  });
}

export async function unsaveJob(jobId: string): Promise<{ success: boolean; message: string }> {
  return apiRequest(`/api/saved-jobs/${jobId}`, {
    method: "DELETE",
  });
}

export async function getSavedJobs(page: number = 1, pageSize: number = 20): Promise<SavedJobsResponse> {
  return apiRequest<SavedJobsResponse>(`/api/saved-jobs?page=${page}&page_size=${pageSize}`);
}

export async function checkJobSaved(jobId: string): Promise<{ isSaved: boolean; savedAt?: string }> {
  return apiRequest(`/api/saved-jobs/check/${jobId}`);
}

export async function getSavedJobIds(): Promise<{ jobIds: string[] }> {
  return apiRequest("/api/saved-jobs/ids");
}

// ============ Form Filling Job Details API ============

export interface JobDetail {
  id: number;
  userId: string;
  formUrl: string;
  status: "pending" | "running" | "success" | "failed" | "partial";
  createdAt?: string;
  updatedAt?: string;
  completedAt?: string;
  result?: Record<string, unknown>;
  error?: string;
}

export interface AgentAction {
  id: number;
  actionType: string;
  actionData?: Record<string, unknown>;
  fieldName?: string;
  fieldValue?: string;
  status?: string;
  error?: string;
  errorMessage?: string;
  pageUrl?: string;
  pageSection?: string;
  timestamp: string;
}

export interface FilledField {
  id: number;
  fieldName: string;
  fieldLabel?: string;
  fieldType?: string;
  filledValue: string;
  source?: string;
  confidence?: string;
  pageSection?: string;
  timestamp: string;
}

export interface JobActionsResponse {
  jobId: string;
  actions: AgentAction[];
  count: number;
}

export interface JobFilledFieldsResponse {
  jobId: string;
  fields: FilledField[];
  count: number;
}

export async function getJobDetail(jobId: string): Promise<JobDetail> {
  return apiRequest<JobDetail>(`/jobs/${jobId}`);
}

export async function getJobActions(jobId: string, limit: number = 100): Promise<JobActionsResponse> {
  return apiRequest<JobActionsResponse>(`/jobs/${jobId}/actions?limit=${limit}`);
}

export async function getJobFilledFields(jobId: string): Promise<JobFilledFieldsResponse> {
  return apiRequest<JobFilledFieldsResponse>(`/jobs/${jobId}/filled-fields`);
}

// ============ Google OAuth API ============

export interface GoogleOAuthStatus {
  connected: boolean;
  scopes: string[];
  configured?: boolean;
  message?: string;
  error?: string;
}

export async function getGoogleOAuthUrl(): Promise<{ url: string }> {
  return apiRequest<{ url: string }>("/api/auth/google/url");
}

export async function getGoogleOAuthStatus(): Promise<GoogleOAuthStatus> {
  return apiRequest<GoogleOAuthStatus>("/api/auth/google/status");
}

export async function revokeGoogleOAuth(): Promise<{ success: boolean; message: string }> {
  return apiRequest("/api/auth/google", {
    method: "DELETE",
  });
}

export async function notifyOAuthExpiry(userEmail: string, userName?: string): Promise<{ success: boolean; message: string }> {
  return apiRequest("/api/auth/google/notify-expiry", {
    method: "POST",
    body: JSON.stringify({ email: userEmail, name: userName }),
  });
}

// ============ Cold Email API ============

export interface ColdEmailTemplate {
  id: number;
  name: string;
  subject: string;
  body: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface ColdEmailContact {
  id: number;
  name: string;
  company?: string;
  sector?: string;
  email: string;
  createdAt?: string;
}

export interface ColdEmailStats {
  totalSent: number;
  totalOpened: number;
  totalReplied: number;
  totalBounced: number;
  totalFailed: number;
  activeCampaigns: number;
  openRate: number;
  replyRate: number;
}

export async function getColdTemplates(): Promise<ColdEmailTemplate[]> {
  return apiRequest<ColdEmailTemplate[]>("/api/cold-emails/templates");
}

export async function createColdTemplate(template: {
  name: string;
  subject: string;
  body: string;
}): Promise<ColdEmailTemplate> {
  return apiRequest<ColdEmailTemplate>("/api/cold-emails/templates", {
    method: "POST",
    body: JSON.stringify(template),
  });
}

export async function updateColdTemplate(
  id: number,
  template: { name?: string; subject?: string; body?: string }
): Promise<ColdEmailTemplate> {
  return apiRequest<ColdEmailTemplate>(`/api/cold-emails/templates/${id}`, {
    method: "PUT",
    body: JSON.stringify(template),
  });
}

export async function deleteColdTemplate(id: number): Promise<{ message: string }> {
  return apiRequest<{ message: string }>(`/api/cold-emails/templates/${id}`, {
    method: "DELETE",
  });
}

export async function getColdContacts(): Promise<ColdEmailContact[]> {
  return apiRequest<ColdEmailContact[]>("/api/cold-contacts");
}

export async function createColdContact(contact: {
  name: string;
  company?: string;
  sector?: string;
  email: string;
}): Promise<ColdEmailContact> {
  return apiRequest<ColdEmailContact>("/api/cold-contacts", {
    method: "POST",
    body: JSON.stringify(contact),
  });
}

export async function bulkCreateColdContacts(
  contacts: Array<{ name: string; company?: string; sector?: string; email: string }>
): Promise<ColdEmailContact[]> {
  return apiRequest<ColdEmailContact[]>("/api/cold-contacts/bulk", {
    method: "POST",
    body: JSON.stringify(contacts),
  });
}

export async function deleteColdContact(id: number): Promise<{ message: string }> {
  return apiRequest<{ message: string }>(`/api/cold-contacts/${id}`, {
    method: "DELETE",
  });
}

export async function sendColdEmails(
  contactIds: number[],
  templateId: number
): Promise<{
  message: string;
  sentCount: number;
  templateName: string;
  contacts: Array<{ id: number; name: string; email: string }>;
}> {
  return apiRequest("/api/cold-emails/send", {
    method: "POST",
    body: JSON.stringify({ contactIds, templateId }),
  });
}

export async function getColdEmailStats(): Promise<ColdEmailStats> {
  return apiRequest<ColdEmailStats>("/api/cold-emails/stats");
}

// ============ Founders API ============

export interface Founder {
  id: number;
  name: string;
  email: string;
  company?: string;
  sector?: string;
  linkedinUrl?: string;
  fundingStage?: string;
  location?: string;
  createdAt?: string;
}

export async function getFounders(
  page: number = 1,
  pageSize: number = 50,
  sector?: string
): Promise<Founder[]> {
  const params = new URLSearchParams({
    page: String(page),
    page_size: String(pageSize),
  });
  if (sector) params.append("sector", sector);
  return apiRequest<Founder[]>(`/api/founders?${params.toString()}`);
}

export async function getFoundersCount(): Promise<{ count: number }> {
  return apiRequest<{ count: number }>("/api/founders/count");
}

export async function sendColdEmailsToFounders(
  founderIds: number[],
  templateId: number
): Promise<{
  message: string;
  sentCount: number;
  templateName: string;
  founders: Array<{ id: number; name: string; email: string }>;
}> {
  return apiRequest("/api/cold-emails/send-to-founders", {
    method: "POST",
    body: JSON.stringify({ founderIds, templateId }),
  });
}

// ============ Today's Jobs API ============

export async function getTodaysJobs(limit: number = 10): Promise<JobsListResponse> {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const todayISO = today.toISOString();

  return apiRequest<JobsListResponse>(`/api/jobs?page=1&page_size=${limit}&created_after=${todayISO}`);
}

export async function applyToJob(jobId: string): Promise<{ success: boolean; message: string; jobId?: string }> {
  return apiRequest("/api/jobs/apply", {
    method: "POST",
    body: JSON.stringify({ job_id: jobId }),
  });
}

// ============ Resume Editor API ============

import type { ResumeData } from "@/lib/types/resume";

export async function parseResumeStructured(
  file: File
): Promise<{ success: boolean; resumeData?: ResumeData; error?: string }> {
  const formData = new FormData();
  formData.append("file", file);

  const token = getToken();
  const headers: Record<string, string> = {};
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}/resume/parse`, {
    method: "POST",
    body: formData,
    credentials: "include",
    headers,
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ detail: "Failed to parse resume" }));
    throw new Error(error.detail || `HTTP ${response.status}`);
  }

  return response.json();
}

export async function sendResumeChat(
  message: string,
  resumeData: ResumeData,
  history: { role: string; content: string }[]
): Promise<{ resumeData: ResumeData; assistantMessage: string }> {
  return apiRequest("/resume/chat", {
    method: "POST",
    body: JSON.stringify({
      message,
      resumeData,
      history,
    }),
  });
}

export async function saveResume(
  resumeData: ResumeData,
  fileName?: string
): Promise<{ success: boolean }> {
  return apiRequest("/resume/save", {
    method: "POST",
    body: JSON.stringify({ resumeData, fileName }),
  });
}

export async function loadResume(): Promise<{
  success: boolean;
  resumeData: ResumeData | null;
  fileName?: string;
  updatedAt?: string;
}> {
  return apiRequest("/resume/load");
}

export async function exportResumePdf(resumeData: ResumeData): Promise<Blob> {
  const token = getToken();
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}/resume/export-pdf`, {
    method: "POST",
    credentials: "include",
    headers,
    body: JSON.stringify({ resumeData }),
  });

  if (!response.ok) {
    throw new Error("Failed to export PDF");
  }

  return response.blob();
}
