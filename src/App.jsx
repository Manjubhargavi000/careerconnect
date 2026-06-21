import { useState, useMemo, useEffect, useRef, useCallback } from 'react'
import { useApp } from './context/AppContext'
import { useFetch } from './hooks/useFetch'
import { buildJobsUrl, normalizeJob } from './services/api'
import FetchStatus from './components/FetchStatus'
import './App.css'

// ── Profile Completion Banner ─────────────────────────────────
function ProfileBanner() {
  const { user, setPage } = useApp()
  const [dismissed, setDismissed] = useState(
    () => localStorage.getItem('cc_banner_dismissed') === 'true'
  )

  // Only show when: signed in + profile not filled + not dismissed
  if (!user || user.detailsFilled || dismissed) return null

  function dismiss() {
    localStorage.setItem('cc_banner_dismissed', 'true')
    setDismissed(true)
  }

  return (
    <div className="profile-banner" role="alert" aria-live="polite">
      <div className="profile-banner__inner">
        <span className="profile-banner__icon" aria-hidden="true">👋</span>
        <div className="profile-banner__text">
          <strong>Complete your profile</strong> — add your details so employers can find you faster.
        </div>
        <div className="profile-banner__actions">
          <button
            className="profile-banner__fill-btn"
            onClick={() => setPage('basic-details')}
          >
            Fill Profile
          </button>
          <button
            className="profile-banner__dismiss"
            onClick={dismiss}
            aria-label="Dismiss profile prompt"
          >
            ✕
          </button>
        </div>
      </div>
    </div>
  )
}

