import { useTranslations } from 'next-intl';

import { PASSWORD_MIN_LENGTH } from '@advance-storage/shared/schemas/auth';

import { FILLED_BARS, passwordLength, TPasswordLength } from '../../lib/password-length';
import { Bar, Bars, MeterRoot } from './password-length-meter.styles';

// ============================================ CONSTANTS ============================================

const BAR_COUNT: number = 4;

// ============================================ TYPES ============================================

interface IPasswordLengthMetterProps {
  password: string;
}

// ============================================ COMPONENT ============================================

/**
 * Four bars and one line of text for showing how the password's length compares
 * with the rules.
 */
export const PasswordLengthMeter = ({ password }: IPasswordLengthMetterProps) => {
  const t = useTranslations('auth.register.length');
  const level: TPasswordLength = passwordLength(password.length);
  const filled: number = FILLED_BARS[level];

  const bars = Array.from({ length: BAR_COUNT }, (_, index: number) => (
    <Bar key={index} isFilled={index < filled} isTooShort={level === 'short'} />
  ));

  return (
    <MeterRoot>
      <Bars aria-hidden>{bars}</Bars>
      <span>{t(level, { count: password.length, min: PASSWORD_MIN_LENGTH })}</span>
    </MeterRoot>
  );
};
