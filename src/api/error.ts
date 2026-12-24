import { isAxiosError } from 'axios';

/** Every failed call becomes one of these, with a message that can be shown to the user. */
export class ApiError extends Error {
  /** The HTTP status, or 0 when the server never answered. */
  readonly status: number;

  constructor(message: string, status = 0) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

const BY_STATUS: Record<number, string> = {
  400: 'Some of the details are not right. Check them and try again.',
  401: 'Please log in again.',
  403: 'You do not have access to this.',
  404: 'This could not be found. It may have been deleted.',
  409: 'This clashes with something that already exists.',
  413: 'This file is too large.',
  415: 'This type of file is not supported.',
  429: 'Too many attempts. Please wait a minute and try again.',
};

/** The server sends { message }, where message is a text or a list of texts. */
function messageFrom(data: unknown): string | undefined {
  if (typeof data !== 'object' || data === null || !('message' in data))
    return undefined;
  const { message } = data;
  const lines = (Array.isArray(message) ? message : [message]).filter(
    (line): line is string => typeof line === 'string' && line !== '',
  );
  if (!lines.length) return undefined;
  return lines
    .map((line) => line[0].toUpperCase() + line.slice(1).replace(/\.?$/, '.'))
    .join(' ');
}

/** When we ask for a picture, the error arrives as a file too and has to be opened first. */
async function readBody(data: unknown): Promise<unknown> {
  if (!(data instanceof Blob)) return data;
  try {
    return JSON.parse(await data.text());
  } catch {
    return undefined;
  }
}

export async function toApiError(error: unknown): Promise<ApiError> {
  if (error instanceof ApiError) return error;
  if (!isAxiosError(error))
    return new ApiError('Something went wrong. Please try again.');
  if (!error.response) {
    return new ApiError(
      error.code === 'ECONNABORTED' || error.code === 'ETIMEDOUT'
        ? 'The server took too long to answer. Please try again.'
        : 'Cannot reach the server. Check your internet connection and that the server is running.',
    );
  }
  const { status, data } = error.response;
  // Details of a server fault mean nothing to a visitor.
  if (status >= 500)
    return new ApiError(
      'The server has a problem. Please try again in a moment.',
      status,
    );
  return new ApiError(
    messageFrom(await readBody(data)) ??
      BY_STATUS[status] ??
      'Something went wrong. Please try again.',
    status,
  );
}