// ── Job Data ─────────────────────────────────────────────────
const jobsData = [
  // ── IT Giants ──────────────────────────────────────────────
  { id: 1,  company: 'Infosys',       logoText: 'IN',  logoBg: '#007cc3', isNew: true,  isFeatured: true,  role: 'React Developer',              postedAt: '1d Ago',  contract: 'Full Time', location: 'Bangalore', sector: 'Technology', experience: 'Mid Level', salary: '₹8 Lacs - ₹14 Lacs PA',   salaryMin: 800000,  tags: ['React.js', 'JavaScript', 'HTML', 'CSS', 'REST API'] },
  { id: 2,  company: 'Wipro',         logoText: 'WI',  logoBg: '#341c5c', isNew: true,  isFeatured: true,  role: 'Full Stack Developer',         postedAt: '1d Ago',  contract: 'Full Time', location: 'Hyderabad', sector: 'Technology', experience: 'Mid Level', salary: '₹10 Lacs - ₹18 Lacs PA',  salaryMin: 1000000, tags: ['React.js', 'Node.js', 'MongoDB'] },
  { id: 3,  company: 'TCS',           logoText: 'TC',  logoBg: '#1e3a5f', isNew: false, isFeatured: false, role: 'Java Developer',               postedAt: '2d Ago',  contract: 'Full Time', location: 'Pune',      sector: 'Technology', experience: 'Junior',    salary: '₹5 Lacs - ₹9 Lacs PA',    salaryMin: 500000,  tags: ['Java', 'Spring Boot', 'Oracle DB'] },
  { id: 4,  company: 'Tech Mahindra', logoText: 'TM',  logoBg: '#e31837', isNew: true,  isFeatured: false, role: 'Python Developer',             postedAt: '2d Ago',  contract: 'Full Time', location: 'Chennai',   sector: 'Technology', experience: 'Junior',    salary: '₹5 Lacs - ₹10 Lacs PA',   salaryMin: 500000,  tags: ['Python', 'Django', 'PostgreSQL'] },
  { id: 5,  company: 'Cognizant',     logoText: 'CG',  logoBg: '#0033a0', isNew: false, isFeatured: true,  role: 'Frontend Developer',           postedAt: '3d Ago',  contract: 'Full Time', location: 'Mumbai',    sector: 'Technology', experience: 'Mid Level', salary: '₹9 Lacs - ₹16 Lacs PA',   salaryMin: 900000,  tags: ['React.js', '.NET', 'SQL Server'] },
  { id: 6,  company: 'Accenture',     logoText: 'AC',  logoBg: '#a100ff', isNew: true,  isFeatured: true,  role: 'Full Stack Developer',         postedAt: '1d Ago',  contract: 'Full Time', location: 'Bangalore', sector: 'Technology', experience: 'Mid Level', salary: '₹12 Lacs - ₹22 Lacs PA',  salaryMin: 1200000, tags: ['React.js', 'Node.js', 'AWS'] },
  { id: 7,  company: 'Capgemini',     logoText: 'CA',  logoBg: '#003189', isNew: false, isFeatured: false, role: 'Java Developer',               postedAt: '4d Ago',  contract: 'Full Time', location: 'Pune',      sector: 'Technology', experience: 'Mid Level', salary: '₹10 Lacs - ₹18 Lacs PA',  salaryMin: 1000000, tags: ['Java', 'Spring Boot', 'Azure'] },
  { id: 8,  company: 'IBM',           logoText: 'IB',  logoBg: '#006699', isNew: false, isFeatured: false, role: 'AI Engineer',                  postedAt: '5d Ago',  contract: 'Full Time', location: 'Bangalore', sector: 'Technology', experience: 'Senior',    salary: '₹20 Lacs - ₹35 Lacs PA',  salaryMin: 2000000, tags: ['Python', 'AI/ML', 'Cloud'] },
  { id: 9,  company: 'Oracle',        logoText: 'OR',  logoBg: '#c74634', isNew: false, isFeatured: false, role: 'Database Administrator',       postedAt: '1w Ago',  contract: 'Full Time', location: 'Hyderabad', sector: 'Technology', experience: 'Senior',    salary: '₹18 Lacs - ₹30 Lacs PA',  salaryMin: 1800000, tags: ['Java', 'Oracle Database', 'Cloud'] },
  { id: 10, company: 'Microsoft',     logoText: 'MS',  logoBg: '#00a4ef', isNew: true,  isFeatured: true,  role: 'Software Engineer',            postedAt: '2d Ago',  contract: 'Full Time', location: 'Hyderabad', sector: 'Technology', experience: 'Senior',    salary: '₹30 Lacs - ₹55 Lacs PA',  salaryMin: 3000000, tags: ['React.js', 'C#', '.NET', 'Azure'] },
  { id: 11, company: 'Google',        logoText: 'GO',  logoBg: '#4285f4', isNew: true,  isFeatured: true,  role: 'Backend Developer',            postedAt: '1d Ago',  contract: 'Full Time', location: 'Bangalore', sector: 'Technology', experience: 'Senior',    salary: '₹40 Lacs - ₹80 Lacs PA',  salaryMin: 4000000, tags: ['Python', 'Go', 'Kubernetes'] },
  { id: 12, company: 'Amazon',        logoText: 'AM',  logoBg: '#ff9900', isNew: true,  isFeatured: true,  role: 'SDE-1',                        postedAt: '1d Ago',  contract: 'Full Time', location: 'Bangalore', sector: 'Technology', experience: 'Junior',    salary: '₹25 Lacs - ₹40 Lacs PA',  salaryMin: 2500000, tags: ['Java', 'AWS', 'Microservices'] },
  { id: 13, company: 'Zoho',          logoText: 'ZO',  logoBg: '#e42527', isNew: false, isFeatured: false, role: 'Full Stack Developer',         postedAt: '3d Ago',  contract: 'Full Time', location: 'Chennai',   sector: 'Technology', experience: 'Mid Level', salary: '₹8 Lacs - ₹15 Lacs PA',   salaryMin: 800000,  tags: ['Java', 'JavaScript', 'MySQL'] },
  { id: 14, company: 'Freshworks',    logoText: 'FW',  logoBg: '#25c16f', isNew: true,  isFeatured: false, role: 'Frontend Developer',           postedAt: '2d Ago',  contract: 'Full Time', location: 'Chennai',   sector: 'Technology', experience: 'Mid Level', salary: '₹12 Lacs - ₹20 Lacs PA',  salaryMin: 1200000, tags: ['React.js', 'Node.js', 'MongoDB'] },

  // ── Indian Startups ─────────────────────────────────────────
  { id: 15, company: 'Razorpay',      logoText: 'RZ',  logoBg: '#2d9ee0', isNew: true,  isFeatured: true,  role: 'React Developer',              postedAt: '1d Ago',  contract: 'Full Time', location: 'Bangalore', sector: 'Fintech',    experience: 'Mid Level', salary: '₹15 Lacs - ₹28 Lacs PA',  salaryMin: 1500000, tags: ['React.js', 'TypeScript', 'Redux', 'REST API'] },
  { id: 16, company: 'CRED',          logoText: 'CR',  logoBg: '#1a1a1a', isNew: true,  isFeatured: false, role: 'Android Developer',            postedAt: '2d Ago',  contract: 'Full Time', location: 'Bangalore', sector: 'Fintech',    experience: 'Mid Level', salary: '₹18 Lacs - ₹30 Lacs PA',  salaryMin: 1800000, tags: ['React.js', 'Java', 'Kotlin', 'AWS'] },
  { id: 17, company: 'Groww',         logoText: 'GR',  logoBg: '#00d09c', isNew: false, isFeatured: true,  role: 'Frontend Developer',           postedAt: '3d Ago',  contract: 'Full Time', location: 'Bangalore', sector: 'Fintech',    experience: 'Junior',    salary: '₹10 Lacs - ₹18 Lacs PA',  salaryMin: 1000000, tags: ['React.js', 'JavaScript', 'Redux Toolkit'] },
  { id: 18, company: 'Zerodha',       logoText: 'ZD',  logoBg: '#387ed1', isNew: false, isFeatured: false, role: 'Full Stack Developer',         postedAt: '4d Ago',  contract: 'Full Time', location: 'Bangalore', sector: 'Fintech',    experience: 'Mid Level', salary: '₹15 Lacs - ₹25 Lacs PA',  salaryMin: 1500000, tags: ['React.js', 'Node.js', 'PostgreSQL'] },
  { id: 19, company: 'PhonePe',       logoText: 'PP',  logoBg: '#5f259f', isNew: true,  isFeatured: false, role: 'Software Engineer',            postedAt: '2d Ago',  contract: 'Full Time', location: 'Bangalore', sector: 'Fintech',    experience: 'Mid Level', salary: '₹18 Lacs - ₹32 Lacs PA',  salaryMin: 1800000, tags: ['React.js', 'Java', 'Microservices'] },
  { id: 20, company: 'Meesho',        logoText: 'ME',  logoBg: '#f43397', isNew: false, isFeatured: false, role: 'SDE-1',                        postedAt: '1w Ago',  contract: 'Full Time', location: 'Bangalore', sector: 'E-Commerce', experience: 'Junior',    salary: '₹12 Lacs - ₹22 Lacs PA',  salaryMin: 1200000, tags: ['React.js', 'Node.js', 'MongoDB'] },
  { id: 21, company: 'Postman',       logoText: 'PM',  logoBg: '#ef5b25', isNew: true,  isFeatured: false, role: 'Frontend Engineer',            postedAt: '3d Ago',  contract: 'Full Time', location: 'Bangalore', sector: 'Technology', experience: 'Mid Level', salary: '₹20 Lacs - ₹35 Lacs PA',  salaryMin: 2000000, tags: ['React.js', 'Electron', 'Node.js'] },
  { id: 22, company: 'BrowserStack',  logoText: 'BS',  logoBg: '#f5820e', isNew: false, isFeatured: true,  role: 'Software Engineer',            postedAt: '5d Ago',  contract: 'Full Time', location: 'Mumbai',    sector: 'Technology', experience: 'Mid Level', salary: '₹18 Lacs - ₹30 Lacs PA',  salaryMin: 1800000, tags: ['React.js', 'JavaScript', 'AWS'] },
  { id: 23, company: 'Darwinbox',     logoText: 'DB',  logoBg: '#4c2c8b', isNew: false, isFeatured: false, role: 'Java Developer',               postedAt: '1w Ago',  contract: 'Full Time', location: 'Hyderabad', sector: 'HR Tech',    experience: 'Mid Level', salary: '₹12 Lacs - ₹20 Lacs PA',  salaryMin: 1200000, tags: ['React.js', 'Java', 'Spring Boot'] },
  { id: 24, company: 'Freshworks',    logoText: 'FW',  logoBg: '#25c16f', isNew: true,  isFeatured: false, role: 'Full Stack Developer',         postedAt: '2d Ago',  contract: 'Full Time', location: 'Chennai',   sector: 'Technology', experience: 'Senior',    salary: '₹20 Lacs - ₹32 Lacs PA',  salaryMin: 2000000, tags: ['React.js', 'Node.js', 'TypeScript'] },
  { id: 25, company: 'Swiggy',        logoText: 'SW',  logoBg: '#fc8019', isNew: false, isFeatured: false, role: 'Backend Developer',            postedAt: '3d Ago',  contract: 'Full Time', location: 'Bangalore', sector: 'E-Commerce', experience: 'Mid Level', salary: '₹16 Lacs - ₹28 Lacs PA',  salaryMin: 1600000, tags: ['Java', 'Kafka', 'Microservices', 'AWS'] },
  { id: 26, company: 'Zomato',        logoText: 'ZM',  logoBg: '#e23744', isNew: false, isFeatured: false, role: 'iOS Developer',                postedAt: '1w Ago',  contract: 'Full Time', location: 'Gurugram',  sector: 'E-Commerce', experience: 'Mid Level', salary: '₹18 Lacs - ₹30 Lacs PA',  salaryMin: 1800000, tags: ['Swift', 'iOS', 'Xcode', 'REST API'] },
  { id: 27, company: 'Ola',           logoText: 'OL',  logoBg: '#5cb85c', isNew: false, isFeatured: false, role: 'Machine Learning Engineer',    postedAt: '2w Ago',  contract: 'Full Time', location: 'Bangalore', sector: 'Technology', experience: 'Senior',    salary: '₹22 Lacs - ₹40 Lacs PA',  salaryMin: 2200000, tags: ['Python', 'TensorFlow', 'Spark', 'AWS'] },
  { id: 28, company: 'Paytm',         logoText: 'PT',  logoBg: '#00b9f1', isNew: false, isFeatured: false, role: 'Android Developer',            postedAt: '5d Ago',  contract: 'Full Time', location: 'Noida',     sector: 'Fintech',    experience: 'Mid Level', salary: '₹12 Lacs - ₹22 Lacs PA',  salaryMin: 1200000, tags: ['Android', 'Kotlin', 'Java', 'Firebase'] },
  { id: 29, company: 'Byju\'s',       logoText: 'BJ',  logoBg: '#6a0dad', isNew: false, isFeatured: false, role: 'UI/UX Designer',               postedAt: '1w Ago',  contract: 'Full Time', location: 'Bangalore', sector: 'EdTech',     experience: 'Mid Level', salary: '₹10 Lacs - ₹18 Lacs PA',  salaryMin: 1000000, tags: ['Figma', 'Adobe XD', 'Sketch', 'Prototyping'] },
  { id: 30, company: 'Nykaa',         logoText: 'NK',  logoBg: '#e54b8f', isNew: true,  isFeatured: false, role: 'Data Scientist',               postedAt: '3d Ago',  contract: 'Full Time', location: 'Mumbai',    sector: 'E-Commerce', experience: 'Mid Level', salary: '₹14 Lacs - ₹24 Lacs PA',  salaryMin: 1400000, tags: ['Python', 'ML', 'Pandas', 'TensorFlow'] },

  // ── More roles across companies ─────────────────────────────
  { id: 31, company: 'Infosys',       logoText: 'IN',  logoBg: '#007cc3', isNew: false, isFeatured: false, role: 'DevOps Engineer',              postedAt: '4d Ago',  contract: 'Full Time', location: 'Pune',      sector: 'Technology', experience: 'Mid Level', salary: '₹12 Lacs - ₹20 Lacs PA',  salaryMin: 1200000, tags: ['Docker', 'Kubernetes', 'AWS', 'Jenkins'] },
  { id: 32, company: 'TCS',           logoText: 'TC',  logoBg: '#1e3a5f', isNew: false, isFeatured: false, role: 'QA Engineer',                  postedAt: '5d Ago',  contract: 'Full Time', location: 'Mumbai',    sector: 'Technology', experience: 'Junior',    salary: '₹4 Lacs - ₹8 Lacs PA',    salaryMin: 400000,  tags: ['Selenium', 'Java', 'TestNG', 'JIRA'] },
  { id: 33, company: 'Wipro',         logoText: 'WI',  logoBg: '#341c5c', isNew: false, isFeatured: false, role: 'Cybersecurity Analyst',        postedAt: '1w Ago',  contract: 'Full Time', location: 'Bangalore', sector: 'Technology', experience: 'Mid Level', salary: '₹10 Lacs - ₹18 Lacs PA',  salaryMin: 1000000, tags: ['SIEM', 'Splunk', 'Python', 'Network Security'] },
  { id: 34, company: 'HCL',           logoText: 'HC',  logoBg: '#005eb8', isNew: false, isFeatured: false, role: 'Network Engineer',             postedAt: '6d Ago',  contract: 'Full Time', location: 'Noida',     sector: 'Technology', experience: 'Junior',    salary: '₹4 Lacs - ₹7 Lacs PA',    salaryMin: 400000,  tags: ['Cisco', 'CCNA', 'TCP/IP', 'Linux'] },
  { id: 35, company: 'Accenture',     logoText: 'AC',  logoBg: '#a100ff', isNew: false, isFeatured: false, role: 'Business Analyst',             postedAt: '3d Ago',  contract: 'Full Time', location: 'Hyderabad', sector: 'Technology', experience: 'Mid Level', salary: '₹10 Lacs - ₹18 Lacs PA',  salaryMin: 1000000, tags: ['SQL', 'Power BI', 'Agile', 'JIRA'] },
  { id: 36, company: 'Capgemini',     logoText: 'CA',  logoBg: '#003189', isNew: true,  isFeatured: false, role: 'Cloud Engineer',               postedAt: '2d Ago',  contract: 'Full Time', location: 'Pune',      sector: 'Technology', experience: 'Mid Level', salary: '₹14 Lacs - ₹24 Lacs PA',  salaryMin: 1400000, tags: ['Azure', 'AWS', 'Terraform', 'CI/CD'] },
  { id: 37, company: 'Google',        logoText: 'GO',  logoBg: '#4285f4', isNew: false, isFeatured: true,  role: 'Data Scientist',               postedAt: '2d Ago',  contract: 'Full Time', location: 'Bangalore', sector: 'Technology', experience: 'Senior',    salary: '₹45 Lacs - ₹90 Lacs PA',  salaryMin: 4500000, tags: ['Python', 'BigQuery', 'TensorFlow', 'Statistics'] },
  { id: 38, company: 'Amazon',        logoText: 'AM',  logoBg: '#ff9900', isNew: false, isFeatured: false, role: 'Cloud Engineer',               postedAt: '4d Ago',  contract: 'Full Time', location: 'Hyderabad', sector: 'Technology', experience: 'Mid Level', salary: '₹25 Lacs - ₹45 Lacs PA',  salaryMin: 2500000, tags: ['AWS', 'Python', 'Terraform', 'Docker'] },
  { id: 39, company: 'Flipkart',      logoText: 'FL',  logoBg: '#2874f0', isNew: true,  isFeatured: false, role: 'Product Manager',              postedAt: '3d Ago',  contract: 'Full Time', location: 'Bangalore', sector: 'E-Commerce', experience: 'Senior',    salary: '₹30 Lacs - ₹55 Lacs PA',  salaryMin: 3000000, tags: ['Roadmapping', 'SQL', 'Agile', 'Analytics'] },
  { id: 40, company: 'Flipkart',      logoText: 'FL',  logoBg: '#2874f0', isNew: false, isFeatured: false, role: 'SDE-1',                        postedAt: '1w Ago',  contract: 'Full Time', location: 'Bangalore', sector: 'E-Commerce', experience: 'Junior',    salary: '₹22 Lacs - ₹35 Lacs PA',  salaryMin: 2200000, tags: ['Java', 'Spring Boot', 'MySQL', 'REST API'] },
  { id: 41, company: 'CRED',          logoText: 'CR',  logoBg: '#1a1a1a', isNew: false, isFeatured: false, role: 'Backend Developer',            postedAt: '5d Ago',  contract: 'Full Time', location: 'Bangalore', sector: 'Fintech',    experience: 'Mid Level', salary: '₹20 Lacs - ₹35 Lacs PA',  salaryMin: 2000000, tags: ['Java', 'Kotlin', 'Kafka', 'PostgreSQL'] },
  { id: 42, company: 'Razorpay',      logoText: 'RZ',  logoBg: '#2d9ee0', isNew: false, isFeatured: false, role: 'DevOps Engineer',              postedAt: '6d Ago',  contract: 'Full Time', location: 'Bangalore', sector: 'Fintech',    experience: 'Senior',    salary: '₹22 Lacs - ₹38 Lacs PA',  salaryMin: 2200000, tags: ['Kubernetes', 'Terraform', 'AWS', 'Go'] },
  { id: 43, company: 'Zomato',        logoText: 'ZM',  logoBg: '#e23744', isNew: true,  isFeatured: false, role: 'Data Analyst',                 postedAt: '2d Ago',  contract: 'Full Time', location: 'Gurugram',  sector: 'E-Commerce', experience: 'Junior',    salary: '₹8 Lacs - ₹14 Lacs PA',   salaryMin: 800000,  tags: ['SQL', 'Python', 'Tableau', 'Excel'] },
  { id: 44, company: 'Swiggy',        logoText: 'SW',  logoBg: '#fc8019', isNew: false, isFeatured: false, role: 'Mobile App Developer',         postedAt: '1w Ago',  contract: 'Full Time', location: 'Bangalore', sector: 'E-Commerce', experience: 'Mid Level', salary: '₹15 Lacs - ₹26 Lacs PA',  salaryMin: 1500000, tags: ['Flutter', 'Dart', 'Firebase', 'REST API'] },
  { id: 45, company: 'PhonePe',       logoText: 'PP',  logoBg: '#5f259f', isNew: false, isFeatured: false, role: 'Automation Test Engineer',     postedAt: '4d Ago',  contract: 'Full Time', location: 'Bangalore', sector: 'Fintech',    experience: 'Mid Level', salary: '₹12 Lacs - ₹20 Lacs PA',  salaryMin: 1200000, tags: ['Selenium', 'Appium', 'Python', 'Pytest'] },
  { id: 46, company: 'Paytm',         logoText: 'PT',  logoBg: '#00b9f1', isNew: true,  isFeatured: false, role: 'System Administrator',         postedAt: '3d Ago',  contract: 'Full Time', location: 'Noida',     sector: 'Fintech',    experience: 'Junior',    salary: '₹5 Lacs - ₹9 Lacs PA',    salaryMin: 500000,  tags: ['Linux', 'AWS', 'Bash', 'Monitoring'] },
  { id: 47, company: 'Meesho',        logoText: 'ME',  logoBg: '#f43397', isNew: false, isFeatured: false, role: 'Associate Software Engineer',  postedAt: '5d Ago',  contract: 'Full Time', location: 'Bangalore', sector: 'E-Commerce', experience: 'Junior',    salary: '₹8 Lacs - ₹14 Lacs PA',   salaryMin: 800000,  tags: ['React.js', 'JavaScript', 'Node.js'] },
  { id: 48, company: 'Groww',         logoText: 'GR',  logoBg: '#00d09c', isNew: false, isFeatured: false, role: 'Java Developer',               postedAt: '1w Ago',  contract: 'Full Time', location: 'Bangalore', sector: 'Fintech',    experience: 'Mid Level', salary: '₹14 Lacs - ₹24 Lacs PA',  salaryMin: 1400000, tags: ['Java', 'Spring Boot', 'Kafka', 'Redis'] },
  { id: 49, company: 'BrowserStack',  logoText: 'BS',  logoBg: '#f5820e', isNew: true,  isFeatured: false, role: 'QA Engineer',                  postedAt: '2d Ago',  contract: 'Full Time', location: 'Mumbai',    sector: 'Technology', experience: 'Junior',    salary: '₹7 Lacs - ₹12 Lacs PA',   salaryMin: 700000,  tags: ['Selenium', 'JavaScript', 'Cypress', 'JIRA'] },
  { id: 50, company: 'Postman',       logoText: 'PM',  logoBg: '#ef5b25', isNew: false, isFeatured: false, role: 'Embedded Systems Engineer',    postedAt: '2w Ago',  contract: 'Full Time', location: 'Bangalore', sector: 'Technology', experience: 'Senior',    salary: '₹18 Lacs - ₹32 Lacs PA',  salaryMin: 1800000, tags: ['C', 'C++', 'RTOS', 'Embedded Linux'] },
  { id: 51, company: 'Zerodha',       logoText: 'ZD',  logoBg: '#387ed1', isNew: false, isFeatured: false, role: 'Technical Support Engineer',   postedAt: '3d Ago',  contract: 'Full Time', location: 'Bangalore', sector: 'Fintech',    experience: 'Junior',    salary: '₹5 Lacs - ₹8 Lacs PA',    salaryMin: 500000,  tags: ['SQL', 'Python', 'APIs', 'Troubleshooting'] },
  { id: 52, company: 'Darwinbox',     logoText: 'DB',  logoBg: '#4c2c8b', isNew: true,  isFeatured: false, role: 'Product Manager',              postedAt: '4d Ago',  contract: 'Full Time', location: 'Hyderabad', sector: 'HR Tech',    experience: 'Senior',    salary: '₹25 Lacs - ₹45 Lacs PA',  salaryMin: 2500000, tags: ['Product Strategy', 'Agile', 'Analytics', 'SQL'] },
  { id: 53, company: 'Ola',           logoText: 'OL',  logoBg: '#5cb85c', isNew: false, isFeatured: false, role: 'Web Developer',                postedAt: '6d Ago',  contract: 'Full Time', location: 'Bangalore', sector: 'Technology', experience: 'Mid Level', salary: '₹10 Lacs - ₹18 Lacs PA',  salaryMin: 1000000, tags: ['React.js', 'Node.js', 'Express', 'MongoDB'] },
  { id: 54, company: 'Byju\'s',       logoText: 'BJ',  logoBg: '#6a0dad', isNew: false, isFeatured: false, role: 'Python Developer',             postedAt: '1w Ago',  contract: 'Full Time', location: 'Bangalore', sector: 'EdTech',     experience: 'Mid Level', salary: '₹10 Lacs - ₹18 Lacs PA',  salaryMin: 1000000, tags: ['Python', 'Django', 'REST API', 'MySQL'] },
  { id: 55, company: 'Nykaa',         logoText: 'NK',  logoBg: '#e54b8f', isNew: false, isFeatured: false, role: 'UI/UX Designer',               postedAt: '5d Ago',  contract: 'Contract',  location: 'Mumbai',    sector: 'E-Commerce', experience: 'Mid Level', salary: '₹10 Lacs - ₹16 Lacs PA',  salaryMin: 1000000, tags: ['Figma', 'Adobe XD', 'User Research', 'CSS'] },
]

