<div align="center">

<img src="https://capsule-render.vercel.app/api?type=waving&color=gradient&customColorList=12,14,20&height=180&section=header&text=HotlineTopUp&fontSize=55&fontColor=fff&animation=fadeIn&fontAlignY=38" width="100%">

# HotlineTopUp — Smart Recharge & Claims Platform

[![GitHub Stars](https://img.shields.io/github/stars/aliammari1/hotlinetopup?style=flat-square)](https://github.com/aliammari1/hotlinetopup/stargazers)
[![GitHub Issues](https://img.shields.io/github/issues/aliammari1/hotlinetopup?style=flat-square)](https://github.com/aliammari1/hotlinetopup/issues)
[![GitHub License](https://img.shields.io/badge/License-Source--Available-orange?style=flat-square)](LICENSE.md)
[![Live Demo](https://img.shields.io/badge/Live%20Demo-hotlinetopup.vercel.app-blue?style=flat-square)](https://hotlinetopup.vercel.app)

[![Next.js](https://img.shields.io/badge/Next.js-14.2-black?style=flat-square&logo=next.js)](https://nextjs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0+-blue?style=flat-square&logo=typescript)](https://typescriptlang.org)
[![Prisma](https://img.shields.io/badge/Prisma-5.19-2D3748?style=flat-square&logo=prisma)](https://prisma.io)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-3.4-38B2AC?style=flat-square&logo=tailwind-css)](https://tailwindcss.com)
[![React](https://img.shields.io/badge/React-18.3-61DAFB?style=flat-square&logo=react)](https://react.dev)
[![Vercel](https://img.shields.io/badge/Deployed%20on-Vercel-000000?style=flat-square&logo=vercel)](https://vercel.com)

### *Modern, intelligent platform for managing recharge cards and handling customer claims*

[🚀 Live Demo](https://hotlinetopup.vercel.app) • [📖 Documentation](#documentation) • [🐛 Report Bug](https://github.com/aliammari1/hotlinetopup/issues) • [💡 Request Feature](https://github.com/aliammari1/hotlinetopup/issues)

</div>

---

## What is HotlineTopUp?

HotlineTopUp is a modern, intelligent platform focused on managing recharge cards and handling customer claims in the telecommunications industry. Built with cutting-edge web technologies, it enables efficient card lifecycle management, dispute resolution, and analytics for prepaid services.

Managing prepaid recharge operations at scale is complex. Operators need to track millions of cards, handle customer disputes, monitor fraud patterns, and ensure regulatory compliance — all while providing a seamless experience for both staff and customers. HotlineTopUp solves this by providing a unified dashboard that combines inventory management, claims processing, real-time analytics, and customer self-service in one powerful application.

Whether you're a telecom operator managing prepaid card distribution, a customer service team handling recharge disputes, or an analyst tracking sales patterns, HotlineTopUp gives you the tools to work smarter and faster.

---

## ✨ Key Features

### 🌐 Modern Web Application
- **Next.js 14+ Framework** — Latest React-based framework for optimal performance with App Router
- **TypeScript Integration** — Full type-safe development with enhanced code quality
- **Responsive Design** — Mobile-first approach with seamless cross-device experience
- **Server-Side Rendering** — Optimized SEO and lightning-fast page loads
- **Progressive Web App** — App-like experience with offline capabilities

### 📱 Telecommunications Management
- **Service Dashboard** — Comprehensive overview of telecom services and metrics
- **Real-time Monitoring** — Live network status and service availability tracking
- **Customer Portal** — Self-service options for subscribers and businesses
- **Billing Integration** — Automated billing and payment processing systems
- **Multi-operator Support** — Compatible with major mobile operators

### 🔧 Technical Excellence
- **Type Safety** — Full TypeScript implementation for robust development
- **Modern UI/UX** — Contemporary design following latest design principles
- **Performance Optimized** — Lighthouse score 95+ for optimal user experience
- **Accessibility** — WCAG 2.1 AA compliant for inclusive access
- **Security First** — Enterprise-grade security with Lucia Auth and data protection

### 🚀 Advanced Capabilities
- **API Integration** — RESTful APIs for third-party service integration
- **Real-time Updates** — WebSocket connections for live data synchronization
- **Multi-language Support** — Arabic, French, and English localization
- **Data Analytics** — Recharts-powered visualizations for business intelligence
- **Export Functionality** — Excel and CSV export for reporting

---

## 🛠 Tech Stack

| Category | Technology |
|----------|-----------|
| **Framework** | [Next.js 14.2](https://nextjs.org) with App Router |
| **Language** | [TypeScript 5.0+](https://typescriptlang.org) |
| **Styling** | [Tailwind CSS 3.4](https://tailwindcss.com) |
| **UI Components** | [Radix UI](https://radix-ui.com) + [shadcn/ui](https://ui.shadcn.com) |
| **Database** | [PostgreSQL](https://postgresql.org) via [Prisma 5.19](https://prisma.io) |
| **ORM** | Prisma Client with migration system |
| **Authentication** | [Lucia Auth](https://lucia-auth.com) with Argon2 |
| **Forms** | [React Hook Form](https://react-hook-form.com) + [Zod](https://zod.dev) |
| **Charts** | [Recharts](https://recharts.org) |
| **Animations** | [Framer Motion](https://framer.com/motion) |
| **Tables** | [TanStack Table](https://tanstack.com/table) |
| **Icons** | [Lucide React](https://lucide.dev) |
| **Notifications** | [Sonner](https://sonner.emilkowal.ski) |
| **Deployment** | [Vercel](https://vercel.com) |

---

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ (LTS recommended)
- PostgreSQL database
- pnpm, npm, or yarn

### Installation

```bash
# Clone the repository
git clone https://github.com/aliammari1/hotlinetopup.git
cd hotlinetopup

# Install dependencies
bun install

# Set up environment variables
cp .env.example .env.local
# Edit .env.local with your database credentials and secrets

# Run database migrations
pnpm db:migrate

# Generate Prisma client
pnpm db:generate

# Start the development server
pnpm dev
```

The application will be available at `http://localhost:3000`.

### Production Build

```bash
# Build for production
pnpm build

# Start production server
pnpm start
```

---

## 🏗 Architecture

HotlineTopUp follows a modern layered architecture built on Next.js 14 with the App Router:

```
src/
├── app/                    # Next.js App Router
│   ├── (auth)/            # Authentication routes (grouped)
│   ├── (dashboard)/       # Dashboard routes (grouped)
│   ├── api/               # API routes
│   └── layout.tsx         # Root layout
├── components/
│   ├── ui/                # Reusable UI components (shadcn/ui + Radix)
│   ├── forms/             # Form components
│   └── layout/            # Layout components
├── lib/
│   ├── prisma.ts          # Prisma client singleton
│   ├── auth.ts            # Lucia Auth configuration
│   ├── utils.ts           # Utility functions
│   └── zod.ts             # Zod schemas
├── hooks/                  # Custom React hooks
├── types/                  # Global TypeScript types
└── constants/              # Application constants
```

### Key Architectural Decisions

- **App Router**: Leverages Next.js 14 App Router for server components and streaming
- **Server Components**: Heavy use of React Server Components for data fetching
- **Prisma ORM**: Type-safe database access with automatic migration management
- **Lucia Auth**: Lightweight, secure authentication with session management
- **Zod Validation**: Runtime type validation for all API inputs and forms
- **Radix UI Primitives**: Accessible, unstyled component primitives for custom UI

---

## 📸 Screenshots

![Dashboard](docs/screenshots/dashboard.png)
*Main dashboard with real-time metrics and analytics*

![Features Collage](docs/screenshots/features.png)
*Feature overview and capabilities showcase*

---

## 📖 Documentation

- [Contributing Guide](CONTRIBUTING.md) — How to contribute to the project
- [Code of Conduct](CODE_OF_CONDUCT.md) — Community standards
- [Security Policy](SECURITY.md) — Reporting vulnerabilities
- [License](LICENSE.md) — Source-Available License terms

---

## 🤝 Contributing

We welcome contributions! Please read our [Contributing Guide](CONTRIBUTING.md) for details on:

- Setting up your development environment
- Code style and conventions
- Submitting pull requests
- Database migration guidelines

---

## 📄 License

This project is licensed under the [Source-Available License 1.0](LICENSE.md).

- **Free for**: Personal use, education, research, non-profits, and security research
- **Commercial use**: Requires a Commercial License. Contact [ammari.ali.0001@gmail.com](mailto:ammari.ali.0001@gmail.com)

This is a source-available license. It is NOT an Open Source Initiative (OSI) approved open-source license.

---

## 👤 Author

**Ali Ammari**

- GitHub: [@aliammari1](https://github.com/aliammari1)
- Email: [ammari.ali.0001@gmail.com](mailto:ammari.ali.0001@gmail.com)
- Portfolio: [aliammari.dev](https://aliammari.dev)

---

<div align="center">

Built with ❤️ in Tunisia

</div>
