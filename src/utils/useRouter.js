import { createContext, useContext } from 'react';
import { ROUTES } from '../config/constants.js';

export const RouterContext = createContext({
  path: ROUTES.HOME,
  navigate: () => {},
});

export function useRouter() {
  return useContext(RouterContext);
}
