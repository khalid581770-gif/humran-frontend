import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';

import Layout         from './components/layout/Layout';
import LoginPage      from './pages/LoginPage';
import DashboardPage  from './pages/DashboardPage';
import CoursesPage    from './pages/CoursesPage';
import PaymentsPage   from './pages/PaymentsPage';
import CalendarPage   from './pages/CalendarPage';
import MessagesPage   from './pages/MessagesPage';
import ExcelPage      from './pages/ExcelPage';
import InstitutesPage from './pages/InstitutesPage';
import SettingsPage   from './pages/SettingsPage';
import StatsPage      from './pages/StatsPage';

function PrivateRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return (
    <div style={{ display:'flex', alignItems:'center', justifyContent:'center', height:'100vh', gap:12, color:'#888', fontFamily:"'Tajawal',sans-serif" }}>
      <div style={{ width:28, height:28, border:'3px solid #F07F2E', borderTopColor:'transparent', borderRadius:'50%', animation:'spin 0.7s linear infinite' }} />
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
      جارٍ التحقق...
    </div>
  );
  return user ? children : <Navigate to="/login" replace />;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/" element={<PrivateRoute><Layout /></PrivateRoute>}>
            <Route index             element={<DashboardPage />} />
            <Route path="courses"    element={<CoursesPage />} />
            <Route path="payments"   element={<PaymentsPage />} />
            <Route path="calendar"   element={<CalendarPage />} />
            <Route path="messages"   element={<MessagesPage />} />
            <Route path="excel"      element={<ExcelPage />} />
            <Route path="institutes" element={<InstitutesPage />} />
            <Route path="settings"   element={<SettingsPage />} />
            <Route path="stats"      element={<StatsPage />} />
            <Route path="*"          element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
