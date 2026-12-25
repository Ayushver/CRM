# Sales CRM

A multi-user sales CRM monorepo.

## Planned architecture

- `frontend/`: React + Vite + TypeScript dashboard (deploy to Vercel).
- `backend/`: Java 21 + Spring Boot REST API (deploy to a Java-capable host, not as a long-running server on Vercel).
- `database/`: PostgreSQL schema and migrations.
- `android-app/`: Android companion app specification and later Kotlin implementation.
- `docs/`: architecture, security, deployment and operations notes.

## Initial scope

- Roles: Super Admin, Manager, Employee.
- Customers and leads, lead temperature/status, follow-ups.
- Call queue and call history.
- Dashboard and activity/audit trail.
- WhatsApp integration preparation.
- Android companion app integration.

## Local development

Docker Compose will provide PostgreSQL. Backend and frontend setup instructions will be added as their modules are implemented.

## Important security note

This repository is currently public. Before adding real customer data, credentials, API keys, call recordings, or production configuration, change it to **Private** in GitHub Settings. Never commit secrets or personal customer data.

The starter implementation is a development scaffold, not production-ready. Authentication, authorization, call recording, telephony integration, WhatsApp integration, backups and deployment hardening must be completed and tested before real use.
