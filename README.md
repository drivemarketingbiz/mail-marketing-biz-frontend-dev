# Mail Marketing Biz!

A comprehensive email marketing platform built with Next.js and NestJS, designed to streamline your email marketing campaigns, subscriber management, and analytics.

## Features

- Email campaign creation and management
- Subscriber list management
- Campaign analytics and reporting
- Customizable email templates
- Automated email sequences
- User authentication and authorization
- Integration with popular email providers

## Tech Stack

### Frontend

- Next.js 14
- TypeScript
- TailwindCSS
- Radix UI for components
- Tanstack React Query for data fetching
- React Hook Form with Zod for form validation
- Framer Motion for animations

### Backend

- NestJS
- TypeScript
- PostgreSQL with TypeORM
- BullMQ for job queuing
- Socket.io for real-time features
- Passport.js for authentication
- Swagger for API documentation

## Getting Started

### Prerequisites

- Node.js (v18 or later)
- npm or yarn
- PostgreSQL database

### Installation

1. Clone the repository

```bash
git clone <repository-url>
cd marketing-biz
```

2. Install dependencies

```bash
npm install
# or
yarn install
```

3. Set up environment variables
   Create a `.env.local` file in the root directory with the following variables:

```
NEXT_PUBLIC_API_URL=http://localhost:3001/api
# Add other required environment variables here
```

4. Start the development server

```bash
npm run dev
# or
yarn dev
```

5. Open [http://localhost:3000](http://localhost:3000) in your browser to see the application.

## Project Structure

```
marketing-biz/
├── src/                # Source files
│   ├── app/            # Next.js app directory
│   ├── components/     # React components
│   ├── hooks/          # Custom React hooks
│   ├── lib/            # Utility libraries
│   ├── providers/      # React context providers
│   └── utils/          # Utility functions
├── public/             # Static files
└── ...                 # Config files
```

## Backend Setup

The backend service is located in the `marketing-biz-backend` directory. Follow the README.md in that directory for setup instructions.

## Development

```bash
# Run frontend development server
npm run dev

# Build for production
npm run build

# Start production server
npm run start
```

## License

[Specify your license here]

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.
