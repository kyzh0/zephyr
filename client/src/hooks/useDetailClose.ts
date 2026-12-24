import { useCallback, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router';
import { useIsMobile } from './useIsMobile';

/** Return to the persistent map and restore its named search control. */
export function useDetailClose() {
  const navigate = useNavigate();
  const location = useLocation();
  const isMobile = useIsMobile();
  const isMobileFullScreen = isMobile && /^\/(stations|sites|landings)\//.test(location.pathname);
  const closeDetails = useCallback(() => {
    const fromMap = (location.state as { fromMap?: boolean } | null)?.fromMap === true;
    if (fromMap) void navigate(-1);
    else void navigate('/', { replace: true });
  }, [location.state, navigate]);

  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (isMobileFullScreen && event.key === 'Escape' && !event.defaultPrevented) closeDetails();
    };
    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [closeDetails, isMobileFullScreen]);

  return closeDetails;
}
