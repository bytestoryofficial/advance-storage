import { getTranslations } from 'next-intl/server';

import { NotFoundActions } from '@/components/not-found-actions/not-found-actions';
import { PageShell } from '@/components/page-shell/page-shell';
import { PageHero } from '@/components/page-hero/page-hero';

// ============================================ CONSTANTS ============================================

/** Signed in, `/` is the catalog; signed out, the proxy sends the visitor to sign in first. */
const HOME_HREF: string = '/';

// ============================================ PAGE ============================================

/**
 * Shown for any URL that matches no page, and wherever a page calls `notFound()`
 * (for example an item id that doesn't exist). Next.js sends it with HTTP status 404.
 *
 * A server component: it only fetches the texts. Everything that uses Emotion
 * (`PageShell`, `PageHero`, `NotFoundActions`) is a client component and gets plain strings.
 */
const NotFound = async () => {
  const t = await getTranslations('notFound');

  return (
    <PageShell logoHref={HOME_HREF}>
      <PageHero
        number="404"
        eyebrow={t('eyebrow')}
        title={t('title')}
        titleAccent={t('titleAccent')}
        subtitle={t('subtitle')}
      />
      <NotFoundActions label={t('action')} href={HOME_HREF} />
    </PageShell>
  );
};

export default NotFound;
