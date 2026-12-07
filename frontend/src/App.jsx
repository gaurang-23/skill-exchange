import { Route, Routes } from 'react-router-dom';
import PublicLayout from './layouts/PublicLayout';
import HomePage from './pages/public/HomePage';
import HowItWorksPage from './pages/public/HowItWorksPage';
import AboutPage from './pages/public/AboutPage';
import ContactPage from './pages/public/ContactPage';
import PlannedPage from './pages/public/PlannedPage';
import SystemStatusPage from './pages/dev/SystemStatusPage';
import DesignSystemPage from './pages/dev/DesignSystemPage';
import NotFoundPage from './pages/NotFoundPage';
import useDocumentTitle from './hooks/useDocumentTitle';

export default function App() {
  useDocumentTitle();

  return (
    <Routes>
      <Route element={<PublicLayout />}>
        <Route index element={<HomePage />} />
        <Route path="how-it-works" element={<HowItWorksPage />} />
        <Route path="about" element={<AboutPage />} />
        <Route path="contact" element={<ContactPage />} />

        {/* Routes below are placeholders until their phase is implemented */}
        <Route
          path="skills"
          element={
            <PlannedPage
              title="Browse Skills"
              phase="Phase 3"
              description="Skill listings with search, filters, sorting and pagination will be loaded from MySQL through the skills API."
            />
          }
        />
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
        <Route
          path="login"
          element={<PlannedPage title="Log in" phase="Phase 2" description="JWT-based login is built in Phase 2." />}
        />
        <Route
          path="register"
          element={
            <PlannedPage title="Create an account" phase="Phase 2" description="Registration is built in Phase 2." />
          }
        />

        {/* Development helpers */}
        <Route path="dev/status" element={<SystemStatusPage />} />
        <Route path="dev/design-system" element={<DesignSystemPage />} />

        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
