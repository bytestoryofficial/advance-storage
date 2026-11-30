import { ListItemButton } from '@mui/material';
import Link from 'next/link';

import { INavLink, MARKET_SPRING } from './app-shell.constants';

import { ActiveMarker, NavText } from './nav-item.styles';

// ============================================ COMPONENT ============================================

interface INavItemProps {
  link: INavLink;
  active: boolean;
}

export const NavItem = ({ link, active }: INavItemProps) => {
  const marker = active && <ActiveMarker layoutId="nav-active-marker" transition={MARKET_SPRING} />;

  return (
    <ListItemButton LinkComponent={Link} href={link.href} selected={active}>
      {marker}
      <NavText primary={link.label} secondary={link.hint} />
    </ListItemButton>
  );
};
