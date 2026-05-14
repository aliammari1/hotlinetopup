# Security Policy — Hotline-Topup

## Supported Versions

The following versions of Hotline-Topup are currently supported with security updates:

| Version | Supported          |
|---------|-------------------|
| 0.1.x   | :white_check_mark: |

## Reporting a Vulnerability

If you discover a security vulnerability in Hotline-Topup, please report it responsibly.

**Please do NOT open a public GitHub issue for security vulnerabilities.**

### How to Report

Email: **ammari.ali.0001@gmail.com**

Subject: `[SECURITY] Hotline-Topup — Brief Description`

Include the following details:
- Type of vulnerability (e.g., SQL injection, XSS, authentication bypass)
- Affected components or endpoints
- Step-by-step reproduction instructions
- Potential impact assessment
- Suggested fix or mitigation (if any)

### Response Timeline

| Phase | Timeline |
|-------|----------|
| Acknowledgment | Within 48 hours |
| Initial Assessment | Within 7 days |
| Fix & Release | Within 30 days (critical), 60 days (high), 90 days (medium/low) |
| Public Disclosure | Coordinated with reporter after fix is available |

## Security Considerations

Hotline-Topup handles sensitive telecommunications and financial data. Contributors should pay special attention to:

### Authentication & Authorization
- Lucia Auth is used for session management
- Always validate user permissions before data access
- Never expose sensitive user data in API responses

### Database Security
- Prisma ORM helps prevent SQL injection, but raw queries must be sanitized
- Database credentials must never be committed to version control
- Use `.env.local` for all secrets

### Input Validation
- All user inputs are validated with Zod schemas
- Never trust client-side validation alone
- Sanitize all data before rendering in UI

### Financial Data
- Recharge card numbers and claim data are sensitive
- Implement proper access controls
- Log access to sensitive operations

## Security Best Practices for Contributors

- Keep dependencies up to date (Dependabot is enabled)
- Run `pnpm audit` regularly
- Never commit `.env` files or secrets
- Use parameterized queries via Prisma
- Validate all API inputs with Zod
- Implement proper CORS policies

## Acknowledgments

We will publicly acknowledge reporters who responsibly disclose vulnerabilities (with their permission) in our release notes and security advisories.

Thank you for helping keep Hotline-Topup and its users safe.
