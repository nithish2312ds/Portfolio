export interface ExperienceRole {
  id: string;
  company: string;
  title: string;
  location: string;
  /** Free-form period label, e.g. "May 2022 – May 2024". */
  period: string;
  duration: string;
  summary: string;
  stack: string[];
  /** Headline achievements – shown first. */
  highlights: string[];
  /** Secondary details – revealed on demand, not all at once. */
  details: string[];
}

export const experience: ExperienceRole[] = [
  {
    id: "chatstat",
    company: "Chatstat",
    title: "AI Engineering Intern",
    location: "Brisbane, QLD, Australia",
    period: "Aug 2026 – Oct 2026",
    duration: "3 months",
    summary:
      "Built LLM-powered content analysis and moderation features for a child-safety monitoring product, shipped end to end in a startup team.",
    stack: ["Python", "LLM APIs", "Data pipelines"],
    highlights: [
      "Built LLM-powered content analysis and moderation features, integrating AI models for content classification across the customer-facing Parent App and the analytics Dashboard.",
      "Developed data processing pipelines for ingesting and classifying user-generated content, supporting real-time risk assessment and alerting workflows.",
      "Shipped features end to end in a startup team, from problem scoping through backend implementation to production deployment.",
    ],
    details: [],
  },
  {
    id: "ge-aerospace",
    company: "GE Aerospace",
    title: "Software Engineering Specialist",
    location: "Bangalore, India",
    period: "May 2022 – May 2024",
    duration: "2 years",
    summary:
      "Led architecture and deployment of 12 Spring Boot microservices on AWS, powering mission-critical flight-operations data systems for global teams.",
    stack: ["Java", "Spring Boot", "AWS", "SQL", "New Relic", "Git"],
    highlights: [
      "Led architecture and deployment of 12 Spring Boot microservices on AWS behind mission-critical flight-operations data systems, owning services from design through production release.",
      "Built automated data-quality monitoring pipelines with scheduled jobs and SQL-based anomaly detection, flagging irregularities and auto-distributing reports, cutting missing invoices by 35%.",
      "Modernised a data-ingestion and file-processing workflow end to end with 15 validation checks, lifting user adoption by 77% while enforcing data integrity.",
    ],
    details: [
      "Integrated New Relic observability across 4 production applications, reducing incident detection time and mean time to resolution.",
      "Established version-controlled database deployments, improving traceability of every change.",
    ],
  },
];
