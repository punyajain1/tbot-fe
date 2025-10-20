# Trading Bot Frontend

A sleek, monochromatic trading dashboard built with Next.js 14, featuring real-time price tracking, AI-powered analysis, portfolio management, and news integration.

## Features

🎨 **Monochromatic Design** - Clean, minimal aesthetic focused on content
📈 **Real-time Price Tracking** - WebSocket integration for live market data
🤖 **AI-Powered Analysis** - Get trading recommendations from advanced AI agents
💼 **Portfolio Management** - Track holdings with profit/loss calculations
👁️ **Watchlist** - Monitor favorite symbols and track their performance
📰 **News Integration** - Latest market news with sentiment analysis
⚡ **Smooth Animations** - Framer Motion powered interactions
🎯 **Personal Dashboard** - Built for individual traders, not for showcase

## Tech Stack

- **Framework**: Next.js 14 with App Router
- **Language**: TypeScript
- **Styling**: Tailwind CSS with custom monochromatic theme
- **UI Components**: shadcn/ui components
- **Animations**: Framer Motion
- **Real-time**: Socket.io client
- **Charts**: Recharts for data visualization
- **Icons**: Lucide React

## Getting Started

### Prerequisites

- Node.js 18+ installed
- Trading bot backend running on `http://localhost:3001`

### Installation

1. **Install dependencies**:
```bash
npm install
```

2. **Start development server**:
```bash
npm run dev
```

3. **Open your browser**:
Navigate to `http://localhost:3001` (or the port shown in terminal)

### Build for Production

```bash
npm run build
npm start
```

## Project Structure

```
src/
├── app/                    # Next.js App Router
│   ├── globals.css        # Global styles & theme
│   ├── layout.tsx         # Root layout
│   └── page.tsx           # Home page
├── components/
│   ├── layout/            # Layout components
│   │   └── DashboardLayout.tsx
│   ├── trading/           # Trading-specific components
│   │   ├── PriceGrid.tsx
│   │   ├── PortfolioOverview.tsx
│   │   ├── WatchlistPanel.tsx
│   │   ├── NewsPanel.tsx
│   │   └── AgentPanel.tsx
│   └── ui/                # shadcn/ui components
├── hooks/
│   └── useWebSocket.ts    # WebSocket connection hook
├── lib/
│   ├── api/
│   │   └── client.ts      # API client for backend
│   └── utils.ts           # Utility functions
└── types/
    └── index.ts           # TypeScript type definitions
```

## Key Components

### DashboardLayout
Main layout component with header, navigation tabs, and real-time connection status.

### PriceGrid
Displays real-time price cards with percentage changes, volume, and market cap data.

### PortfolioOverview
Manage your holdings with P&L calculations, add/remove positions, and track performance.

### WatchlistPanel
Keep track of symbols you're interested in without holding them in your portfolio.

### NewsPanel
Browse crypto and metals news with sentiment analysis and symbol filtering.

### AgentPanel
Interact with AI trading agent for analysis and recommendations.

## Backend Integration

This frontend connects to the trading bot backend running on `http://localhost:3001`. Make sure the backend is running before starting the frontend.

### API Endpoints Used

- `GET /health` - Health check
- `GET /api/prices/*` - Price data
- `GET /api/news/*` - News articles
- `GET /api/portfolio` - Portfolio data
- `POST /api/portfolio/add` - Add holdings
- `GET /api/watchlist` - Watchlist data
- `POST /api/agent/analyze` - AI analysis
- `POST /api/agent/chat` - Chat with agent

### WebSocket Events

- `subscribe` - Subscribe to price updates
- `priceUpdate` - Receive real-time price data
- `getPrice` - Request single price update

## Theme & Styling

The application uses a strictly monochromatic color scheme:

- **Light Theme**: Various shades of gray from white to black
- **Dark Theme**: Black background with white/gray text (default)
- **Accent Colors**: Only for price changes (green/red) and status indicators

### Color Usage

- Green: Positive price changes, profits, buy signals
- Red: Negative price changes, losses, sell signals
- Gray scale: All UI elements, text, backgrounds
- Yellow/Orange: Warnings, hold signals

## Development Scripts

```bash
# Development server with Turbopack
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Lint code
npm run lint
```

## WebSocket Connection

The app automatically connects to `ws://localhost:3001` for real-time data. Connection status is shown in the header.

### Connection Features

- Auto-reconnection on disconnect
- Real-time price updates every 5 seconds
- Manual price refresh for watchlist items
- Connection status indicator

## Customization

### Adding New Symbols

1. Use the watchlist "Add Symbol" button
2. Enter symbol in format: `BTC-USD`, `AAPL`, `GC=F`
3. Symbol will automatically appear in price grid

### Portfolio Management

1. Navigate to Portfolio tab
2. Click "Add Holding" 
3. Enter symbol, quantity, and average price
4. P&L calculations are automatic

### AI Analysis

1. Go to AI Agent tab
2. Enter symbol in analysis form
3. Get detailed recommendations with confidence scores
4. Chat with AI for general trading advice

## Browser Support

- Chrome/Edge 90+
- Firefox 90+
- Safari 14+

## Performance

- Initial load: ~196KB
- Real-time updates with minimal bandwidth
- Smooth 60fps animations
- Optimized for desktop and mobile

## Troubleshooting

### Common Issues

1. **WebSocket not connecting**:
   - Ensure backend is running on port 3001
   - Check browser console for errors

2. **No price data**:
   - Verify backend health at `http://localhost:3001/health`
   - Check symbol format (e.g., `BTC-USD` not `BTC`)

3. **Build errors**:
   - Run `npm install` to ensure all dependencies
   - Check TypeScript errors with `npm run build`

### Logs

Check browser console for detailed error messages and WebSocket connection status.

## License

This is a personal trading dashboard. Not for commercial distribution.

---

Built with ❤️ for personal trading efficiency
