import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';

import { errorMessage } from '@/features/auth/lib/error-message';

import { ApiError } from '@/lib/api';

interface IErrorStateProps {
  error: Error;
  notFoundMessage?: string;
  onRetry?: () => void;
}

/** One way to show a failed query everywhere: a 404 is information, anything else can be retried. */
export const ErrorState = ({
  error,
  notFoundMessage = 'Not found.',
  onRetry,
}: IErrorStateProps) => {
  const isNotFound: boolean = error instanceof ApiError && error.status === 404;

  const retryButton = onRetry && !isNotFound && (
    <Button color="inherit" size="small" onClick={onRetry}>
      Retry
    </Button>
  );

  return (
    <Alert severity={isNotFound ? 'info' : 'error'} action={retryButton}>
      {isNotFound ? notFoundMessage : errorMessage(error)}
    </Alert>
  );
};
