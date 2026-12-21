export interface TechItem {
  id: string
  name: string
  category: string
  description: string
}

export const TECH_ITEMS: TechItem[] = [
  {
    id: 'git',
    name: 'Git',
    category: 'Version Control',
    description: 'Version control, branching and merging.',
  },
  {
    id: 'github',
    name: 'GitHub',
    category: 'Developer Platform',
    description: 'Code reviews and automated builds with GitHub Actions.',
  },
  {
    id: 'python',
    name: 'Python',
    category: 'Language',
    description: 'Core language for AI pipelines, scraping & backend services.',
  },
  {
    id: 'cpp',
    name: 'C++',
    category: 'Language',
    description: 'Systems programming, algorithms & high-performance computing.',
  },
  {
    id: 'react',
    name: 'React',
    category: 'Frontend',
    description: 'Component architecture, concurrent rendering & reactive state.',
  },
  {
    id: 'nodejs',
    name: 'Node.js',
    category: 'Backend Runtime',
    description: 'Event-driven server runtime for APIs & microservices.',
  },
  {
    id: 'html',
    name: 'HTML5',
    category: 'Frontend',
    description: 'Semantic, accessible, standards-compliant web structure.',
  },
  {
    id: 'css',
    name: 'CSS3',
    category: 'Frontend',
    description: 'Responsive layouts and animation.',
  },
  {
    id: 'javascript',
    name: 'JavaScript',
    category: 'Language',
    description: 'Asynchronous code and browser APIs.',
  },
  {
    id: 'cloudflare',
    name: 'Cloudflare',
    category: 'Infrastructure',
    description: 'Edge networking, Workers, DNS security & global caching.',
  },
  {
    id: 'vercel',
    name: 'Vercel',
    category: 'Infrastructure',
    description: 'Serverless edge deployment, CI/CD & frontend hosting.',
  },
  {
    id: 'postgresql',
    name: 'PostgreSQL',
    category: 'Database',
    description: 'Relational SQL engine with ACID guarantees & pgvector.',
  },
]
