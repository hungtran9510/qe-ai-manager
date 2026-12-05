# libs
Purpose:
- Shared libraries and modules reused across applications.
- Host domain models, DTOs, and utility packages that should remain framework-agnostic.

How to run/test:
- Each library should ship with its own build instructions (Gradle, Maven, or npm).
- Include unit tests and publishable artifacts when ready.

Next steps:
- Create a shared domain module once copytrade services are outlined.
- Add versioning or publishing pipeline for internal distribution.
