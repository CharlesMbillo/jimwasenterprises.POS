# Jimwas Enterprises POS System

A modern, full-featured Point of Sale (POS) system built with React, TypeScript, and Vite. Manage sales, inventory, customers, and loyalty programs with real-time synchronization and offline support.

[![Open in Bolt](https://bolt.new/static/open-in-bolt.svg)](https://bolt.new/~/sb1-tfxwxc15)

## Features

### Core POS Functionality
- **Sales Terminal**: Fast checkout with product scanning, cart management, and multiple payment methods
- **Payment Integration**: Cash, card, and M-Pesa mobile money support
- **Product Management**: Add, edit, and manage inventory with real-time stock tracking
- **Customer Management**: Create customer profiles and track purchase history
- **Loyalty Program**: Earn and redeem loyalty points for purchases

### Advanced Features
- **Real-time Sync**: Automatic data synchronization with cloud database
- **Offline Support**: Continue operations offline with automatic sync when online
- **Transaction History**: Complete audit trail of all sales
- **User Authentication**: Secure login with role-based access
- **Responsive Design**: Works on desktop, tablet, and mobile devices
- **Action Button Indicators**: Loading states and progress feedback for all operations

## Quick Start

### Prerequisites
- Node.js 18+ and npm
- Git
- Supabase account (for backend)

### Local Development

1. **Clone the repository**
   ```bash
   git clone https://github.com/CharlesMbillo/jimwasenterprises-POS.git
   cd jimwasenterprises-POS
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env.local
   ```
   Update with your Supabase credentials:
   - `VITE_SUPABASE_URL`: Your Supabase project URL
   - `VITE_SUPABASE_ANON_KEY`: Your Supabase anonymous key

4. **Start development server**
   ```bash
   npm run dev
   ```
   The app will be available at `http://localhost:5173`

5. **Default Login Credentials**
   - Username: `admin`
   - Password: `admin123`

## Production Deployment

### Deploy to Vercel

For detailed deployment instructions, see [PRODUCTION_DEPLOYMENT.md](./PRODUCTION_DEPLOYMENT.md).

**Quick steps:**
1. Push code to GitHub
2. Go to [vercel.com](https://vercel.com) and import the repository
3. Add environment variables for `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`
4. Deploy!

**Pre-deployment checklist:**
```bash
# Run this before deploying
./deploy.sh              # macOS/Linux
deploy.bat              # Windows
```

See [DEPLOYMENT_CHECKLIST_COMPLETE.md](./DEPLOYMENT_CHECKLIST_COMPLETE.md) for comprehensive checklist.

## Available Scripts

```bash
# Development
npm run dev              # Start development server

# Production
npm run build            # Build for production
npm run preview          # Preview production build locally

# Quality
npm run lint             # Run ESLint
npm run typecheck        # Check TypeScript types

# Deployment
./deploy.sh              # Prepare for Vercel deployment (macOS/Linux)
deploy.bat              # Prepare for Vercel deployment (Windows)
```

## Project Structure

```
src/
├── components/          # Reusable React components
├── routes/             # Page components
├── lib/                # Utilities and helpers
├── context/            # React context providers
├── hooks/              # Custom React hooks
├── data/               # Data types and constants
└── App.tsx             # Main app component

public/                # Static assets
dist/                  # Production build (generated)
```

## Technology Stack

- **Frontend**: React 18, TypeScript
- **Build Tool**: Vite
- **Styling**: Tailwind CSS
- **Database**: Supabase (PostgreSQL)
- **Icons**: Lucide React
- **Storage**: IndexedDB for offline support

## Key Components

### ActionButton
Reusable button component with loading states and progress indicators:
```tsx
<ActionButton
  onClick={handleSubmit}
  loading={isLoading}
  loadingText="Processing..."
  variant="primary"
>
  Submit
</ActionButton>
```

### Payment Forms
- **PaymentForm**: Cash and card payment handling
- **MpesaPaymentForm**: M-Pesa STK push integration

### POS Terminal
- Real-time cart management
- Product search and filtering
- Customer selection and loyalty integration
- Multiple payment method support

## Error Handling

All async operations include comprehensive error handling with user feedback:
- Network errors display contextual messages
- Failed operations can be retried
- Loading states prevent double-submissions
- Console logs for debugging (with `[v0]` prefix)

## Database Schema

The app uses Supabase with the following main tables:
- `users` - User accounts and authentication
- `products` - Product inventory
- `customers` - Customer profiles
- `transactions` - Sales records
- `loyalty_transactions` - Loyalty points history

All tables have Row-Level Security (RLS) for secure multi-user access.

## Performance Optimization

- Code splitting for faster initial load
- Asset caching with long expiry for production
- Lazy loading for routes and components
- Optimized database queries with indexes
- Service worker for offline functionality

## Monitoring & Analytics

Production deployments include:
- Core Web Vitals tracking
- Error logging and reporting
- Performance monitoring
- User interaction analytics

Access via Vercel Analytics dashboard.

## Troubleshooting

### App won't start
```bash
rm -rf node_modules package-lock.json
npm install
npm run dev
```

### Database connection errors
- Verify Supabase URL and key in `.env.local`
- Check Supabase project is active
- Ensure RLS policies allow your user role

### Build fails
- Run `npm run typecheck` to find TypeScript errors
- Run `npm run lint` to find code issues
- Check `npm install` completed successfully

## Contributing

1. Create a feature branch
2. Make your changes
3. Run `npm run lint` and `npm run typecheck`
4. Commit and push
5. Create a pull request

## Support & Documentation

- [Vercel Documentation](https://vercel.com/docs)
- [Supabase Documentation](https://supabase.com/docs)
- [React Documentation](https://react.dev)
- [Vite Documentation](https://vitejs.dev)
- [Tailwind CSS Documentation](https://tailwindcss.com/docs)

## License

Proprietary - Jimwas Enterprises

## Changelog

### Latest Changes
- Added ActionButton component with loading states for all async operations
- Comprehensive error handling with user feedback
- Production-ready deployment configuration
- Enhanced vite build optimization
