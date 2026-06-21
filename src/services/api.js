/**
 * CareerConnect — API Service Layer
 *
 * All fetch calls go through here.
 * Swap BASE_URL with your real backend when ready.
 *
 * We use the free public Remotive API as a demo:
 *   https://remotive.com/api/remote-jobs
 *
 * Remotive returns jobs like:
 *   { jobs: [{ id, title, company_name, tags, job_type, candidate_required_location, ... }] }
 */

export const BASE_URL = 'https://remotive.com/api'

// ── Endpoints ────────────────────────────────────────────────

/**
 * Build the jobs URL with optional filters.
 * @param {object} params - { category, limit }
 */
export function buildJobsUrl({ category = 'software-dev', limit = 20 } = {}) {
  return `${BASE_URL}/remote-jobs?category=${category}&limit=${limit}`
}

/**
 * Transform a raw Remotive job object into CareerConnect's shape.
 * This is a "normalizer" — it maps API fields to what our components expect.
 */
export function normalizeJob(raw, index) {
  const companyName = raw.company_name ?? 'Unknown'
  const initials    = companyName
    .split(' ')
    .map((w) => w[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)

  // Pick a consistent colour from a palette based on company name hash
  const PALETTE = [
    '#2563eb','#7c3aed','#0ea5e9','#10b981','#f59e0b',
    '#ef4444','#ec4899','#6366f1','#14b8a6','#f97316',
  ]
  const colorIndex = companyName.split('').reduce((acc, c) => acc + c.charCodeAt(0), 0) % PALETTE.length

  // Normalise job_type → our contract values
  const typeMap = {
    'full_time': 'Full Time',
    'part_time': 'Part Time',
    'contract':  'Contract',
    'freelance': 'Contract',
    'internship':'Internship',
  }
  const contract = typeMap[raw.job_type] ?? 'Full Time'

  // Tags: Remotive gives `tags` as an array of strings
  const tags = Array.isArray(raw.tags) ? raw.tags.slice(0, 5) : []

  return {
    id:          raw.id ?? index,
    company:     companyName,
    logoText:    initials,
    logoBg:      PALETTE[colorIndex],
    logoUrl:     raw.company_logo ?? null,
    isNew:       index < 5,           // first 5 results are "new"
    isFeatured:  index < 2,           // first 2 are "featured"
    role:        raw.title ?? 'Developer',
    postedAt:    formatDate(raw.publication_date),
    contract,
    location:    raw.candidate_required_location || 'Remote',
    sector:      'Technology',
    salary:      formatSalaryINR(raw.salary_min, raw.salary_max),
    salaryMin:   raw.salary_min ? Math.round(raw.salary_min * 83) : 0,  // USD→INR approx
    experience:  'Mid Level',
    tags,
    url:         raw.url ?? '#',
    description: raw.description ?? '',
  }
}

/**
 * Convert USD salary range to Indian LPA display string.
 * Remotive sometimes provides salary_min / salary_max in USD.
 * 1 USD ≈ 83 INR; divide by 100000 to get lakhs.
 */
function formatSalaryINR(minUSD, maxUSD) {
  if (!minUSD && !maxUSD) return 'Negotiable'
  const toLPA = (usd) => Math.round((usd * 83) / 100000)
  if (minUSD && maxUSD) return `₹${toLPA(minUSD)} Lacs - ₹${toLPA(maxUSD)} Lacs PA`
  if (minUSD)           return `₹${toLPA(minUSD)} Lacs+ PA`
  if (maxUSD)           return `Up to ₹${toLPA(maxUSD)} Lacs PA`
  return 'Negotiable'
}

/**
 * Turn "2025-06-10T12:00:00" → "5d Ago" style label
 */
function formatDate(dateStr) {
  if (!dateStr) return 'Recently'
  const diff = Date.now() - new Date(dateStr).getTime()
  const days = Math.floor(diff / (1000 * 60 * 60 * 24))
  if (days === 0)      return 'Today'
  if (days === 1)      return '1d Ago'
  if (days < 7)        return `${days}d Ago`
  if (days < 30)       return `${Math.floor(days / 7)}w Ago`
  return `${Math.floor(days / 30)}mo Ago`
}
