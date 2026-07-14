# Engineering Decisions

## 1. Deterministic Business Rules over LLMs
While AI models (LLMs) are excellent at unstructured text generation, financial analytics require absolute precision, speed, and determinism. Offloading basic trend analysis (e.g., "Food spending increased by 18%") to an LLM introduces unnecessary latency, API costs, and potential hallucinations. Thus, we built a custom deterministic `Smart Insights Engine`.

## 2. SQLite Database
For the foundation phase, SQLite was chosen for its zero-configuration setup and embedded nature. It perfectly supports development velocity. In a production environment with concurrent users, Prisma makes it trivial to swap the provider to PostgreSQL.

## 3. In-Memory Caching vs Redis
To meet the requirement for "lightweight caching" without over-engineering the infrastructure, a custom in-memory `CacheManager` was implemented. It effectively reduces database load for dashboard metrics.
*Trade-off*: In-memory caching does not scale horizontally across multiple Node.js processes. Moving to Redis is planned for a scalable production environment.

## 4. Layered Backend Architecture
We explicitly chose to separate `Controllers` and `Services`. While placing business logic inside controllers is faster initially, it leads to duplicated code and makes unit testing difficult. By isolating logic into `Services`, we can easily trigger transaction side-effects (like updating budgets) from multiple entry points (e.g., a REST API, a Cron Job, or a GraphQL resolver).

## 5. Zod for Validation
Zod was selected over Yup or Joi due to its superior TypeScript inference. Validating a payload at the controller boundary instantly provides a strongly-typed object for the Service layer, eliminating a massive class of runtime errors.
