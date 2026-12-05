# Workspace Style Guide

## Source Control
- Follow Conventional Commits (`type(scope): message`).
- Keep branches focused and short-lived; squash merge to main.

## Java
- Target Java 21 toolchain.
- Use Google Java Format (or Gradle Spotless plugin) with 2-space indentation.
- Prefer constructor injection and immutable DTOs.

## TypeScript/React
- Favor functional components with hooks.
- Keep props typed explicitly; avoid `any`.
- Co-locate tests (`*.test.tsx`) beside components.

## Documentation
- Maintain README files per directory for AI traceability.
- Record architectural decisions via ADRs before implementing major changes.

## Testing
- Unit tests -> `gradlew test` / `pnpm test`.
- Add integration tests for database and API boundaries before release.

## Tooling
- Enable format-on-save across editors.
- Run linting and tests locally before pushing.
