import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Header, Navigation } from './Components';
import {
  Home, Login, Register, VideoDetail,
  UserProfile, AdminDashboard, Upload, SearchResults, Subscriptions, Trending
} from './Pages';
import { useAuth } from './Hooks';
import './App.css';

function Layout({ children }: { children: React.ReactNode }) {
  const { user, logout } = useAuth();
  return (
    <div className="app">
      <Header user={user} onLogout={logout} />
      <div className="app-body">
        <aside className="app-sidebar">
          <Navigation user={user} />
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

function ModeratorRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, canUpload } = useAuth();
  
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  
  if (!canUpload) {
    return <Navigate to="/" replace />;
  }
  
  return <>{children}</>;
}

function AdminRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, user } = useAuth();
  const isAdmin = user?.role === 'ROLE_ADMIN' || user?.role === 'ROLE_MODERATOR';
  
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  
  if (!isAdmin) {
    return <Navigate to="/" replace />;
  }
  
  return <>{children}</>;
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
          <Layout><Trending /></Layout>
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
          <ProtectedRoute>
            <Layout><Subscriptions /></Layout>
          </ProtectedRoute>
        }/>
        <Route path="/upload" element={
          <ModeratorRoute>
            <Layout><Upload /></Layout>
          </ModeratorRoute>
        }/>
        <Route path="/admin" element={
          <AdminRoute>
            <Layout><AdminDashboard /></Layout>
          </AdminRoute>
        }/>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;