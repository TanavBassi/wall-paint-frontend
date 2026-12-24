import { MutationCache, QueryClient } from '@tanstack/react-query';
import { ApiError } from '../api/error';
import { toast } from '../lib/toast';

declare module '@tanstack/react-query' {
  interface Register {
    mutationMeta: {
      /** The page shows the error itself, so no pop-up message is needed. */
      showsError?: boolean;
    };
  }
}

export const MINUTE = 60_000;

export const createQueryClient = () =>
  new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 5 * MINUTE,
        refetchOnWindowFocus: false,
        // Try once more if the server did not answer or had a fault. A clear "no" stays a no.
        retry: (count, error) =>
          count < 1 &&
          error instanceof ApiError &&
          (error.status === 0 || error.status >= 500),
      },
    },
    // Any save or delete that fails shows its message, so no page can forget it.
    mutationCache: new MutationCache({
      onError: (error, _variables, _result, mutation) => {
        if (!mutation.meta?.showsError) toast.error(error.message);
      },
    }),
  });

export const queryClient = createQueryClient();
