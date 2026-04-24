export interface PersonalDetails {
  full_name: string
  email?: string | null
  phone?: string | null
  linkedin?: string | null
  github?: string | null
  website?: string | null
  location?: string | null
}

export interface WorkExperience {
  title: string
  company: string
  location?: string | null
  start_date?: string | null
  end_date?: string | null
  bullets: string[]
}

export interface Education {
  degree: string
  institution: string
  graduation_year?: string | null
  gpa?: string | null
}

export interface Project {
  name: string
  description: string
  technologies?: string[]
  url?: string | null
}

export interface ResumeData {
  personal_details: PersonalDetails
  summary: string
  work_experience: WorkExperience[]
  education: Education[]
  skills: string[]
  projects: Project[]
  certifications: string[]
}

export interface ChatMessage {
  id: string
  role: "user" | "assistant"
  content: string
  timestamp: Date
}
