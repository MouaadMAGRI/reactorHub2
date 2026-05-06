import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Header, Navigation } from './components';
import {
  Home, Login, Register, VideoDetail,
  UserProfile, AdminDashboard, Upload, SearchResults
} from './pages';
import { useAuth } from './hooks';
import './App.css';

function Layout({ children }: { children: React.ReactNode }) {
  const { user, logout } = useAuth();
  return (
    <div className="app">
      <Header user={user} onLogout={logout} />
      <div className="app-body">
        <aside className="app-sidebar">
          <Navigation />
        </aside>
        <main className="app-main">
          <div className="container">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuth();
  return isAuthenticated ? <>{children}</> : <Navigate to="/login" replace />;
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/" element={
          <Layout><Home /></Layout>
        }/>
        <Route path="/trending" element={
          <Layout><Home /></Layout>
        }/>
        <Route path="/watch/:id" element={
          <Layout><VideoDetail /></Layout>
        }/>
        <Route path="/channel/:id" element={
          <Layout><UserProfile /></Layout>
        }/>
        <Route path="/profile/:id" element={
          <Layout><UserProfile /></Layout>
        }/>
        <Route path="/search" element={
          <Layout><SearchResults /></Layout>
        }/>
        <Route path="/subscriptions" element={
          <Layout><Home /></Layout>
        }/>
        <Route path="/upload" element={
          <ProtectedRoute>
            <Layout><Upload /></Layout>
          </ProtectedRoute>
        }/>
        <Route path="/admin" element={
          <ProtectedRoute>
            <Layout><AdminDashboard /></Layout>
          </ProtectedRoute>
        }/>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;