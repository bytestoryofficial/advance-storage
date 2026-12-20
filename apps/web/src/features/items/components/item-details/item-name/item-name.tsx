'use client';

import type { CSSProperties } from 'react';

import type { TItemDetails } from '../../../items.types';

import { Accent, Segment, SpokenName } from './item-name.styles';

// ============================================ TYPES ============================================

type TNameStyle = NonNullable<TItemDetails['nameStyle']>;
type TNameSegment = TNameStyle[number];

interface IItemNameProps {
  // The name shown everywhere else: `itemDisplayName(item)`
  name: string;
  nameStyle: TItemDetails['nameStyle'];
}

// ============================================ HELPERS ============================================

/** The last word, for the fallback accent: «Ярость» + «Бахамута». One word is all accent. */
const splitLastWord = (name: string): [string, string] => {
  const lastSpace: number = name.lastIndexOf(' ');

  return lastSpace === -1 ? ['', name] : [name.slice(0, lastSpace + 1), name.slice(lastSpace + 1)];
};

/** The style belongs to this name: a name edited by hand after the seed no longer matches it. */
const matchesName = (nameStyle: TNameStyle, name: string): boolean =>
  nameStyle.map((segment: TNameSegment) => segment.text).join('') === name;

// ============================================ COMPONENT ============================================

/**
 * An item's name as the server draws it: its colours, gradients letter by letter, and the
 * game's text shadow. Names without a style from the dumps get the rarity colour on the last word.
 * Goes inside a heading. Bold is left to the heading, which is already bold.
 */
export const ItemName = ({ name, nameStyle }: IItemNameProps) => {
  if (!nameStyle || !matchesName(nameStyle, name)) {
    const [lead, accent]: [string, string] = splitLastWord(name);

    return (
      <>
        {lead}
        <Accent>{accent}</Accent>
      </>
    );
  }

  const segments = nameStyle.map((segment: TNameSegment, index: number) => {
    const style = { '--name-color': segment.color ?? undefined } as CSSProperties;

    return (
      <Segment
        // Segments never reorder, so the index is a stable key
        key={index}
        data-italic={segment.italic}
        data-underlined={segment.underlined}
        data-strikethrough={segment.strikethrough}
        style={style}
      >
        {segment.text}
      </Segment>
    );
  });

  return (
    <>
      <SpokenName>{name}</SpokenName>
      <span aria-hidden>{segments}</span>
    </>
  );
};
