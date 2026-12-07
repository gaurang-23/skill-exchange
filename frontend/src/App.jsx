import { Route, Routes } from 'react-router-dom';
import PublicLayout from './layouts/PublicLayout';
import DashboardLayout from './layouts/DashboardLayout';
import { AdminRoute, GuestOnlyRoute, ProtectedRoute } from './components/auth/RouteGuards';
import HomePage from './pages/public/HomePage';
import BrowseSkillsPage from './pages/public/BrowseSkillsPage';
import SkillDetailPage from './pages/public/SkillDetailPage';
import HowItWorksPage from './pages/public/HowItWorksPage';
import AboutPage from './pages/public/AboutPage';
import ContactPage from './pages/public/ContactPage';
import PublicProfilePage from './pages/public/PublicProfilePage';
import PlannedPage from './pages/public/PlannedPage';
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';
import DashboardOverviewPage from './pages/dashboard/DashboardOverviewPage';
import ProfilePage from './pages/dashboard/ProfilePage';
import MySkillsPage from './pages/dashboard/MySkillsPage';
import AccountSettingsPage from './pages/dashboard/AccountSettingsPage';
import SystemStatusPage from './pages/dev/SystemStatusPage';
import DesignSystemPage from './pages/dev/DesignSystemPage';
import NotFoundPage from './pages/NotFoundPage';
import useDocumentTitle from './hooks/useDocumentTitle';

export default function App() {
  useDocumentTitle();

  return (
    <Routes>
      {/* Public pages */}
      <Route element={<PublicLayout />}>
        <Route index element={<HomePage />} />
        <Route path="how-it-works" element={<HowItWorksPage />} />
        <Route path="about" element={<AboutPage />} />
        <Route path="contact" element={<ContactPage />} />
        <Route path="members/:userId" element={<PublicProfilePage />} />

        {/* Guest-only auth pages */}
        <Route element={<GuestOnlyRoute />}>
          <Route path="login" element={<LoginPage />} />
          <Route path="register" element={<RegisterPage />} />
        </Route>

        <Route path="skills" element={<BrowseSkillsPage />} />
        <Route path="skills/:id" element={<SkillDetailPage />} />
        <Route
          path="members"
          element={
            <PlannedPage
              title="Discover Members"
              phase="Phase 4"
              description="Member discovery with Wardha as the default city and rule-based match explanations."
            />
          }
        />

        {/* Development helpers */}
        <Route path="dev/status" element={<SystemStatusPage />} />
        <Route path="dev/design-system" element={<DesignSystemPage />} />

        <Route path="*" element={<NotFoundPage />} />
      </Route>

      {/* Protected user workspace */}
      <Route element={<ProtectedRoute />}>
        <Route path="dashboard" element={<DashboardLayout />}>
          <Route index element={<DashboardOverviewPage />} />
          <Route path="profile" element={<ProfilePage />} />
          <Route path="skills" element={<MySkillsPage />} />
          <Route path="settings" element={<AccountSettingsPage />} />
          <Route
            path="exchanges"
            element={
              <PlannedPage
                title="Exchanges"
                phase="Phase 5"
                description="Manage incoming requests, outgoing requests, active exchanges and sessions."
              />
            }
          />
        </Route>
      </Route>

      {/* Protected admin workspace (built in Phase 7) */}
      <Route element={<AdminRoute />}>
        <Route path="admin" element={<PublicLayout />}>
          <Route
            index
            element={
              <PlannedPage
                title="Admin Dashboard"
                phase="Phase 7"
                description="Platform statistics, user management, skill moderation, categories, exchanges and reports."
              />
            }
          />
        </Route>
      </Route>
    </Routes>
  );
}
