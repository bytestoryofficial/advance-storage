'use client';

import BoltRounded from '@mui/icons-material/BoltRounded';

import type { TItemAbility } from '@advance-storage/shared/schemas/item-lore';

import { highlightNumbers } from '../item-lore/highlight-numbers';

import { Card, CardBody, CardHeader, CardIcon, CardName } from './lore-abilities.styles';

// ============================================ TYPES ============================================

interface IAbilityCardProps {
  // A named ability: `name` is always set here
  ability: TItemAbility;
}

// ============================================ COMPONENT ============================================

/** One named ability: icon and name in the rarity colour, the description with bold numbers. */
export const AbilityCard = ({ ability }: IAbilityCardProps) => (
  <Card lang="ru">
    <CardHeader>
      <CardIcon aria-hidden>
        <BoltRounded />
      </CardIcon>
      <CardName>{ability.name}</CardName>
    </CardHeader>

    <CardBody>{highlightNumbers(ability.text)}</CardBody>
  </Card>
);
