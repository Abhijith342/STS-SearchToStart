export const users = {
  student: {
    id: 1,
    name: "Alex Johnson",
    role: "STUDENT",
    isVerified: true,
    gradYear: 2024,
    visibility: "PUBLIC",
    completeness: 85,
    reputation: 4.5,
    topDomain: "Web Development",
    topScore: 92,
    interests: ["Web Development", "AI and ML"]
  },
  startup: {
    id: 2,
    name: "NexusAI",
    role: "STARTUP",
    isVerified: true,
    tier: "EARLY",
    tierLimit: 2,
    reputation: 4.8
  },
  admin: {
    id: 3,
    name: "System Admin",
    role: "ADMIN",
    isVerified: true
  }
};

export const notifications = [
  { id: 1, type: "application_status", message: "Application accepted by FinFlow.", timestamp: "1 hour ago", read: false },
  { id: 2, type: "project_match", message: "New project matches your Web Dev domain.", timestamp: "2 hours ago", read: false },
  { id: 3, type: "idea_liked", message: "Someone liked your 'Crypto Wallet' idea.", timestamp: "1 day ago", read: true },
  { id: 4, type: "rating_received", message: "You received a new 5-star rating.", timestamp: "2 days ago", read: true },
  { id: 5, type: "verification_update", message: "Your account is now verified.", timestamp: "3 days ago", read: true }
];

export const skillDomains = [
  { domain: "Web Development", score: 92 },
  { domain: "Data Science", score: 65 },
  { domain: "Mobile Development", score: 38 },
  { domain: "AI and ML", score: 45 },
];

export const recommendedProjects = [];

export const studentIdeas = [];

export const studentProjects = [
  { id: 1, title: "E-Commerce Mock", domain: "Web Dev", techStack: ["React", "Express"], githubUrl: "https://github.com", demoUrl: "https://demo.com" }
];

export const receivedApplications = [
  { id: 1, studentId: 1, studentName: "Alex Johnson", topDomain: "Web Dev", topScore: 92, completeness: 85, date: "Oct 15, 2024", status: "PENDING" },
  { id: 2, studentId: 4, studentName: "Sarah Connor", topDomain: "AI", topScore: 71, completeness: 90, date: "Oct 14, 2024", status: "ACCEPTED" }
];

export const domainsList = [
  "AI and ML", "Web Development", "Mobile Development", "Data Science", "Fintech", "HealthTech", "EdTech", "Sustainability", "Cybersecurity", "Blockchain"
];
