# Xandeum pNode Analytics Dashboard

Real-time analytics dashboard for monitoring Xandeum pNode network statistics.

![Dashboard Preview](./preview.png)

## Features

- **Network Overview** - Real-time statistics including total nodes, active nodes, storage committed, and average usage
- **Performance Charts** - Interactive area charts showing storage usage and uptime trends
- **Storage Distribution** - Pie chart visualization of node storage ranges
- **Activity Feed** - Live system events and notifications
- **Node Table** - Comprehensive list with sorting, filtering, pagination, and export (CSV/JSON)
- **Node Details** - Modal view with detailed node information
- **Responsive Design** - Fully responsive layout for desktop and mobile
- **Dark Theme** - Modern glass-morphism UI with Xandeum brand colors

## Tech Stack

- **Framework**: Next.js 15 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS v4
- **Charts**: Recharts
- **Data Fetching**: TanStack Query (React Query)
- **RPC**: xandeum-prpc

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn

### Installation

```bash
cd xandeum-dashboard
npm install
```

### Environment Setup

Create `.env.local` file:

```env
NEXT_PUBLIC_RPC_URL=https://xandeum.lgns.net/prpc
```

### Development

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

### Build

```bash
npm run build
npm start
```

## Project Structure

```
src/
├── app/                    # Next.js App Router
│   ├── api/rpc/           # API route for RPC proxy
│   ├── globals.css        # Global styles
│   ├── layout.tsx         # Root layout
│   └── page.tsx           # Dashboard page
├── components/
│   ├── dashboard/         # Dashboard components
│   │   ├── NetworkOverview.tsx
│   │   ├── PerformanceChart.tsx
│   │   ├── StatsCard.tsx
│   │   ├── StorageDistribution.tsx
│   │   └── SystemEvents.tsx
│   ├── layout/            # Layout components
│   │   ├── Header.tsx
│   │   ├── Layout.tsx
│   │   └── Sidebar.tsx
│   └── nodes/             # Node components
│       ├── NodeDetailModal.tsx
│       ├── NodeTable.tsx
│       └── StatusBadge.tsx
├── hooks/                 # Custom React hooks
│   ├── useNodes.ts
│   ├── useNetworkStatus.ts
│   └── useSearch.ts
├── services/              # API services
│   └── api.ts
├── types/                 # TypeScript types
│   └── index.ts
└── utils/                 # Utility functions
    ├── aggregation.ts
    ├── export.ts
    ├── filters.ts
    ├── formatters.ts
    └── nodeStatus.ts
```

## API

The dashboard fetches pNode data via the Xandeum pRPC endpoint:

- `getPnodes()` - Fetches all pNode information
- Data includes: pubkey, IP address, storage committed/used, uptime, version, status

## Scripts

```bash
npm run dev      # Start development server
npm run build    # Build for production
npm run start    # Start production server
npm run lint     # Run ESLint
npm run test     # Run tests
```

## License

MIT
