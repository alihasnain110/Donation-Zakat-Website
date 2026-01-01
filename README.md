# Donation & Zakat Management System

A complete donation tracking and management system built with React.js (Frontend), Node.js (Backend), and Firebase (Database).

## 🌟 Features

### 1. Authentication (User Registration & Login)
- ✅ Signup page with name, email, phone, password
- ✅ Login page for registered users
- ✅ Two roles: Normal User and Admin
- ✅ Logout functionality

### 2. Donation Form
- ✅ Enter donation amount
- ✅ Select type: Zakat, Sadqah, Fitra, General
- ✅ Select category: Food, Education, Medical
- ✅ Choose payment method: Cash, Bank, Online

### 3. User Dashboard
- ✅ Show total donations by user
- ✅ List of all donations with date
- ✅ Download receipt for each donation
- ✅ Show status: Pending, Verified

### 4. Admin Dashboard
- ✅ Show total donations summary
- ✅ List of all donors with details
- ✅ Change donation status
- ✅ Search and filter donations

### 5. Donation Campaigns
- ✅ Admin can create new campaigns
- ✅ Set campaign goal amount and deadline
- ✅ Users can donate to specific campaigns

### 6. Receipt System
- ✅ Auto-generate receipt after donation
- ✅ Receipt shows: date, donor, amount
- ✅ Download or print receipt option

## 🚀 Getting Started

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn
- Firebase account

### Firebase Setup

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Create a new project
3. Enable **Authentication** with Email/Password provider
4. Create a **Firestore Database**
5. Get your Firebase configuration keys

### Frontend Setup

1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```

2. Update Firebase configuration in `src/config/firebase.js`:
   ```javascript
   const firebaseConfig = {
     apiKey: "YOUR_API_KEY",
     authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
     projectId: "YOUR_PROJECT_ID",
     storageBucket: "YOUR_PROJECT_ID.appspot.com",
     messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
     appId: "YOUR_APP_ID"
   };
   ```

3. Install dependencies:
   ```bash
   npm install
   ```

4. Start the development server:
   ```bash
   npm run dev
   ```

### Backend Setup (Optional - for Admin SDK features)

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```

2. Download your Firebase Admin SDK key:
   - Go to Firebase Console > Project Settings > Service Accounts
   - Click "Generate new private key"
   - Save as `serviceAccountKey.json` in the backend folder

3. Create `.env` file:
   ```bash
   PORT=5000
   FIREBASE_DATABASE_URL=https://your-project-id.firebaseio.com
   ```

4. Install dependencies:
   ```bash
   npm install
   ```

5. Start the server:
   ```bash
   npm start
   ```

## 📁 Project Structure

```
donation-zakat-system/
├── frontend/                 # React.js Frontend
│   ├── src/
│   │   ├── components/       # Reusable components
│   │   │   ├── Navbar.jsx
│   │   │   └── ProtectedRoute.jsx
│   │   ├── config/
│   │   │   └── firebase.js   # Firebase configuration
│   │   ├── context/
│   │   │   └── AuthContext.jsx
│   │   ├── pages/
│   │   │   ├── Home.jsx
│   │   │   ├── Login.jsx
│   │   │   ├── Signup.jsx
│   │   │   ├── Dashboard.jsx
│   │   │   ├── Donate.jsx
│   │   │   ├── Campaigns.jsx
│   │   │   ├── Receipt.jsx
│   │   │   └── AdminDashboard.jsx
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css         # Global styles
│   └── package.json
│
├── backend/                  # Node.js Backend
│   ├── server.js
│   ├── .env.example
│   ├── serviceAccountKey.example.json
│   └── package.json
│
└── README.md
```

## 🔐 Making a User Admin

To make a user an admin, you need to update their role in Firestore:

1. Go to Firebase Console > Firestore Database
2. Find the user document in the `users` collection
3. Change the `role` field from `"user"` to `"admin"`

Or, you can use the Admin Dashboard after logging in as an existing admin.

## 🛠️ Tech Stack

### Frontend
- React.js 18
- React Router v6
- Firebase (Auth & Firestore)
- React Icons
- React Toastify
- jsPDF & html2canvas (for receipt PDF)

### Backend
- Node.js
- Express.js
- Firebase Admin SDK
- CORS

### Database
- Firebase Firestore

## 📊 Database Collections

### users
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "phone": "+1234567890",
  "role": "user | admin",
  "createdAt": "timestamp"
}
```

### donations
```json
{
  "userId": "uid",
  "userEmail": "email",
  "amount": 1000,
  "type": "zakat | sadqah | fitra | general",
  "category": "food | education | medical",
  "paymentMethod": "cash | bank | online",
  "campaignId": "optional campaign id",
  "status": "pending | verified | rejected",
  "createdAt": "timestamp"
}
```

### campaigns
```json
{
  "title": "Campaign Title",
  "description": "Campaign description",
  "goalAmount": 100000,
  "collectedAmount": 25000,
  "deadline": "date",
  "category": "food | education | medical | emergency",
  "isActive": true,
  "createdBy": "admin uid",
  "createdAt": "timestamp"
}
```

## 🎨 Design Features

- Modern glassmorphism UI
- Gradient backgrounds
- Smooth animations
- Responsive design
- Dark mode ready CSS variables
- Premium look and feel

## 📝 License

This project is licensed under the MIT License.

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.
