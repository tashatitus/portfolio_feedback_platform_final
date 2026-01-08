# Portfolio Feedback Platform

A modern web application built with React, Convex, and TailwindCSS that allows users to share their portfolios and receive valuable feedback from the community.

## Features

- **User Authentication**: Secure sign-up and sign-in with email/password
- **Portfolio Upload**: Upload portfolio images with title, description, category, and tags
- **Browse Portfolios**: Search and filter portfolios by category
- **Feedback System**: Give detailed feedback with ratings and comments
- **Voting System**: Upvote/downvote portfolios
- **Real-time Updates**: Live updates using Convex's reactive database
- **Responsive Design**: Mobile-friendly interface with TailwindCSS

## Tech Stack

- **Frontend**: React 19, TypeScript, TailwindCSS
- **Backend**: Convex (reactive database with real-time updates)
- **Authentication**: Convex Auth
- **File Storage**: Convex Storage
- **Notifications**: Sonner (toast notifications)
- **Build Tool**: Vite

## Getting Started

### Prerequisites

- Node.js (v18 or higher)
- npm or yarn

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd portfolio-feedback-platform
```

2. Install dependencies:
```bash
npm install
```

3. Set up Convex:
```bash
npx convex dev
```

4. Start the development server:
```bash
npm run dev
```

The application will be available at `http://localhost:5173`.

## Project Structure

```
src/
├── components/
│   ├── FeedbackModal.tsx    # Modal for giving feedback
│   ├── PortfolioCard.tsx    # Individual portfolio card
│   ├── PortfolioList.tsx    # List of portfolios with filtering
│   └── UploadPortfolio.tsx  # Portfolio upload form
├── lib/
│   └── utils.ts             # Utility functions
├── App.tsx                  # Main application component
├── main.tsx                 # Application entry point
└── index.css                # Global styles

convex/
├── auth.ts                  # Authentication configuration
├── schema.ts                # Database schema
├── portfolios.ts            # Portfolio-related functions
├── feedback.ts              # Feedback-related functions
└── votes.ts                 # Voting system functions
```

## Features Overview

### Authentication
- Email/password authentication
- User registration and login
- Protected routes for authenticated users

### Portfolio Management
- Upload portfolio images
- Add title, description, category, and tags
- View your own portfolios
- Browse all published portfolios

### Feedback System
- Give feedback in different categories (Design, Usability, Content, Technical)
- Rate portfolios with 1-5 stars
- View all feedback for a portfolio
- Real-time feedback updates

### Voting System
- Upvote/downvote portfolios
- Real-time vote counts
- Prevent duplicate voting

### Search and Filtering
- Search portfolios by title
- Filter by category
- Real-time search results

## Database Schema

The application uses three main tables:

- **portfolios**: Store portfolio information, images, and metadata
- **feedback**: Store user feedback with ratings and comments
- **votes**: Store user votes (upvote/downvote) for portfolios

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is licensed under the MIT License.
