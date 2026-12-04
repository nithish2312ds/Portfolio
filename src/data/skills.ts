export interface SkillCategory {
  id: string;
  label: string;
  skills: string[];
}

/** Only list technologies you can substantiate in an interview (all drawn from the resume). */
export const skillCategories: SkillCategory[] = [
  {
    id: "languages",
    label: "Languages",
    skills: ["Python", "Java", "SQL", "PySpark"],
  },
  {
    id: "ai",
    label: "AI / ML",
    skills: ["LLM APIs", "LangGraph", "RAG pipelines", "Agent orchestration", "Vector search", "Evals", "Prompt engineering"],
  },
  {
    id: "data",
    label: "Data Engineering",
    skills: ["Apache Spark", "HDFS", "ETL / ELT pipelines", "PostgreSQL", "SQLite", "Redis", "Data quality monitoring"],
  },
  {
    id: "infra",
    label: "Infrastructure",
    skills: ["AWS", "FastAPI", "Spring Boot", "asyncio", "Docker", "New Relic", "Git"],
  },
];
