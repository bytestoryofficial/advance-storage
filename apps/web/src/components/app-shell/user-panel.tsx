import { useQuery } from '@tanstack/react-query';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';

import { ThemeModeToggle } from '../theme-mode-toggle/theme-mode-toggle';
import { LocaleSwitcher } from '../locale-switcher/locale-switcher';

import { useLogout } from '@/features/auth/use-auth-mutations';
import { authQueries } from '@/features/auth/auth.queries';

import { PanelRoot, UserName } from './user-panel.styles';

/** Who's logged in, and the logout button. Sits at the bottom of the sidebar. */
export const UserPanel = () => {
  const { data: user } = useQuery(authQueries.me());
  const logout = useLogout();

  if (!user) return null;

  const adminBadge = user.role === 'admin' && <Chip label="Admin" size="small" color="primary" />;

  return (
    <PanelRoot>
      <UserName title={user.username}>{user.username}</UserName>
      {adminBadge}
      <LocaleSwitcher />
      <ThemeModeToggle />
      <Button size="small" onClick={() => logout.mutate()} loading={logout.isPending}>
        Log out
      </Button>
    </PanelRoot>
  );
};
