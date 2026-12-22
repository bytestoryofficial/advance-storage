import ArrowForwardRounded from '@mui/icons-material/ArrowForwardRounded';
import { useTranslations } from 'next-intl';
import { Button } from '@mui/material';
import { useState } from 'react';

import { useBootProgress } from '@/hooks/use-boot-progress';

import {
  Actions,
  CounterMain,
  CounterUnit,
  CounterValue,
  Eyebrow,
  HeaderLogo,
  Intro,
  PreloaderRoot,
  ReadyFooter,
  ReadyHeader,
  ReadyMain,
  ReadyScreen,
  ReadyTitle,
  Status,
  StepDone,
  StepItem,
  Steps,
  Subtitle,
  TitleAccent,
  TitleMask,
  Track,
  TrackFill,
  readyStep,
} from './app-preloader.styles';
import { Curtain } from '../curtain/curtain';
import { Logo } from '../logo/logo';

// ============================================ CONSTANTS ============================================

/** The checklist rows, as keys of `preloader.steps` in the messages. */
const STEP_KEYS = ['cases', 'icons', 'currency', 'inventory'] as const;

/** The checklist starts right after the button */
const FIRST_STEP_INDEX: number = 5;

// ============================================ TYPES ============================================

interface IAppPreloaderProps {
  // the signed-in user's name or `null` while session check is still running
  username: string | null;
  // Hold the counter at 0, e.g. while the sign-in curtain still covers it. Default: `false`.
  isPaused?: boolean;
  // `Open catalog` was pressed
  onOpen: () => void;
}

// ============================================ COMPONENT ============================================

/**
 * The boot screen shown over the app on a full page load:
 * a percent counter while the session loads -> a yellow curain -> the `ready` screen
 */
export const AppPreloader = ({ username, onOpen, isPaused = false }: IAppPreloaderProps) => {
  const t = useTranslations('preloader');
  const { percent, isComplete } = useBootProgress(username !== null, !isPaused);

  const [isRevealed, setIsRevealed] = useState<boolean>(false);
  const [isIntroDone, setIsIntroDone] = useState<boolean>(false);

  const handleReveale = () => setIsRevealed(true);
  const handleIntroDone = () => setIsIntroDone(true);

  const introCurtain = isComplete && !isIntroDone && (
    <Curtain onCovered={handleReveale} onFinished={handleIntroDone} />
  );

  // counter --------------------------------

  const counter = (
    <CounterMain
      role="progressbar"
      aria-label={t('label')}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={percent}
      data-paused={isPaused}
    >
      <CounterValue aria-hidden>
        {String(percent).padStart(3, '0')}
        <CounterUnit>%</CounterUnit>
      </CounterValue>

      <Track>
        <TrackFill style={{ transform: `scaleX(${percent / 100})` }} />
      </Track>
    </CounterMain>
  );

  // ready --------------------------------

  const steps = STEP_KEYS.map((key, index) => (
    <StepItem key={key} style={{ animationDelay: `${readyStep(FIRST_STEP_INDEX + index)}ms` }}>
      <span>{t(`steps.${key}`)}</span>
      <StepDone>{t('done')}</StepDone>
    </StepItem>
  ));

  const readyScreen = (
    <ReadyScreen>
      <ReadyHeader>
        <HeaderLogo>
          <Logo />
        </HeaderLogo>
        <Status>{t('status')}</Status>
      </ReadyHeader>

      <ReadyMain>
        <Eyebrow>{t('eyebrow')}</Eyebrow>
        <ReadyTitle>
          <TitleMask>
            <span>{t('title')}</span>
          </TitleMask>{' '}
          <TitleMask>
            <TitleAccent>{t('titleAccent')}</TitleAccent>
          </TitleMask>
        </ReadyTitle>

        <ReadyFooter>
          <Intro>
            <Subtitle>{t('subtitle', { username: username ?? '' })}</Subtitle>
            <Actions>
              <Button variant="pill" endIcon={<ArrowForwardRounded />} onClick={onOpen}>
                {t('open')}
              </Button>
            </Actions>
          </Intro>
          <Steps>{steps}</Steps>
        </ReadyFooter>
      </ReadyMain>
    </ReadyScreen>
  );

  return (
    <PreloaderRoot>
      {isRevealed ? readyScreen : counter}
      {introCurtain}
    </PreloaderRoot>
  );
};
