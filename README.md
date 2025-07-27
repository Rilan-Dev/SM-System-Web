# School Admin Panel - Next.js Application

A comprehensive school management system built with Next.js 14, TypeScript, and Tailwind CSS. This application provides a complete admin panel for managing students, teachers, attendance, payments, and medical records.

## 🚀 Features

### Core Functionality
- **Student Registration**: Complete form with validation and auto-generated roll numbers
- **Student Management**: Filter, view, and edit student information with modal interfaces
- **Teacher Management**: Add, search, view, and edit teacher records
- **Attendance Management**: Mark attendance for both students and teachers with bulk operations
- **Payment & Medical**: Track student payments and manage medical records

### Technical Features
- **JWT Authentication**: Secure login with automatic token refresh
- **Mock Data Fallback**: Comprehensive mock data system for offline development
- **Responsive Design**: Mobile-first design that works on all devices
- **Form Validation**: Real-time validation using Zod schemas
- **State Management**: Efficient state handling with Zustand
- **API Integration**: Complete integration with Django REST Framework

## 🛠 Tech Stack

- **Framework**: Next.js 14 with App Router
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **UI Components**: Radix UI primitives
- **Forms**: React Hook Form + Zod validation
- **State Management**: Zustand
- **HTTP Client**: Axios with JWT interceptors
- **Icons**: Lucide React
- **Notifications**: React Hot Toast

## 📦 Installation

1. **Clone the repository**
   \`\`\`bash
   git clone <repository-url>
   cd school-admin-panel
   \`\`\`

2. **Install dependencies**
   \`\`\`bash
   npm install
   \`\`\`

3. **Set up environment variables**
   \`\`\`bash
   cp .env.example .env.local
   \`\`\`
   
   Update `.env.local` with your Django API URL:
   \`\`\`
   NEXT_PUBLIC_API_URL=http://localhost:8000/api
   \`\`\`

4. **Start the development server**
   \`\`\`bash
   npm run dev
   \`\`\`

5. **Open your browser**
   Navigate to `http://localhost:3000`

## 🔐 Authentication

The application supports JWT-based authentication with the following demo credentials:

- **Admin**: `admin` / `admin123`
- **Principal**: `principal` / `principal123`
- **Teacher**: `tn_teacher1` / `teacher123`
- **Student**: `tn_student1` / `student123`

## 📱 Application Screens

### 1. Student Registration (`/admin/students/register`)
- Complete form with validation
- Auto-generated roll numbers
- Class and section dropdowns
- Success confirmation messages

### 2. Student Management (`/admin/students/manage`)
- Filter by class and section
- View student details in modal
- Edit student information
- Real-time updates

### 3. Teacher Management (`/admin/teachers/manage`)
- Add new teachers
- Search by name and phone
- View/edit teacher details
- Complete teacher information management

### 4. Attendance Management (`/admin/attendance`)
- Student/Teacher selection
- Date-based attendance marking
- Bulk attendance operations
- Full day/Half day options

### 5. Payment & Medical (`/admin/students/payments-medical`)
- Payment tracking and recording
- Medical record management
- Student-specific data filtering
- Financial reporting

## 🔄 Mock Data System

The application includes a comprehensive mock data system that automatically falls back to local data when the API is unavailable:

- **Students**: 8 sample students across different classes
- **Teachers**: 6 sample teachers with complete information
- **Classes & Sections**: 5 classes with multiple sections
- **Attendance**: Sample attendance records
- **Payments**: Sample payment history
- **Medical Records**: Sample medical emergency records

## 🎨 UI/UX Features

- **Responsive Design**: Works seamlessly on mobile, tablet, and desktop
- **Modern Interface**: Clean, professional design with consistent spacing
- **Loading States**: Proper loading indicators for all operations
- **Error Handling**: Comprehensive error handling with user-friendly messages
- **Toast Notifications**: Real-time feedback for all user actions
- **Modal Interfaces**: Smooth modal interactions for view/edit operations

## 🔧 Development

### Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint
- `npm run type-check` - Run TypeScript type checking

### Project Structure

\`\`\`
├── app/                    # Next.js App Router pages
├── components/            # Reusable UI components
│   ├── forms/            # Form components
│   ├── layout/           # Layout components
│   └── ui/               # Base UI components
├── lib/                  # Utility functions and API clients
├── store/                # Zustand state management
├── types/                # TypeScript type definitions
└── styles/               # Global styles
\`\`\`

## 🚀 Deployment

1. **Build the application**
   \`\`\`bash
   npm run build
   \`\`\`

2. **Start the production server**
   \`\`\`bash
   npm start
   \`\`\`

3. **Deploy to Vercel** (recommended)
   \`\`\`bash
   npx vercel
   \`\`\`

## 🔗 API Integration

The application is designed to work with a Django REST Framework backend. All API calls include:

- JWT Bearer token authentication
- Automatic token refresh
- Comprehensive error handling
- Mock data fallback for development

## 📄 License

This project is licensed under the MIT License.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📞 Support

For support and questions, please open an issue in the repository or contact the development team.

---

**Built with ❤️ using Next.js, TypeScript, and Tailwind CSS**
