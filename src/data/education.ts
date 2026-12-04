export interface Credential {
  id: string;
  institution: string;
  location: string;
  degree: string;
  field: string;
  period: string;
  status: "in-progress" | "completed";
  notes?: string[];
}

export const education: Credential[] = [
  {
    id: "uq-mds",
    institution: "The University of Queensland",
    location: "Brisbane, QLD, Australia",
    degree: "Master of Data Science",
    field: "Data Science",
    period: "Feb 2025 – Nov 2026",
    status: "completed",
  },
  {
    id: "vit-btech",
    institution: "Vellore Institute of Technology",
    location: "Vellore, India",
    degree: "Bachelor of Technology",
    field: "Computer Science",
    period: "Graduated May 2022",
    status: "completed",
    notes: ["CGPA 9.16 / 10.0"],
  },
];
