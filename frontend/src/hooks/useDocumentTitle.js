import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { APP_NAME } from '../utils/constants';

// Page titles per route. Pages not listed just use the application name.
const TITLES = {
  '/': APP_NAME,
  '/skills': `Browse Skills | ${APP_NAME}`,
  '/members': `Discover Members | ${APP_NAME}`,
  '/how-it-works': `How It Works | ${APP_NAME}`,
  '/about': `About | ${APP_NAME}`,
  '/contact': `Contact | ${APP_NAME}`,
  '/login': `Log in | ${APP_NAME}`,
  '/register': `Create an account | ${APP_NAME}`,
  '/dashboard': `Dashboard | ${APP_NAME}`,
  '/dashboard/profile': `My Profile | ${APP_NAME}`,
  '/dashboard/skills': `My Skills | ${APP_NAME}`,
  '/dashboard/exchanges': `Exchanges | ${APP_NAME}`,
  '/dashboard/sessions': `Scheduled Sessions | ${APP_NAME}`,
  '/dashboard/messages': `Messages | ${APP_NAME}`,
  '/dashboard/notifications': `Notifications | ${APP_NAME}`,
  '/dashboard/reviews': `Reviews & Ratings | ${APP_NAME}`,
  '/dashboard/settings': `Account Settings | ${APP_NAME}`,
  '/admin': `Admin Overview | ${APP_NAME}`,
  '/admin/users': `User Management | ${APP_NAME}`,
  '/admin/categories': `Skill Categories | ${APP_NAME}`,
  '/admin/skills': `Skill Moderation | ${APP_NAME}`,
  '/admin/exchanges': `Exchange Monitoring | ${APP_NAME}`,
  '/admin/reports': `Reports & Moderation | ${APP_NAME}`,
  '/admin/reviews': `Reviews Management | ${APP_NAME}`,
  '/dev/status': `System status | ${APP_NAME}`,
  '/dev/design-system': `Design system | ${APP_NAME}`,
};

// Updates the browser tab title whenever the route changes
export default function useDocumentTitle() {
  const { pathname } = useLocation();

  useEffect(() => {
    document.title = TITLES[pathname] || APP_NAME;
  }, [pathname]);
}
