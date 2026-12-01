// Real logos (taste-skill icons.mjs, credits in public/icons/icons-credits.json).
// Keyed by the start of a CV keyword. "ink" marks are black and flip in dark mode.
// Microsoft marks aren't in a permitted icon set, so those stay as text.
const ICONS = {
  Java: "java", Kotlin: "kotlin-icon", TypeScript: "typescript-icon", JavaScript: "javascript",
  Python: "python", "Spring Boot": "spring-icon", "Node.js": "nodejs-icon", React: "react",
  AWS: "aws", Docker: "docker-icon", Rundeck: "rundeck", "Concourse CI": "concourse",
  "GitHub Actions": "github-actions", "Cloudflare Workers": "cloudflare-workers-icon",
  PostgreSQL: "postgresql", Flyway: "flyway", DynamoDB: "aws-dynamodb", Snowflake: "snowflake-icon",
  Salesforce: "salesforce", "Prisma ORM": "prisma", SQLite: "sqlite",
  "Model Context Protocol": "model-context-protocol-icon", "Claude Harness": "claude-icon",
  "Test automation": "vitest",
};
export const INK = new Set(["prisma", "model-context-protocol-icon"]);
export const WIDE = new Set(["sqlite", "aws"]); // wordmarks need a wider slot to read

export const iconFor = (keyword) => {
  const key = Object.keys(ICONS).find((k) => keyword === k || keyword.startsWith(`${k} `));
  return key ? ICONS[key] : null;
};
