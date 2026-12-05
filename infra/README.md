# infra
Purpose:
- Infrastructure-as-code assets, container definitions, and local environment orchestration.
- Keeps environment provisioning reproducible across teammates and machines.

How to run/test:
- Use `docker compose` files under `docker/` for local services.
- Future Terraform or Kubernetes manifests belong in dedicated subfolders.

Next steps:
- Finalize Docker workflows for databases and supporting services.
- Document infrastructure decisions in `docs/ADR`.
