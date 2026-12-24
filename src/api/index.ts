import { API_URL } from '../config/env';
import { request } from './http';
import type {
  ActivityPage,
  AdminProjectPage,
  AdminUser,
  Analytics,
  Color,
  CreateProject,
  Feedback,
  Login,
  Pattern,
  Photo,
  Project,
  ProjectSummary,
  Register,
  SaveColor,
  SavePattern,
  SaveProject,
  Session,
  Settings,
  UpdateUser,
  User,
} from './types';

/** An upload may take longer than a normal call. */
const UPLOAD_TIMEOUT = 120_000;

function fileForm(file: Blob, fields: Record<string, string> = {}) {
  const form = new FormData();
  for (const [name, value] of Object.entries(fields)) form.append(name, value);
  form.append('file', file);
  return form;
}

/**
 * Every call to the server is defined here and nowhere else.
 * `data` is the payload. The token is added by http.ts, except when a call is public.
 */
export const api = {
  auth: {
    login: (data: Login) =>
      request<Session>({
        method: 'post',
        url: '/auth/login',
        data,
        isPublic: true,
      }),
    register: (data: Register) =>
      request<Session>({
        method: 'post',
        url: '/auth/register',
        data,
        isPublic: true,
      }),
    me: () => request<User>({ url: '/auth/me' }),
  },

  settings: {
    get: () => request<Settings>({ url: '/settings', isPublic: true }),
  },

  colors: {
    list: () => request<Color[]>({ url: '/colors', isPublic: true }),
  },

  patterns: {
    list: () => request<Pattern[]>({ url: '/patterns', isPublic: true }),
    /** The full address of a pattern's picture, for an <img>. */
    imageSrc: ({ imageUrl }: Pick<Pattern, 'imageUrl'>) =>
      imageUrl && `${API_URL}${imageUrl}`,
  },

  favorites: {
    set: (kind: 'colors' | 'patterns', id: string, wanted: boolean) =>
      request<User>({
        method: wanted ? 'put' : 'delete',
        url: `/me/favorites/${kind}/${id}`,
      }),
  },

  photos: {
    list: () => request<Photo[]>({ url: '/photos' }),
    /** The picture itself. It is private, so it needs the token and cannot be a plain <img> address. */
    file: (id: string) =>
      request<Blob>({ url: `/photos/${id}/file`, responseType: 'blob' }),
    /** `ownPhoto` is sent as "true" because the form asks the user to confirm it. */
    upload: (file: Blob, name: string) =>
      request<Photo>({
        method: 'post',
        url: '/photos',
        data: fileForm(file, { name, ownPhoto: 'true' }),
        timeout: UPLOAD_TIMEOUT,
      }),
    remove: (id: string) =>
      request<void>({ method: 'delete', url: `/photos/${id}` }),
  },

  projects: {
    list: () => request<ProjectSummary[]>({ url: '/projects' }),
    get: (id: string) => request<Project>({ url: `/projects/${id}` }),
    create: (data: CreateProject) =>
      request<Project>({ method: 'post', url: '/projects', data }),
    update: (id: string, data: SaveProject) =>
      request<Project>({ method: 'put', url: `/projects/${id}`, data }),
    remove: (id: string) =>
      request<void>({ method: 'delete', url: `/projects/${id}` }),
  },

  feedback: {
    send: (data: Feedback) =>
      request<void>({ method: 'post', url: '/feedback', data }),
  },

  visits: {
    /** Tells the server the page is still open. It feeds the "average visit" number. */
    heartbeat: () =>
      request<void>({ method: 'post', url: '/sessions/heartbeat' }),
  },

  admin: {
    analytics: (days: number) =>
      request<Analytics>({
        url: '/admin/analytics',
        params: {
          days,
          timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
        },
      }),
    activity: (page: number) =>
      request<ActivityPage>({ url: '/admin/activity', params: { page } }),
    saveSettings: (data: Settings) =>
      request<Settings>({ method: 'put', url: '/settings', data }),
    users: {
      list: () => request<AdminUser[]>({ url: '/admin/users' }),
      update: (id: string, data: UpdateUser) =>
        request<User>({ method: 'patch', url: `/admin/users/${id}`, data }),
    },
    colors: {
      list: () => request<Color[]>({ url: '/admin/colors' }),
      /** Without an id it adds a colour, with an id it changes that one. */
      save: (data: SaveColor, id?: string) =>
        request<Color>({
          method: id ? 'put' : 'post',
          url: id ? `/admin/colors/${id}` : '/admin/colors',
          data,
        }),
      remove: (id: string) =>
        request<void>({ method: 'delete', url: `/admin/colors/${id}` }),
    },
    patterns: {
      list: () => request<Pattern[]>({ url: '/admin/patterns' }),
      save: (data: SavePattern, id?: string) =>
        request<Pattern>({
          method: id ? 'put' : 'post',
          url: id ? `/admin/patterns/${id}` : '/admin/patterns',
          data,
        }),
      setImage: (id: string, file: Blob) =>
        request<Pattern>({
          method: 'put',
          url: `/admin/patterns/${id}/image`,
          data: fileForm(file),
          timeout: UPLOAD_TIMEOUT,
        }),
      remove: (id: string) =>
        request<void>({ method: 'delete', url: `/admin/patterns/${id}` }),
    },
    projects: {
      list: (page: number) =>
        request<AdminProjectPage>({
          url: '/admin/projects',
          params: { page },
        }),
      remove: (id: string) =>
        request<void>({ method: 'delete', url: `/admin/projects/${id}` }),
    },
  },
};
