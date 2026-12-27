# Project Rules: nestory

## Tech Stack & Architecture

- Stack: NestJS, TypeScript, Prisma ORM, PostgreSQL, Cloudinary.
- When writing new code, continue the syntax, naming conventions, and coding patterns of the existing codebase rather than introducing a different style.
- Keep layered responsibilities clear: controllers/routes, DTOs, services, and repositories.
- Put database queries directly inside repositories without redundant `try/catch` blocks unless local error translation is explicitly required.
- Use explicit string length limits (`@db.VarChar(n)` or equivalent column bounds) instead of unbounded text columns where appropriate.
- Validate inputs strictly (such as rejecting unknown fields with `.strict()` where Zod schemas are used).

## TypeScript & Linting

- Never use `any` or unnecessary `as` type assertions.
- Use `@typescript-eslint/consistent-type-imports` (`import type` for type-only imports).
- Keep `import/order` sorted ascending with no blank lines between import groups, matching project ESLint / `oxlint` rules.
- Prefer `for...of` loops over `.forEach()`.
- Prefer `switch` statements over long `else if` chains, and use early returns (`if ... continue` / guard clauses) over nested `if/else` blocks.

## Image API & Cloud Storage Guidelines

- Follow existing single-image linking patterns and signed upload / orphan asset cleanup conventions in the codebase.
- Check ownership and authorization before mutating or deleting user-owned resources.
- Never hardcode secrets, API keys, or environment-specific credentials.

## Working Style & Safety

- Inspect existing files and conventions before proposing or writing code.
- Do not edit `.env`, secrets, or existing database migration files without explicit confirmation.
- State assumptions, trade-offs, and potential edge cases concisely before broad changes.
