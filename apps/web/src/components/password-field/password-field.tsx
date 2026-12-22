'use client';

import { IconButton, InputAdornment, TextField, TextFieldProps } from '@mui/material';
import VisibilityOffOutlined from '@mui/icons-material/VisibilityOffOutlined';
import VisibilityOutlined from '@mui/icons-material/VisibilityOutlined';
import { type MouseEvent, useState } from 'react';
import { useTranslations } from 'next-intl';

// ============================================ TYPES ============================================

/**
 * Every `TextField` prop except `type`, which this component controls.
 */
type TPasswordFieldProps = Omit<TextFieldProps, 'type'>;

// ============================================ HELPERS ============================================

/** Keeps focus (and the cursor position) in the input when the eye button is clicked. */
const keepInputFocus = (event: MouseEvent<HTMLButtonElement>): void => event.preventDefault();

// ============================================ COMPONENT ============================================

export const PasswordField = ({ slotProps, ...props }: TPasswordFieldProps) => {
  const t = useTranslations('common');
  const [isVisible, setIsVisible] = useState<boolean>(false);

  const toggleLabel: string = isVisible ? t('hidePassword') : t('showPassword');
  const icon = isVisible ? (
    <VisibilityOffOutlined fontSize="small" />
  ) : (
    <VisibilityOutlined fontSize="small" />
  );

  const toggle = (
    <InputAdornment position="end">
      <IconButton
        edge="end"
        size="small"
        aria-label={toggleLabel}
        aria-pressed={isVisible}
        onClick={() => setIsVisible((visible: boolean) => !visible)}
        onMouseDown={keepInputFocus}
      >
        {icon}
      </IconButton>
    </InputAdornment>
  );

  return (
    <TextField
      {...props}
      type={isVisible ? 'text' : 'password'}
      slotProps={{ ...slotProps, input: { endAdornment: toggle } }}
    />
  );
};
