"use client"

import { TrendingUp, Code, Palette, FlaskConical, Shield, Briefcase, Users, DollarSign, ChevronRight } from "lucide-react"
import { useScrollFadeIn } from "@/hooks/useScrollFadeIn"

interface CategoryCardProps {
  icon: React.ReactNode
  title: string
  jobCount: number
  active?: boolean
}

function CategoryCard({ icon, title, jobCount, active }: CategoryCardProps) {
  return (
    <div
      className={`flex items-center justify-between p-4 rounded-xl cursor-pointer transition-all ${
        active
          ? "bg-[#0f172a] text-white"
          : "bg-white border border-gray-100 hover:border-[#0f172a]"
      }`}
    >
      <div className="flex items-center gap-3">
        <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
          active ? "bg-white/15 text-white" : "bg-gray-100 text-gray-600"
        }`}>
          {icon}
        </div>
        <div>
          <h3 className={`font-medium text-sm ${active ? "text-white" : "text-gray-900"}`}>{title}</h3>
          <p className={`text-xs ${active ? "text-white/70" : "text-gray-500"}`}>
            {jobCount} Jobs Available
          </p>
        </div>
      </div>
      <ChevronRight className="w-5 h-5" />
    </div>
  )
}

export function PlatformSolutions() {
  const heading = useScrollFadeIn()
  const grid = useScrollFadeIn()

  const categories: CategoryCardProps[] = [
    { icon: <TrendingUp className="w-5 h-5" />, title: "Marketing", jobCount: 58 },
    { icon: <Code className="w-5 h-5" />, title: "Development", jobCount: 48 },
    { icon: <Palette className="w-5 h-5" />, title: "UI/UX Design", jobCount: 78, active: true },
    { icon: <FlaskConical className="w-5 h-5" />, title: "Human Research", jobCount: 120 },
    { icon: <Shield className="w-5 h-5" />, title: "Security", jobCount: 90 },
    { icon: <Briefcase className="w-5 h-5" />, title: "Business", jobCount: 31 },
    { icon: <Users className="w-5 h-5" />, title: "Management", jobCount: 52 },
    { icon: <DollarSign className="w-5 h-5" />, title: "Finance", jobCount: 80 },
  ]

  return (
    <section className="bg-white py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div ref={heading.ref} className={`text-center mb-8 ${heading.className}`}>
          <h2 className="text-2xl font-bold text-gray-900">One platform Many Solutions</h2>
        </div>

        <div ref={grid.ref} className={`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 ${grid.className}`}>
          {categories.map((category, index) => (
            <CategoryCard key={index} {...category} />
          ))}
        </div>
      </div>
    </section>
  )
}
