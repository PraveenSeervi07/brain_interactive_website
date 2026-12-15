import { useCallback, useEffect, useState } from 'react';
import { ROUTES } from '../config/constants.js';
import { RouterContext, useRouter } from './useRouter.js';

const VALID_PATHS = new Set(Object.values(ROUTES));

function normalizePath(pathname) {
  if (!pathname || pathname === '/') return ROUTES.HOME;
  const trimmed = pathname.replace(/\/+$/, '');
  return VALID_PATHS.has(trimmed) ? trimmed : ROUTES.HOME;
}

export function RouterProvider({ children }) {
  const [path, setPath] = useState(() => normalizePath(window.location.pathname));

  useEffect(() => {
    const onPopState = () => {
      setPath(normalizePath(window.location.pathname));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = useCallback((to) => {
    const target = normalizePath(to);
    if (window.location.pathname !== target) {
      window.history.pushState({}, '', target);
    }
    setPath(target);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  return (
    <RouterContext.Provider value={{ path, navigate }}>
      {children}
    </RouterContext.Provider>
  );
}

export function Link({ to, className = '', onClick, children, ...rest }) {
  const { navigate } = useRouter();
  const handleClick = (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
      return;
    }
    e.preventDefault();
    if (onClick) onClick(e);
    navigate(to);
  };
  return (
    <a href={to} className={className} onClick={handleClick} {...rest}>
      {children}
    </a>
  );
}
