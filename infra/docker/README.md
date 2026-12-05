# docker
Purpose:
- Container-based services that support local development and testing.
- Includes Postgres, optional cloud mocks, and other dependencies managed via Compose.

How to run/test:
- Navigate to each service directory and execute `docker compose up -d`.
- Ensure Docker Desktop or Colima is running before starting services.

Next steps:
- Add healthcheck scripts and monitoring dashboards for critical containers.
- Evaluate multi-service orchestration with shared networks/volumes.
