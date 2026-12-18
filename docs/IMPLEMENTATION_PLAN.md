# Al-Xorazmiy Vorislari — Full LMS Implementation Plan

## Product scope

This repository is being developed from a frontend MVP into a production-oriented learning management system (LMS).

### Roles and access
- Student: discover/enroll in courses, attend lessons, submit assignments, take quizzes, view progress and grades, receive notifications.
- Teacher: manage assigned courses, modules, lessons, quizzes and assignments; review submissions and record grades.
- Administrator: manage users, roles, courses, groups, schedules, reports, platform settings and audit records.

All authorization must be enforced by the server. Hiding buttons in the frontend is not authorization.

### Learning features
- Course → module → lesson hierarchy; text, resources and hosted video.
- Enrollment and group membership; lesson completion and progress tracking.
- Quizzes with server-side answer validation, attempts and scoring.
- Assignments with submissions, teacher review, feedback and grades.
- Live-class scheduling and meeting links through an existing provider.
- Notifications, announcements, search, dashboards, reports and exports.

### Platform operations
- Authentication, password reset and email verification.
- PostgreSQL persistence and schema migrations.
- Private file storage, audit logs, rate limiting, validation and secure headers.
- Backups, monitoring, automated tests and separate dev/staging/production configuration.

## Proposed technical architecture

- Frontend: React + Vite; migrate JavaScript components to TypeScript incrementally.
- Backend: Node.js + NestJS REST API.
- Database: PostgreSQL; ORM and migrations: Prisma.
- Authentication: secure server-managed sessions or a vetted identity provider; hash passwords securely.
- File storage: S3-compatible object storage; store metadata and access rules in PostgreSQL.
- Hosting: Vercel or Railway for frontend; Railway for API and database.
- Source control and review: GitHub pull requests.

Exact auth, video, email, payment providers, currency and hosting domains remain deployment decisions and must be confirmed before production configuration.

## Delivery phases and acceptance criteria

### Phase 0 — Baseline and project safety
- Preserve the existing MVP on main and implement on feature/full-lms-foundation.
- Pin dependencies; establish reproducible builds, linting, formatting and test commands.
- Record current behavior and identify demo-only data.
- Acceptance: clean install, production build and baseline tests pass.

### Phase 1 — Application foundation
- Introduce TypeScript incrementally, frontend feature structure and typed API client.
- Add environment configuration and typed error handling.
- Acceptance: public course browsing remains usable; no secrets are committed.

### Phase 2 — Backend and database
- Create NestJS API and Prisma schema.
- Model users, roles, courses, modules, lessons, enrollments, progress, quizzes, attempts, assignments, submissions, grades, groups, sessions, notifications and audit events.
- Add migrations, development-only seed data, health endpoint and API documentation.
- Acceptance: migrations run from an empty database; API integration tests pass.

### Phase 3 — Identity and permissions
- Registration, login, logout, email verification and password reset.
- Server-side RBAC, ownership checks, secure cookies/sessions, CSRF protection where applicable and rate limits.
- Acceptance: tests prove students cannot access teacher/admin operations and teachers cannot modify unrelated courses.

### Phase 4 — Core learning workflows
- Course/module/lesson management, enrollment, lesson completion and persisted progress.
- Quizzes, attempts, scoring, assignment submissions, teacher feedback and grades.
- Acceptance: a student completes a learning path and sees persisted results after signing out and back in.

### Phase 5 — Live learning and communications
- Class calendar, provider meeting links, notifications, announcements and email delivery.
- Acceptance: events and notifications are persisted, permission-checked and tested.

### Phase 6 — Payments (provider-dependent)
- Integrate only after merchant account, country availability, currency and legal requirements are confirmed.
- Verify payment events server-side; never trust browser success callbacks.
- Store transaction references and idempotency keys; never store raw card details.
- Acceptance: sandbox lifecycle, webhook verification, refund/cancellation and reconciliation tests pass.

### Phase 7 — Analytics and administration
- Database-backed dashboards and reports for courses, cohorts, completion, assessment and activity.
- CSV exports with permission checks and pagination.
- Acceptance: dashboard figures reconcile to source records.

### Phase 8 — Security, quality and production release
- Threat-model review, dependency audit, accessibility and responsive checks.
- Unit, integration and Playwright end-to-end tests.
- Backups and restore rehearsal, monitoring, alerting, runbook, staging and production smoke tests.
- Acceptance: all release gates pass; demo data is removed; rollback and restore are verified.

## Important current-state warning

The current main branch is a frontend-only demo. It uses browser localStorage, sample student records, hard-coded dashboard statistics and a demo administrator label. These are not real accounts, secure permissions, server persistence, hosted video or production reporting. Do not store real student personal data in this MVP.

## Decisions required before production integrations

1. Payment provider and supported currency/country.
2. Live-class provider.
3. Email/SMS notification provider.
4. Domain and hosting ownership.
5. Data retention, privacy notice, consent and backup policy.

No production payment or live-class provider should be selected or activated by assumption.