# LMS API

NestJS REST API foundation for the Al-Xorazmiy Vorislari learning platform.

## Local setup

1. Install Node.js 22 or newer and PostgreSQL.
2. Copy `.env.example` to `.env` and set a local PostgreSQL connection string.
3. From this directory run:

```bash
npm install
npm run prisma:generate
npm run prisma:validate
npm run build
npm run start:dev
```

The health endpoint is available at `http://localhost:4000/api/health`.

## Database

The initial Prisma schema defines users, courses, modules, lessons, enrollments and lesson progress. Generate a migration after a PostgreSQL database is available:

```bash
npx prisma migrate dev --name init
```

Do not commit `.env`, production credentials, or real student data. Authorization and authentication must be enforced by the API; frontend visibility is not a security boundary.