const PAGE_SIZE = 6
const ALL_CITIES = [
  'Bangalore','Mumbai','Hyderabad','Pune','Chennai','Delhi','Noida','Gurugram',
  'Kolkata','Ahmedabad','Jaipur','Kochi','Indore','Bhopal','Chandigarh',
  'Coimbatore','Vizag','Nagpur','Lucknow','Mysore',
]
function isIndianLocation(location) {
  if (!location) return false
  const normalized = location.toLowerCase().replace(/[,]/g, ' ')
  if (normalized.includes('india')) return true
  return ALL_CITIES.some((city) => normalized.includes(city.toLowerCase()))
}
const SECTORS         = ['All Sectors', 'Technology', 'Fintech', 'E-Commerce', 'HR Tech', 'EdTech', 'Design']
const EXPERIENCE_LEVELS = ['Junior', 'Mid Level', 'Senior']
const SALARY_RANGES   = [
  { label: '₹0 – ₹3.5 Lacs PA',    min: 0,        max: 350000  },
  { label: '₹4 Lacs – ₹5 Lacs PA',  min: 400000,   max: 500000  },
  { label: '₹6 Lacs – ₹9 Lacs PA',  min: 600000,   max: 900000  },
  { label: '₹11 Lacs – ₹15 Lacs PA',min: 1100000,  max: 1500000 },
]
const CONTRACT_TYPES  = ['Full Time', 'Part Time', 'Contract']

