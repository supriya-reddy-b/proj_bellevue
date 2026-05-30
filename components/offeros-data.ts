export const commonDocuments = [
  { name: "Benefits Guide 2024.pdf", uploaded: "May 20, 2024", size: "2.4 MB" },
  { name: "Equity FAQ.pdf", uploaded: "May 18, 2024", size: "1.1 MB" },
  { name: "Stock Option Plan Summary.pdf", uploaded: "May 18, 2024", size: "852 KB" },
  { name: "PTO Policy.pdf", uploaded: "May 10, 2024", size: "620 KB" }
];

export const candidates = [
  {
    id: "alex-rivera",
    name: "Alex Rivera",
    email: "alex.rivera@email.com",
    role: "Senior Software Engineer",
    status: "Invited",
    files: "2 files",
    offerDetails: "Completed",
    lastUpdated: "May 21, 2024"
  },
  {
    id: "sarah-patel",
    name: "Sarah Patel",
    email: "sarah.patel@email.com",
    role: "Staff Product Designer",
    status: "Invited",
    files: "No files",
    offerDetails: "Not added",
    lastUpdated: "May 20, 2024"
  },
  {
    id: "michael-chen",
    name: "Michael Chen",
    email: "michael.chen@email.com",
    role: "Engineering Manager",
    status: "Active",
    files: "1 file",
    offerDetails: "Completed",
    lastUpdated: "May 19, 2024"
  },
  {
    id: "emma-thompson",
    name: "Emma Thompson",
    email: "emma.thompson@email.com",
    role: "Data Scientist",
    status: "Invited",
    files: "No files",
    offerDetails: "Not added",
    lastUpdated: "May 18, 2024"
  }
];

export const candidateProfile = {
  name: "Alex Rivera",
  role: "Senior Software Engineer",
  email: "alex.rivera@gmail.com",
  phone: "(415) 555-0198",
  location: "San Francisco, CA (Remote)",
  status: "Offer Sent",
  applicationId: "CND-2024-0876",
  source: "LinkedIn",
  appliedOn: "Apr 18, 2024",
  currentStage: "Offer Sent",
  expectedStart: "Jun 17, 2024",
  recruiter: "Jamie Lee"
};

export const uploadedDocuments = [
  { name: "Resume.pdf", uploaded: "Apr 18, 2024" },
  { name: "Portfolio.pdf", uploaded: "Apr 18, 2024" },
  { name: "Degree.pdf", uploaded: "Apr 18, 2024" },
  { name: "Offer Letter - Draft.pdf", uploaded: "May 10, 2024", action: "View" }
];

export const chatPreview = [
  {
    initials: "JR",
    name: "Jamie Lee",
    role: "Recruiter",
    message: "Thanks Alex! I'll sync with the team and follow up soon.",
    time: "May 10, 2024 10:15 AM"
  },
  {
    initials: "AR",
    name: "Alex Rivera",
    role: "Candidate",
    message: "Sounds good, thank you!",
    time: "May 9, 2024 4:32 PM"
  },
  {
    initials: "JR",
    name: "Jamie Lee",
    role: "Recruiter",
    message: "Great meeting you today! We'll be in touch with next steps.",
    time: "May 9, 2024 11:02 AM"
  }
];

export const concernSignals = [
  { label: "Compensation", level: "High", tone: "bg-red-50 text-danger" },
  { label: "Equity", level: "Medium", tone: "bg-amber-50 text-warning" },
  { label: "Remote Work", level: "Low", tone: "bg-green-50 text-success" }
];

export const apifySignals = [
  "GitHub active: pushed 7 commits in the last 30 days",
  "LinkedIn updated: added 2 new roles in the past 60 days",
  "Blog post about AI infra: published on May 6, 2024"
];

export const closingActions = [
  "Schedule hiring manager call",
  "Send equity explainer",
  "Highlight remote policy"
];

export const portalMessages = [
  {
    question: "What is the exercise window after I leave?",
    answer:
      "Based on the company's Equity FAQ, vested options generally must be exercised within 90 days after leaving the company. Unvested options are typically forfeited when employment ends.",
    sources: [
      "Equity FAQ - Post-termination exercise, Page 3",
      "Stock Option Agreement - Section 4.2, Page 7"
    ]
  },
  {
    question: "Can I early exercise my options?",
    answer:
      "I couldn't find a clear answer in the documents provided. The documents do not specify whether early exercise is allowed. Please confirm this with Acme or your recruiter.",
    sources: ["Equity FAQ", "Stock Option Agreement"]
  }
];
