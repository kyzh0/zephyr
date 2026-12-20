import { useEffect } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';

import { ADMIN_TOKEN_KEY } from '@/services/api-error';

export default function ProtectedRoute() {
  const navigate = useNavigate();
  const adminToken = sessionStorage.getItem(ADMIN_TOKEN_KEY);

  useEffect(() => {
    if (!adminToken) {
      navigate('/admin/login', { replace: true });
    }
  }, [adminToken, navigate]);

  if (!adminToken) {
    return null;
  }

  return <Outlet />;
}
