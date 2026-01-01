import React from 'react';
import { BrowserRouter, Routes, Route, Outlet } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';

// Pages
import Home from './pages/Home';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Dashboard from './pages/Dashboard';
import Donate from './pages/Donate';
import Campaigns from './pages/Campaigns';
import Receipt from './pages/Receipt';
import AdminDashboard from './pages/AdminDashboard';
import SetupAdmin from './pages/SetupAdmin';

// Layout with Navbar
function MainLayout() {
    return (
        <>
            <Navbar />
            <Outlet />
        </>
    );
}

function App() {
    return (
        <BrowserRouter>
            <AuthProvider>
                <div className="app">
                    <Routes>
                        {/* Auth pages without navbar */}
                        <Route path="/login" element={<Login />} />
                        <Route path="/signup" element={<Signup />} />

                        {/* Pages with navbar */}
                        <Route element={<MainLayout />}>
                            <Route path="/" element={<Home />} />
                            <Route path="/campaigns" element={<Campaigns />} />

                            {/* Protected Routes */}
                            <Route
                                path="/dashboard"
                                element={
                                    <ProtectedRoute>
                                        <Dashboard />
                                    </ProtectedRoute>
                                }
                            />
                            <Route
                                path="/donate"
                                element={
                                    <ProtectedRoute>
                                        <Donate />
                                    </ProtectedRoute>
                                }
                            />
                            <Route
                                path="/receipt/:donationId"
                                element={
                                    <ProtectedRoute>
                                        <Receipt />
                                    </ProtectedRoute>
                                }
                            />

                            {/* Setup Admin Route */}
                            <Route
                                path="/setup-admin"
                                element={
                                    <ProtectedRoute>
                                        <SetupAdmin />
                                    </ProtectedRoute>
                                }
                            />

                            {/* Admin Routes */}
                            <Route
                                path="/admin/*"
                                element={
                                    <ProtectedRoute adminOnly>
                                        <AdminDashboard />
                                    </ProtectedRoute>
                                }
                            />
                        </Route>
                    </Routes>

                    <ToastContainer
                        position="top-right"
                        autoClose={3000}
                        hideProgressBar={false}
                        newestOnTop
                        closeOnClick
                        rtl={false}
                        pauseOnFocusLoss
                        draggable
                        pauseOnHover
                        theme="colored"
                    />
                </div>
            </AuthProvider>
        </BrowserRouter>
    );
}

export default App;
