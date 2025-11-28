# Customer Care Chat Application

A real-time customer support chat application built with Next.js and local storage.

## Features

- **Customer Interface**: Simple login and real-time chat
- **Admin Dashboard**: Monitor active users and chat with them
- **Local Storage**: No database required - works completely in memory
- **Real-time Updates**: Automatic message polling
- **Responsive Design**: Works on desktop and mobile

## Quick Start

1. **Install dependencies**:
   \`\`\`bash
   npm install
   \`\`\`

2. **Run the development server**:
   \`\`\`bash
   npm run dev
   \`\`\`

3. **Access the application**:
   - Customer: http://localhost:3000
   - Admin: http://localhost:3000/admin/login
   - Admin Password: \`admin123\`

## Project Structure

\`\`\`
customer-care-chat-app/
├── pages/
│   ├── index.js          # Customer login
│   ├── chat.js           # Customer chat interface
│   ├── admin/
│   │   ├── login.js      # Admin login
│   │   ├── dashboard.js  # Admin user management
│   │   └── chat-room.js  # Admin chat interface
│   └── api/
│       ├── auth/         # Authentication endpoints
│       ├── chat/         # Chat message endpoints
│       └── admin/        # Admin API endpoints
├── lib/
│   ├── storage.js        # In-memory data storage
│   └── auth.js           # Authentication utilities
└── styles/
    └── globals.css       # Global styles
\`\`\`

## API Endpoints

### Customer Endpoints
- \`POST /api/auth/login\` - Customer login
- \`GET /api/chat/history\` - Get chat history
- \`POST /api/chat/send\` - Send message

### Admin Endpoints
- \`POST /api/auth/admin-login\` - Admin login
- \`GET /api/admin/users\` - Get active users
- \`GET /api/admin/user-chat\` - Get user chat history
- \`POST /api/admin/send-reply\` - Send admin reply

## Technology Stack

- **Frontend**: Next.js 13, React 18
- **Storage**: In-memory JavaScript Maps
- **Authentication**: Cookie-based sessions
- **Styling**: CSS-in-JS with CSS variables

## Note

This application uses in-memory storage, so all data will be lost when the server restarts. For production use, consider integrating with a proper database.
