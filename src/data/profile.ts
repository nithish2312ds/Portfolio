/**
 * Core identity and contact details. Edit freely – nothing here is
 * hardcoded into components. Source of truth: docs/Nithish's Resume.pdf.
 */
export const profile = {
  initials: "NK",
  name: "Nithish Kumar",
  title: "AI Engineer | Data Engineer",
  roles: ["AI Engineer", "Data Engineer"],
  tagline: "Agents, data pipelines and the back ends that keep them honest.",
  summary:
    "AI and data engineer with production experience building agent harnesses, LLM orchestration systems, distributed data pipelines and cloud-deployed applications. I ship end to end, from data ingestion and model integration through to deployment and monitoring. Master of Data Science graduate from The University of Queensland, with an AI engineering internship at Chatstat and two years as a Software Engineering Specialist at GE Aerospace.",
  interests: [
    "AI engineering",
    "Multi-agent systems",
    "LLM applications",
    "Backend systems",
    "Distributed data pipelines",
    "Applied statistics",
  ],
  location: "Brisbane, QLD, Australia",
  links: {
    linkedin: "https://www.linkedin.com/in/nithish-kumar2312",
    github: "https://github.com/nithish2312ds",
    email: "nithishkumarnk87@gmail.com",
    phone: "+61 421 047 065",
  },
  /**
   * Path relative to /public. The PDF lives at public/resume/Nithish-Kumar-Resume.pdf.
   * Set to "" or null to hide every resume link.
   */
  resumePath: "/resume/Nithish-Kumar-Resume.pdf" as string | null,
  /** Copy for the opening screen. First person, no slogans. */
  intro: {
    sub: "a ride through the things I've built",
    lede:
      "Six stops between where I started and what I'm building now. Scroll to ride, let it drive itself, or skip ahead to whatever you came for.",
  },
  closing: {
    headline: ["That's the ride.", "Below are my details."],
    signature: "NK",
    signatureRole: "AI ENGINEER · DATA ENGINEER",
  },
} as const;

export type Profile = typeof profile;
