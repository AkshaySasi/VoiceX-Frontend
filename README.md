# VoiceX Frontend

Modern React application for AI-powered voice receptionist with real-time conversation display, tool activity monitoring, and call summaries.

## Features

- **Real-time Voice** Communication via LiveKit
- **Live Transcripts**: Display of user and assistant messages
- **Tool Activity**: Visual feedback for backend operations
- **Call Summaries**: Post-call summary modal
- **Responsive Design**: Mobile and desktop optimized
- **Professional UI**: Custom branding with modern design

## Tech Stack

- **Framework**: React 18 with TypeScript
- **Build Tool**: Vite
- **Styling**: Tailwind CSS
- **UI Components**: shadcn/ui
- **Voice**: LiveKit Client SDK
- **State Management**: React Hooks
- **Icons**: Lucide React

## Quick Start

### Prerequisites

- Node.js 16+
- npm or yarn

### Installation

```bash
# Clone repository
git clone https://github.com/YOUR_USERNAME/voicex-frontend.git
cd voicex-frontend

# Install dependencies
npm install

# Configure environment
cp .env.example .env
# Edit .env with your backend URL
```

### Environment Variables

Create `.env`:

```env
VITE_API_BASE_URL=http://localhost:8000
VITE_LIVEKIT_URL=wss://your-project.livekit.cloud
```

### Run Development Server

```bash
npm run dev
```

Application will be available at `http://localhost:8080`

## Build for Production

```bash
npm run build
```

Output will be in `dist/` directory.

## Project Structure

```
frontend/
├── src/
│   ├── components/      # React components
│   │   ├── CallControls.tsx
│   │   ├── TranscriptPanel.tsx
│   │   ├── ToolActivity.tsx
│   │   └── SummaryModal.tsx
│   ├── contexts/        # React contexts
│   │   └── CallContext.tsx
│   ├── hooks/           # Custom hooks
│   │   └── useCall.ts
│   ├── lib/             # Utilities
│   │   ├── livekit.ts
│   │   └── api.ts
│   └── pages/           # Page components
│       └── VoiceReceptionist.tsx
├── public/              # Static assets
└── package.json         # Dependencies
```

## Key Components

### CallControls
Main control interface for starting/ending calls, mute/unmute, and settings.

### TranscriptPanel
Real-time display of conversation with user and assistant messages.

### ToolActivity
Visual indicators for backend tool executions (booking, cancellation, etc.).

### SummaryModal
Post-call summary display with appointment details and conversation highlights.

## Development

### Code Style

```bash
# Format code
npm run format

# Lint
npm run lint
```

### Type Checking

```bash
npm run type-check
```

## Deployment

### Deploy to Vercel

```bash
# Install Vercel CLI
npm install -g vercel

# Deploy
vercel
```

### Deploy to Netlify

```bash
# Install Netlify CLI
npm install -g netlify-cli

# Deploy
netlify deploy --prod
```

## Environment Configuration

### Production

For production deployment, update `.env.production`:

```env
VITE_API_BASE_URL=https://your-backend.railway.app
VITE_LIVEKIT_URL=wss://your-project.livekit.cloud
```

## Features in Detail

### Voice Call Flow

1. User clicks "Start Call"
2. Frontend requests LiveKit token from backend
3. Connects to LiveKit room
4. Voice agent joins automatically
5. Real-time voice conversation with transcript
6. Tools execute as needed (visible in UI)
7. Call ends with summary display

### Real-time Updates

- Transcript messages appear instantly
- Tool calls show status (running/completed/error)
- Audio level visualization
- Connection status indicators

### Responsive Design

- Mobile-first approach
- Touch-friendly controls
- Adaptive layouts for tablet and desktop

## Browser Support

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

Requires WebRTC support for voice functionality.

## Known Limitations

- Requires backend with OpenAI API credits for voice
- Avatar video not implemented
- Cost tracking not available

## Troubleshooting

### Cannot connect to backend
- Verify `VITE_API_BASE_URL` is correct
- Check backend is running
- Verify CORS configuration in backend

### Voice not working
- Ensure microphone permissions granted
- Check LiveKit URL is correct
- Verify backend agent is running

### Build fails
- Clear `node_modules` and reinstall
- Check Node.js version (16+)
- Verify all environment variables set

## License

MIT

## Support

For issues and questions, please open a GitHub issue.
