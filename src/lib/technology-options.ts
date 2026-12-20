export const TECHNOLOGY_GROUPS = {
  Frontend: ["HTML", "CSS", "JavaScript", "TypeScript", "React", "Next.js", "Vue.js", "Angular", "Tailwind CSS", "Bootstrap", "Framer Motion", "Redux", "Vite", "Webpack", "Sass"],
  Backend: ["Node.js", "Express.js", "NestJS", "Python", "Flask", "Django", "Java", "Spring Boot", "PHP", "Laravel", ".NET", "REST APIs", "GraphQL", "FastAPI", "Ruby on Rails"],
  Databases: ["PostgreSQL", "MySQL", "MongoDB", "Supabase", "Firebase", "Redis", "SQLite", "Prisma", "JPA/Hibernate", "DynamoDB", "Oracle"],
  "DevOps & Cloud": ["Git", "GitHub", "GitLab", "Docker", "Kubernetes", "CI/CD", "GitHub Actions", "Jenkins", "Vercel", "AWS", "Azure", "Google Cloud", "Nginx", "Linux", "Terraform", "DigitalOcean"],
  Mobile: ["Android", "Kotlin", "Java Android", "React Native", "Flutter", "Expo", "Swift", "SwiftUI"],
  "AI, ML & Data": ["Python ML", "Machine Learning", "NLP", "OpenAI API", "Pandas", "NumPy", "TensorFlow", "PyTorch", "scikit-learn", "Power BI", "Apache Spark"],
  Testing: ["Jest", "Cypress", "Playwright", "Postman", "JUnit", "Selenium", "PyTest", "Mockito"],
  Tools: ["VS Code", "IntelliJ IDEA", "Figma", "Maven", "Gradle", "npm", "pnpm", "Yarn", "Jira", "Confluence", "Agile/Scrum", "AutomationEdge Process Studio"],
} as const

export type TechnologyCategory = keyof typeof TECHNOLOGY_GROUPS
export const TECHNOLOGY_CATEGORIES = Object.keys(TECHNOLOGY_GROUPS) as TechnologyCategory[]
