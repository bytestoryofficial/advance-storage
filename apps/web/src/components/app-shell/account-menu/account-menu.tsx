'use client';

import LogoutRounded from '@mui/icons-material/LogoutRounded';
import { useId, useState, type MouseEvent } from 'react';
import ListItemIcon from '@mui/material/ListItemIcon';
import { useQuery } from '@tanstack/react-query';
import MenuItem from '@mui/material/MenuItem';
import Divider from '@mui/material/Divider';
import { useTranslations } from 'next-intl';

import { useLogout } from '@/features/auth/use-auth-mutations';
import { authQueries } from '@/features/auth/auth.queries';

import { Tag } from '@/components/tag/tag';

import {
  AccountMenuRoot,
  AvatarButton,
  MenuHeader,
  MenuOverline,
  MenuUser,
  UserName,
} from './account-menu.styles';

// ============================================ HELPERS ============================================

/**
 * Two letters for the avatar, from a Minecraft nickname (letters, digits, `_`)
 *
 * @param username - The nickname.
 */
const initialsOf = (username: string): string => {
  const parts: string[] = username
    .split(/_|(?<=[a-z0-9])(?=[A-Z])/)
    .filter((part: string) => part.length > 0);

  const letters: string = parts.length >= 2 ? `${parts[0][0]}${parts[1][0]}` : username.slice(0, 2);

  return letters.toUpperCase();
};

// ============================================ COMPONENT ============================================

/** The avatar button at the right of the header, and the menu it opens. */
export const AccountMenu = () => {
  const t = useTranslations('account');
  const tNav = useTranslations('nav');
  const { data: user } = useQuery(authQueries.me());
  const logout = useLogout();

  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const menuId: string = useId();
  const isOpen: boolean = anchor !== null;

  // handlers -------------------------------------

  const handleOpen = (event: MouseEvent<HTMLElement>): void => setAnchor(event.currentTarget);

  const handleClose = (): void => setAnchor(null);

  const handleLogout = (): void => {
    handleClose();
    logout.mutate();
  };

  if (!user) return null;

  // renders -------------------------------------

  const adminBadge = user.role === 'admin' && <Tag tone="accent">{t('admin')}</Tag>;

  return (
    <>
      <AvatarButton
        aria-label={t('open')}
        aria-haspopup="menu"
        aria-controls={isOpen ? menuId : undefined}
        aria-expanded={isOpen}
        onClick={handleOpen}
      >
        {initialsOf(user.username)}
      </AvatarButton>

      <AccountMenuRoot
        id={menuId}
        anchorEl={anchor}
        open={isOpen}
        onClose={handleClose}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
      >
        <MenuHeader role="none">
          <MenuOverline>{t('signedInAs')}</MenuOverline>

          <MenuUser>
            <UserName title={user.username}>{user.username}</UserName>
            {adminBadge}
          </MenuUser>
        </MenuHeader>

        <Divider />

        <MenuItem
          onClick={handleLogout}
          disabled={logout.isPending}
          sx={{ marginTop: '8px', fontSize: '0.9rem' }}
        >
          <ListItemIcon>
            <LogoutRounded sx={{ fontSize: '1.2rem' }} />
          </ListItemIcon>

          {tNav('logout')}
        </MenuItem>
      </AccountMenuRoot>
    </>
  );
};
