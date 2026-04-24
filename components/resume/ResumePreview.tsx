"use client"

import type { ResumeData } from "@/lib/types/resume"
import { Mail, Phone, MapPin, Linkedin, Github, Globe, ExternalLink } from "lucide-react"

interface ResumePreviewProps {
  data: ResumeData
}

export function ResumePreview({ data }: ResumePreviewProps) {
  const { personal_details, summary, work_experience, education, skills, projects, certifications } = data

  return (
    <div className="bg-white shadow-lg rounded-xl p-8 mx-4 my-4 max-w-[8.5in] min-h-[11in]">
      {/* Header */}
      <div className="text-center border-b border-gray-300 pb-4 mb-5">
        <h1 className="text-2xl font-bold text-gray-900 mb-1">
          {personal_details.full_name}
        </h1>
        <div className="flex items-center justify-center gap-4 text-sm text-gray-600 flex-wrap">
          {personal_details.email && (
            <span className="flex items-center gap-1">
              <Mail className="w-3.5 h-3.5" />
              {personal_details.email}
            </span>
          )}
          {personal_details.phone && (
            <span className="flex items-center gap-1">
              <Phone className="w-3.5 h-3.5" />
              {personal_details.phone}
            </span>
          )}
          {personal_details.location && (
            <span className="flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5" />
              {personal_details.location}
            </span>
          )}
        </div>
        <div className="flex items-center justify-center gap-4 text-sm text-gray-500 mt-1 flex-wrap">
          {personal_details.linkedin && (
            <span className="flex items-center gap-1">
              <Linkedin className="w-3.5 h-3.5" />
              {personal_details.linkedin}
            </span>
          )}
          {personal_details.github && (
            <span className="flex items-center gap-1">
              <Github className="w-3.5 h-3.5" />
              {personal_details.github}
            </span>
          )}
          {personal_details.website && (
            <span className="flex items-center gap-1">
              <Globe className="w-3.5 h-3.5" />
              {personal_details.website}
            </span>
          )}
        </div>
      </div>

      {/* Summary */}
      {summary && (
        <section className="mb-5">
          <SectionHeading>Summary</SectionHeading>
          <p className="text-sm text-gray-700 leading-relaxed">{summary}</p>
        </section>
      )}

      {/* Work Experience */}
      {work_experience && work_experience.length > 0 && (
        <section className="mb-5">
          <SectionHeading>Experience</SectionHeading>
          <div className="space-y-4">
            {work_experience.map((exp, i) => (
              <div key={i}>
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="text-sm font-semibold text-gray-900">{exp.title}</h3>
                    <p className="text-sm text-gray-600">
                      {exp.company}
                      {exp.location ? ` — ${exp.location}` : ""}
                    </p>
                  </div>
                  {(exp.start_date || exp.end_date) && (
                    <span className="text-xs text-gray-500 whitespace-nowrap ml-4">
                      {exp.start_date} — {exp.end_date || "Present"}
                    </span>
                  )}
                </div>
                {exp.bullets && exp.bullets.length > 0 && (
                  <ul className="mt-1.5 space-y-1 ml-4">
                    {exp.bullets.map((bullet, j) => (
                      <li key={j} className="text-sm text-gray-700 list-disc">
                        {bullet}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Education */}
      {education && education.length > 0 && (
        <section className="mb-5">
          <SectionHeading>Education</SectionHeading>
          <div className="space-y-3">
            {education.map((edu, i) => (
              <div key={i} className="flex justify-between items-start">
                <div>
                  <h3 className="text-sm font-semibold text-gray-900">{edu.degree}</h3>
                  <p className="text-sm text-gray-600">{edu.institution}</p>
                  {edu.gpa && (
                    <p className="text-xs text-gray-500">GPA: {edu.gpa}</p>
                  )}
                </div>
                {edu.graduation_year && (
                  <span className="text-xs text-gray-500 whitespace-nowrap ml-4">
                    {edu.graduation_year}
                  </span>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Skills */}
      {skills && skills.length > 0 && (
        <section className="mb-5">
          <SectionHeading>Skills</SectionHeading>
          <div className="flex flex-wrap gap-2">
            {skills.map((skill, i) => (
              <span
                key={i}
                className="px-2.5 py-1 bg-gray-100 text-gray-700 rounded-md text-xs font-medium"
              >
                {skill}
              </span>
            ))}
          </div>
        </section>
      )}

      {/* Projects */}
      {projects && projects.length > 0 && (
        <section className="mb-5">
          <SectionHeading>Projects</SectionHeading>
          <div className="space-y-3">
            {projects.map((project, i) => (
              <div key={i}>
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-semibold text-gray-900">{project.name}</h3>
                  {project.url && (
                    <a href={project.url} target="_blank" rel="noopener noreferrer" className="text-blue-500">
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>
                <p className="text-sm text-gray-700 mt-0.5">{project.description}</p>
                {project.technologies && project.technologies.length > 0 && (
                  <p className="text-xs text-gray-500 mt-1">
                    {project.technologies.join(" · ")}
                  </p>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Certifications */}
      {certifications && certifications.length > 0 && (
        <section className="mb-5">
          <SectionHeading>Certifications</SectionHeading>
          <ul className="space-y-1 ml-4">
            {certifications.map((cert, i) => (
              <li key={i} className="text-sm text-gray-700 list-disc">
                {cert}
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  )
}

function SectionHeading({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="text-xs font-bold uppercase tracking-wider text-gray-800 border-b border-gray-200 pb-1 mb-3">
      {children}
    </h2>
  )
}