// ── Components ────────────────────────────────────────────────

function CompanyLogo({ company, logoBg, logoText }) {
  return (
    <div className="company-logo" style={{ backgroundColor: logoBg }} aria-label={`${company} logo`}>
      <span className="logo-text">{logoText}</span>
    </div>
  )
}

function TagBadge({ label, onClick, removable }) {
  return (
    <button
      className={`tag-badge ${removable ? 'tag-badge--removable' : ''}`}
      onClick={() => onClick && onClick(label)}
      aria-label={removable ? `Remove filter: ${label}` : `Filter by ${label}`}
    >
      <span>{label}</span>
      {removable && <span className="tag-remove" aria-hidden="true">×</span>}
    </button>
  )
}

function JobCard({ job, onTagClick }) {
  const { toggleSave, isJobSaved } = useApp()
  const saved = isJobSaved(job.id)

  const displaySalary = job.salary
    ? String(job.salary)
        .replace(/(\d+)L/g, '$1 Lacs')
        .replace(/p\.a\./gi, 'PA')
    : job.salary || '—'

  return (
    <article className={`job-card ${job.isFeatured ? 'job-card--featured' : ''}`}>
      <CompanyLogo company={job.company} logoBg={job.logoBg} logoText={job.logoText} />

      <div className="job-info">
        <div className="job-header">
          <span className="company-name">{job.company}</span>
          {job.isNew && <span className="badge badge--new">NEW!</span>}
          {job.isFeatured && <span className="badge badge--featured">FEATURED</span>}
        </div>
        <h2 className="job-role">{job.role}</h2>
        <div className="job-meta">
          <span>📍 {job.location}</span>
          <span className="meta-dot" aria-hidden="true">•</span>
          <span>🕐 {job.contract}</span>
          <span className="meta-dot" aria-hidden="true">•</span>
          <span>⏱ {job.postedAt}</span>
        </div>
        <div className="job-footer">
          <span className="contract-pill">{job.contract}</span>
          <span className="salary">{displaySalary}</span>
        </div>
      </div>

      <div className="job-tags" role="list" aria-label="Required skills">
        {job.tags.map((tag) => (
          <div key={tag} role="listitem">
            <TagBadge label={tag} onClick={onTagClick} />
          </div>
        ))}
      </div>

      <button
        className={`save-job-btn ${saved ? 'save-job-btn--saved' : ''}`}
        onClick={() => toggleSave(job)}
        aria-label={saved ? `Remove ${job.role} from saved` : `Save ${job.role}`}
        title={saved ? 'Remove from saved' : 'Save job'}
      >
        {saved ? '🔖' : '🔖'}
        <span className="save-job-btn__indicator" aria-hidden="true">
          {saved ? '★' : '☆'}
        </span>
      </button>
    </article>
  )
}

