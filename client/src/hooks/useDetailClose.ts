import { useCallback, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router';
import { useIsMobile } from './useIsMobile';

/** Close a detail view: back to the in-app page it was opened from, or the map if it was opened directly. */
export function useDetailClose() {
  const navigate = useNavigate();
  const location = useLocation();
  const isMobile = useIsMobile();
  const isMobileFullScreen = isMobile && /^\/(stations|sites|landings)\//.test(location.pathname);
  const closeDetails = useCallback(() => {
    // the router's initial entry (direct link, new tab) has no in-app page to go back to
    if (location.key !== 'default') void navigate(-1);
    else void navigate('/', { replace: true });
  }, [location.key, navigate]);

  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (isMobileFullScreen && event.key === 'Escape' && !event.defaultPrevented) closeDetails();
    };
    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [closeDetails, isMobileFullScreen]);

  return closeDetails;
}
