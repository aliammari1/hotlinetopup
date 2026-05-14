# Contributing to Hotline-Topup

Thank you for your interest in contributing to Hotline-Topup! This document provides guidelines and instructions for contributing to this Next.js 15 + Prisma + Tailwind CSS project.

## Table of Contents

- [Code of Conduct](#code-of-conduct)
- [Getting Started](#getting-started)
- [Development Environment](#development-environment)
- [Project Structure](#project-structure)
- [Making Changes](#making-changes)
- [Submitting Changes](#submitting-changes)

## Code of Conduct

This project adheres to the [Code of Conduct](CODE_OF_CONDUCT.md). By participating, you are expected to uphold this code.

## Getting Started

1. Fork the repository on GitHub
2. Clone your fork locally
3. Create a new branch for your feature or bug fix

## Development Environment

### Prerequisites

- Node.js 18+ (LTS recommended)
- pnpm, npm, or yarn
- PostgreSQL database (for Prisma)

### Setup

```bash
# Clone your fork
git clone https://github.com/YOUR-USERNAME/hotlinetopup.git
cd hotlinetopup

# Install dependencies
pnpm install

# Set up environment variables
cp .env.example .env.local
# Edit .env.local with your database credentials and other secrets

# Run database migrations
pnpm db:migrate

# Generate Prisma client
pnpm db:generate

# Start the development server
pnpm dev
```

### Available Scripts

| Script | Description |
|--------|-------------|
| `pnpm dev` | Start Next.js development server |
| `pnpm build` | Build for production |
| `pnpm lint` | Run ESLint |
| `pnpm lint:fix` | Run ESLint with auto-fix |
| `pnpm prettier` | Format code with Prettier |
| `pnpm db:generate` | Generate Prisma client |
| `pnpm db:migrate` | Run Prisma migrations |
| `pnpm db:studio` | Open Prisma Studio |
| `pnpm db:seed` | Seed the database |

## Project Structure

```
src/
├── app/               # Next.js App Router pages
├── components/        # React components
│   └── ui/            # shadcn/ui & Radix UI components
├── lib/               # Utility functions, auth, Prisma client
├── hooks/             # Custom React hooks
├── types/             # TypeScript type definitions
└── constants/         # Application constants
```

## Making Changes

### Code Style

- **TypeScript**: Strict mode enabled. All code must be fully typed
- **ESLint**: Airbnb config with TypeScript extensions
- **Prettier**: Format all files before committing (`pnpm prettier`)
- **Tailwind CSS**: Use utility classes; avoid custom CSS when possible
- **Components**: Follow the Radix UI + shadcn/ui patterns for UI components

### Commit Messages

We follow [Conventional Commits](https://www.conventionalcommits.org/):

- `feat:` — New feature
- `fix:` — Bug fix
- `docs:` — Documentation changes
- `style:` — Code style changes (formatting, semicolons, etc.)
- `refactor:` — Code refactoring
- `perf:` — Performance improvements
- `test:` — Adding or updating tests
- `chore:` — Build process or auxiliary tool changes

Example:
```
feat(auth): add password reset flow

Implements OTP-based password reset with email delivery.
Closes #42
```

### Database Changes

When modifying Prisma schema:
1. Update `prisma/schema.prisma`
2. Run `pnpm db:migrate` to create a migration
3. Run `pnpm db:generate` to update the Prisma client
4. Include the migration file in your PR

## Submitting Changes

### Pull Request Process

1. Ensure your code passes linting: `pnpm lint`
2. Format your code: `pnpm prettier`
3. Update documentation if needed
4. Push your branch to your fork
5. Open a Pull Request against the `main` branch

### PR Checklist

- [ ] Code follows the project's style guidelines
- [ ] Self-review completed
- [ ] Code comments added for complex logic
- [ ] Documentation updated
- [ ] No console.logs or debugging code left behind
- [ ] All existing functionality remains intact

### Review Process

Maintainers will review your PR within 48-72 hours. Please be responsive to feedback and make requested changes promptly.

## Questions?

If you have questions or need help, open a [Discussion](https://github.com/aliammari1/hotlinetopup/discussions) or reach out via email at ammari.ali.0001@gmail.com.

Thank you for contributing!