function FilterSection({ title, expanded, onToggle, children }) {
  return (
    <div className="sidebar-section">
      <button className="sidebar-section__header" onClick={onToggle} aria-expanded={expanded}>
        <span>{title}</span>
        <span className="sidebar-section__icon" aria-hidden="true">{expanded ? '−' : '+'}</span>
      </button>
      {expanded && <div className="sidebar-section__body">{children}</div>}
    </div>
  )
}

function ActiveFilterBar({ filters, onRemove, onClear }) {
  if (filters.length === 0) return null
  return (
    <div className="filter-bar" role="region" aria-label="Active filters">
      <div className="filter-tags">
        {filters.map((f) => <TagBadge key={f} label={f} onClick={onRemove} removable />)}
      </div>
      <button className="clear-btn" onClick={onClear}>Clear</button>
    </div>
  )
}

// ── Main Jobs Page ────────────────────────────────────────────
export default function JobsPage() {
  const [keyword, setKeyword]     = useState('')
  const [locInput, setLocInput]   = useState('')
  const [sector, setSector]       = useState('All Sectors')

  const [selectedCompanies,  setSelectedCompanies]  = useState([])
  const [selectedExperience, setSelectedExperience] = useState([])
  const [selectedSalary,     setSelectedSalary]     = useState(null)
  const [selectedContracts,  setSelectedContracts]  = useState([])
  const [selectedLocations,  setSelectedLocations]  = useState([])

  const [openPanels, setOpenPanels] = useState({ companies: true, experience: true, salary: true, contract: true, location: true })
  const [tagFilters, setTagFilters] = useState([])
  const [activeSearch, setActiveSearch] = useState({ keyword: '', location: '', sector: 'All Sectors' })

  // ── API Fetch ─────────────────────────────────────────────
  // Fetch live jobs from Remotive API; fall back to local data on error
  const apiUrl = buildJobsUrl({ category: 'software-dev', limit: 20 })
  const { data: apiData, status: fetchStatus, error: fetchError, refetch } = useFetch(apiUrl)

  // Merge API jobs (normalized) on top of local jobs
  const jobsSource = useMemo(() => {
    if (fetchStatus === 'success' && apiData?.jobs?.length > 0) {
      const apiJobs = apiData.jobs
        .map((raw, i) => normalizeJob(raw, i))
        .filter((job) => job && isIndianLocation(job.location))
      // Deduplicate by title+company so local + API don't overlap weirdly
      const combined = [...apiJobs, ...jobsData]
      const seen = new Set()
      return combined.filter((j) => {
        const key = `${j.company}-${j.role}`.toLowerCase()
        if (seen.has(key)) return false
        seen.add(key)
        return true
      })
    }
    return jobsData  // fallback to local data while loading or on error
  }, [fetchStatus, apiData])

  // Infinite scroll state
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE)
  const [isLoadingMore, setIsLoadingMore] = useState(false)
  const loaderRef = useRef(null)

  function togglePanel(key) { setOpenPanels((p) => ({ ...p, [key]: !p[key] })) }
  function toggleCheck(list, setList, value) {
    setList((prev) => prev.includes(value) ? prev.filter((v) => v !== value) : [...prev, value])
  }
  function addTagFilter(tag)    { setTagFilters((p) => p.includes(tag) ? p : [...p, tag]) }
  function removeTagFilter(tag) { setTagFilters((p) => p.filter((f) => f !== tag)) }
  function clearTagFilters()    { setTagFilters([]) }

  function handleFindJob(e) {
    e.preventDefault()
    setActiveSearch({ keyword: keyword.trim(), location: locInput.trim(), sector })
    setVisibleCount(PAGE_SIZE)
  }

  function resetAll() {
    setSelectedCompanies([]); setSelectedExperience([]); setSelectedSalary(null)
    setSelectedContracts([]); setSelectedLocations([]); setTagFilters([])
    setKeyword(''); setLocInput('')
    setSector('All Sectors'); setActiveSearch({ keyword: '', location: '', sector: 'All Sectors' })
    setVisibleCount(PAGE_SIZE)
  }

  const allCompanies = useMemo(() => [...new Set(jobsSource.map((j) => j.company))], [jobsSource])

  const filteredJobs = useMemo(() => {
    return jobsSource.filter((job) => {
      const kw = activeSearch.keyword.toLowerCase()
      if (kw && !job.role.toLowerCase().includes(kw) && !job.company.toLowerCase().includes(kw)) return false
      const loc = activeSearch.location.toLowerCase()
      if (loc && !job.location.toLowerCase().includes(loc)) return false
      if (activeSearch.sector !== 'All Sectors' && job.sector !== activeSearch.sector) return false
      if (selectedCompanies.length  > 0 && !selectedCompanies.includes(job.company))     return false
      if (selectedExperience.length > 0 && !selectedExperience.includes(job.experience)) return false
      if (selectedSalary) {
        if (job.salaryMin < selectedSalary.min || job.salaryMin > selectedSalary.max) return false
      }
      if (selectedContracts.length > 0 && !selectedContracts.includes(job.contract)) return false
      if (selectedLocations.length > 0 && !selectedLocations.includes(job.location))  return false
      if (tagFilters.length > 0 && !tagFilters.every((t) => job.tags.includes(t)))   return false
      return true
    })
  }, [activeSearch, selectedCompanies, selectedExperience, selectedSalary, selectedContracts, selectedLocations, tagFilters])

  const visibleJobs = filteredJobs.slice(0, visibleCount)
  const hasMore     = visibleCount < filteredJobs.length

  // Infinite scroll observer
  const loadMore = useCallback(() => {
    if (isLoadingMore || !hasMore) return
    setIsLoadingMore(true)
    setTimeout(() => {
      setVisibleCount((c) => c + PAGE_SIZE)
      setIsLoadingMore(false)
    }, 600)
  }, [isLoadingMore, hasMore])

  useEffect(() => {
    const el = loaderRef.current
    if (!el) return
    const observer = new IntersectionObserver(
      (entries) => { if (entries[0].isIntersecting) loadMore() },
      { threshold: 0.1 }
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [loadMore])

  // Reset visible count when filters change
  useEffect(() => { setVisibleCount(PAGE_SIZE) }, [activeSearch, selectedCompanies, selectedExperience, selectedSalary, selectedContracts, selectedLocations, tagFilters])

  return (
    <>
      <ProfileBanner />

      {/* ── Header ── */}
      <header className="page-header" role="banner">
        <div className="header-overlay" aria-hidden="true" />
        <div className="header-content">
          <h1 className="header-title">Explore Jobs</h1>
          <p className="header-breadcrumb">Home &rsaquo; Explore Jobs</p>
        </div>
      </header>

      {/* ── Search Bar ── */}
      <div className="search-wrapper">
        <form className="search-bar" onSubmit={handleFindJob} role="search" aria-label="Job search">
          <div className="search-field">
            <span className="search-icon" aria-hidden="true">🔍</span>
            <input
              type="search"
              className="search-input"
              placeholder="Job Title, Keywords, or Phrase"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              aria-label="Job title or keywords"
            />
          </div>
          <div className="search-divider" aria-hidden="true" />
          <div className="search-field">
            <span className="search-icon" aria-hidden="true">📍</span>
            <input
              type="text"
              className="search-input"
              placeholder="City or Location"
              value={locInput}
              onChange={(e) => setLocInput(e.target.value)}
              aria-label="Location"
              list="city-suggestions"
              autoComplete="off"
            />
            <datalist id="city-suggestions">
              {ALL_CITIES.map((c) => <option key={c} value={c} />)}
            </datalist>
          </div>
          <div className="search-divider" aria-hidden="true" />
          <div className="search-field search-field--select">
            <select
              className="search-select"
              value={sector}
              onChange={(e) => setSector(e.target.value)}
              aria-label="Select sector"
            >
              {SECTORS.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <button type="submit" className="search-btn">Find Job</button>
        </form>
      </div>

      {/* ── Body ── */}
      <main className="page-main">
        {/* Sidebar */}
        <aside className="sidebar" aria-label="Filter jobs">
          <div className="sidebar-header">
            <span className="sidebar-title"><span aria-hidden="true">⚙</span> Refined By</span>
            <button className="reset-btn" onClick={resetAll}>Reset All</button>
          </div>

          <FilterSection title="Companies" expanded={openPanels.companies} onToggle={() => togglePanel('companies')}>
            {allCompanies.map((c) => {
              const count = jobsSource.filter((j) => j.company === c).length
              return (
                <label key={c} className="check-label">
                  <input type="checkbox" className="check-input" checked={selectedCompanies.includes(c)}
                    onChange={() => toggleCheck(selectedCompanies, setSelectedCompanies, c)} />
                  <span className="check-text">{c}</span>
                  <span className="check-count">({count})</span>
                </label>
              )
            })}
          </FilterSection>

          <FilterSection title="Experience" expanded={openPanels.experience} onToggle={() => togglePanel('experience')}>
            {EXPERIENCE_LEVELS.map((lvl) => (
              <label key={lvl} className="check-label">
                <input type="checkbox" className="check-input" checked={selectedExperience.includes(lvl)}
                  onChange={() => toggleCheck(selectedExperience, setSelectedExperience, lvl)} />
                <span className="check-text">{lvl}</span>
              </label>
            ))}
          </FilterSection>

          <FilterSection title="Salary" expanded={openPanels.salary} onToggle={() => togglePanel('salary')}>
            {SALARY_RANGES.map((range) => (
              <label key={range.label} className="check-label">
                <input type="radio" name="salary" className="check-input"
                  checked={selectedSalary?.label === range.label}
                  onChange={() => setSelectedSalary(selectedSalary?.label === range.label ? null : range)} />
                <span className="check-text">{range.label}</span>
              </label>
            ))}
          </FilterSection>

          <FilterSection title="Job Function" expanded={openPanels.contract} onToggle={() => togglePanel('contract')}>
            {CONTRACT_TYPES.map((type) => (
              <label key={type} className="check-label">
                <input type="checkbox" className="check-input" checked={selectedContracts.includes(type)}
                  onChange={() => toggleCheck(selectedContracts, setSelectedContracts, type)} />
                <span className="check-text">{type}</span>
              </label>
            ))}
          </FilterSection>

          <FilterSection title="Location" expanded={openPanels.location} onToggle={() => togglePanel('location')}>
            {ALL_CITIES.map((city) => {
              const count = jobsSource.filter((j) => j.location === city).length
              if (count === 0) return null
              return (
                <label key={city} className="check-label">
                  <input type="checkbox" className="check-input"
                    checked={selectedLocations.includes(city)}
                    onChange={() => toggleCheck(selectedLocations, setSelectedLocations, city)} />
                  <span className="check-text">{city}</span>
                  <span className="check-count">({count})</span>
                </label>
              )
            })}
          </FilterSection>
        </aside>

        {/* Results */}
        <div className="results-area">
          <div className="results-header">
            <span className="results-count" aria-live="polite">
              <strong>{filteredJobs.length}</strong> JOBS FOUND
            </span>
          </div>

          <ActiveFilterBar filters={tagFilters} onRemove={removeTagFilter} onClear={clearTagFilters} />

          <section className="job-list" aria-label="Job listings" aria-live="polite">
            {/* Show fetch states only when no results */}
            {visibleJobs.length === 0 ? (
              <FetchStatus
                status={fetchStatus === 'loading' ? 'loading' : 'success'}
                error={fetchError}
                onRetry={refetch}
                count={filteredJobs.length}
              />
            ) : (
              visibleJobs.map((job) => (
                <JobCard key={job.id} job={job} onTagClick={addTagFilter} />
              ))
            )}
          </section>

          {/* Infinite scroll loader */}
          <div ref={loaderRef} className="scroll-loader" aria-hidden="true">
            {isLoadingMore && (
              <div className="scroll-loader__inner">
                <span className="scroll-spinner" />
                <span className="scroll-loader__text">Loading more jobs…</span>
              </div>
            )}
            {!hasMore && filteredJobs.length > 0 && (
              <p className="scroll-end">You've seen all {filteredJobs.length} jobs</p>
            )}
          </div>
        </div>
      </main>
    </>
  )
}
