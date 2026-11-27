import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, useSearchParams } from 'react-router-dom';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import About from './components/About';
import WhyChooseUs from './components/WhyChooseUs';
import Benefits from './components/Benefits';
import Contact from './components/Contact';
import Footer from './components/Footer';
import JoinModal from './components/JoinModal';

// User Pages
import UserDashboard from './pages/user/UserDashboard';
import UserHome from './pages/user/UserHome';
import UserCommunity from './pages/user/UserCommunity';
import UserProfile from './pages/user/UserProfile';
import UserDiscoverMembers from './pages/user/UserDiscoverMembers';
import UserPublicProfile from './pages/user/UserPublicProfile';
import UserConnections from './pages/user/UserConnections';
import UserMeetings from './pages/user/UserMeetings'; 
import UserMessages from './pages/user/UserMessages';
import UserPortfolio from './pages/user/UserPortfolio';
import UserAnnouncements from './pages/user/UserAnnouncements';
import UserNotifications from "./pages/user/UserNotifications";
import UserInvitations from './pages/user/UserInvitations';

// Admin Pages
import AdminLayout from './components/admin/AdminLayout';
import AdminDashboard from './pages/admin/AdminDashboard';
import MembershipRequests from './pages/admin/MembershipRequests';
import BusinessManagement from './pages/admin/BusinessManagement';
import BusinessCategories from './pages/admin/BusinessCategories';
import MeetingsEvents from './pages/admin/MeetingsEvents';
import Announcements from './pages/admin/Announcements';
import Settings from './pages/admin/Settings';
import BatchManagement from './pages/admin/BatchManagement';

function HomePage() {
  const [searchParams] = useSearchParams();
  const hasReferralParam = Boolean(searchParams.get('ref') || searchParams.get('referral'));
  const [isJoinModalOpen, setIsJoinModalOpen] = useState(hasReferralParam);

  useEffect(() => {
    if (hasReferralParam) {
      setIsJoinModalOpen(true);
      return;
    }
    const timer = setTimeout(() => setIsJoinModalOpen(true), 1000);
    return () => clearTimeout(timer);
  }, [hasReferralParam]);

  return (
    <div className="min-vh-100 bg-white position-relative">
      <Navbar onOpenJoin={() => setIsJoinModalOpen(true)} />
      <Hero onOpenJoin={() => setIsJoinModalOpen(true)} />
      <About /> <WhyChooseUs /> <Benefits /> <Contact /> <Footer />
      <JoinModal isOpen={isJoinModalOpen} onClose={() => setIsJoinModalOpen(false)} />
    </div>
  );
}

function App() {
  return (
    <Router>
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<HomePage />} />
        <Route path="/register" element={<HomePage />} />

        {/* ================= USER ROUTES (Nested) ================= */}
        <Route path="/user" element={<UserDashboard />}>
          <Route index element={<UserHome />} />
          <Route path="community" element={<UserCommunity />} /> 
          <Route path="profile" element={<UserProfile />} />
          <Route path="discover" element={<UserDiscoverMembers />} />
          <Route path="profile/:id" element={<UserPublicProfile />} />
          <Route path="connections" element={<UserConnections />} />
          <Route path="meetings" element={<UserMeetings />} />
          <Route path="messages" element={<UserMessages />} />
          <Route path="portfolio" element={<UserPortfolio />} />
          <Route path="announcements" element={<UserAnnouncements />} />
          <Route path="/user/notifications" element={<UserNotifications />} />
          <Route path="invitations" element={<UserInvitations />} />
        </Route>

        {/* ================= ADMIN ROUTES ================= */}
        <Route path="/admin" element={<AdminLayout><AdminDashboard /></AdminLayout>} />
        <Route path="/admin/requests" element={<AdminLayout><MembershipRequests /></AdminLayout>} />
        <Route path="/admin/businesses" element={<AdminLayout><BusinessManagement /></AdminLayout>} />
        <Route path="/admin/meetings" element={<AdminLayout><MeetingsEvents /></AdminLayout>} />
        <Route path="/admin/categories" element={<AdminLayout><BusinessCategories /></AdminLayout>} />
        <Route path="/admin/announcements" element={<AdminLayout><Announcements /></AdminLayout>} />
        <Route path="/admin/batches" element={<AdminLayout><BatchManagement /></AdminLayout>} />
        <Route path="/admin/settings" element={<AdminLayout><Settings /></AdminLayout>} />

        {/* Placeholder */}
        <Route path="/admin/*" element={<AdminLayout><div className="p-5 text-center text-muted">Page Under Construction</div></AdminLayout>} />
      </Routes>
    </Router>
  );
}

export default App;