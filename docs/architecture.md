# Architecture

## Components

- Frontend: React, Vite, TypeScript. Hosted on Vercel.
- Backend: Java 21, Spring Boot REST API. Hosted on a Java-capable service/container host.
- Database: PostgreSQL.
- Optional queue/cache: Redis when call queue volume requires it.
- Recordings: private object storage; never store recordings in Git.
- Android companion: Kotlin app to connect the CRM to the dedicated Android phone.

## Telephony constraints

A personal SIM can generally handle one active cellular call at a time on one handset. Android call recording is restricted by Android version, device manufacturer and regional rules; an app cannot guarantee recording on every device. If reliable recordings are mandatory, evaluate a compliant cloud-telephony provider with server-side recording and consent/notice controls.

## Security

Use Spring Security with role-based access control, hashed passwords or a managed identity provider, HTTPS, audit logs, least-privilege access to recordings, retention policies, encrypted backups, and environment variables for secrets.

## Deployment

Deploy the frontend to Vercel. Deploy Spring Boot as a container or Java service on a platform that supports long-running Java processes. Configure the frontend API base URL to point to the backend. Provision PostgreSQL separately or through a managed database provider.
