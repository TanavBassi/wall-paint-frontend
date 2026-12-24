import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { api } from '../api';
import { ApiError } from '../api/error';
import { clearToken, saveToken, useToken } from '../api/token';
import type {
  Login,
  CreateProject,
  Project,
  Register,
  SaveColor,
  SavePattern,
  UpdateUser,
  User,
} from '../api/types';
import { toast } from '../lib/toast';
import { removeAllDrafts } from '../studio/draft';
import { MINUTE } from './client';

/** The names under which answers are remembered. Two pages that use the same name share one call. */
export const keys = {
  me: ['me'],
  settings: ['settings'],
  colors: ['colors'],
  patterns: ['patterns'],
  photos: ['photos'],
  photoFile: (id: string) => ['photo-file', id],
  projects: ['projects'],
  project: (id: string) => ['project', id],
  analytics: ['admin', 'analytics'],
  users: ['admin', 'users'],
  adminColors: ['admin', 'colors'],
  adminPatterns: ['admin', 'patterns'],
  adminProjects: ['admin', 'projects'],
  activity: ['admin', 'activity'],
};

// ---- Login ----

/** The logged-in user. Asked once per visit. */
export function useMe() {
  const token = useToken();
  return useQuery({
    queryKey: keys.me,
    queryFn: api.auth.me,
    enabled: token !== null,
    staleTime: Infinity,
  });
}

type SignIn =
  | { kind: 'user' | 'admin'; data: Login; remember: boolean }
  | { kind: 'register'; data: Register; remember: boolean };

/** Logs in or registers. The admin page only lets administrators through. */
export function useSignIn() {
  const client = useQueryClient();
  return useMutation({
    meta: { showsError: true },
    mutationFn: async (input: SignIn) => {
      const session =
        input.kind === 'register'
          ? await api.auth.register(input.data)
          : await api.auth.login(input.data);
      if (input.kind === 'admin' && session.user.role !== 'admin')
        throw new ApiError('This account is not an administrator.', 403);
      return session;
    },
    onSuccess: ({ token, user }, { remember }) => {
      client.clear();
      client.setQueryData(keys.me, user);
      saveToken(token, remember);
    },
  });
}

/** Forgets the token and everything that was loaded, so the next person sees nothing private. */
export function useLogout() {
  const client = useQueryClient();
  return () => {
    removeAllDrafts();
    clearToken();
    client.clear();
    // A full page load, so nothing private stays in memory either.
    window.location.assign('/');
  };
}

// ---- Public lists ----

export const useSettings = () =>
  useQuery({
    queryKey: keys.settings,
    queryFn: api.settings.get,
    staleTime: 60 * MINUTE,
  });

export const useColors = () =>
  useQuery({
    queryKey: keys.colors,
    queryFn: api.colors.list,
    staleTime: 60 * MINUTE,
  });

export const usePatterns = () =>
  useQuery({
    queryKey: keys.patterns,
    queryFn: api.patterns.list,
    staleTime: 60 * MINUTE,
  });

// ---- The user's own things ----

export const usePhotos = () =>
  useQuery({ queryKey: keys.photos, queryFn: api.photos.list });

/** A photo never changes after upload, so it is loaded once and kept until logout. */
export const usePhotoFile = (id: string, enabled: boolean) =>
  useQuery({
    queryKey: keys.photoFile(id),
    queryFn: () => api.photos.file(id),
    enabled,
    staleTime: Infinity,
    gcTime: Infinity,
  });

export const useProjects = () =>
  useQuery({ queryKey: keys.projects, queryFn: api.projects.list });

/** A save or delete that shows a message and then reloads the lists it changed. */
function useChange<T, R>(
  mutationFn: (input: T) => Promise<R>,
  done: string,
  changed: string[][],
) {
  const client = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: async () => {
      toast.success(done);
      await Promise.all(
        changed.map((queryKey) => client.invalidateQueries({ queryKey })),
      );
    },
  });
}

export const useUploadPhoto = () =>
  useChange(
    ({ file, name }: { file: Blob; name: string }) =>
      api.photos.upload(file, name),
    'Photo uploaded',
    [keys.photos],
  );

/** The server deletes a photo's designs too, so both lists reload. */
export const useDeletePhoto = () =>
  useChange(api.photos.remove, 'Photo deleted', [keys.photos, keys.projects]);

/** One design with its wall outlines. Always asked again, because another tab may have changed it. */
export const useProject = (id?: string) =>
  useQuery({
    queryKey: keys.project(id ?? ''),
    queryFn: () => api.projects.get(id!),
    enabled: id !== undefined,
    staleTime: 0,
    gcTime: 0,
  });

/** Saves a design. Without an id it becomes a new one. */
export function useSaveProject() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      data: { photoId, ...data },
    }: {
      id?: string;
      data: CreateProject;
    }): Promise<Project> =>
      id
        ? api.projects.update(id, data)
        : api.projects.create({ photoId, ...data }),
    onSuccess: () => {
      toast.success('Design saved');
      void client.invalidateQueries({ queryKey: keys.projects });
      void client.invalidateQueries({ queryKey: keys.photos });
    },
  });
}

export const useDeleteProject = () =>
  useChange(api.projects.remove, 'Design deleted', [
    keys.projects,
    keys.photos,
  ]);

export const useSendFeedback = () =>
  useChange(api.feedback.send, 'Thank you for your feedback', []);

export function useToggleFavorite(kind: 'colors' | 'patterns') {
  const client = useQueryClient();
  const field = kind === 'colors' ? 'favoriteColors' : 'favoritePatterns';
  const change = (id: string, wanted: boolean) =>
    client.setQueryData<User>(
      keys.me,
      (me) =>
        me && {
          ...me,
          [field]: wanted
            ? [...me[field].filter((x) => x !== id), id]
            : me[field].filter((x) => x !== id),
        },
    );
  return useMutation({
    mutationFn: ({ id, wanted }: { id: string; wanted: boolean }) =>
      api.favorites.set(kind, id, wanted),
    // The heart changes at once, and changes back if the server says no.
    onMutate: ({ id, wanted }) => void change(id, wanted),
    onError: (_error, { id, wanted }) => void change(id, !wanted),
  });
}

// ---- Admin ----

export const useAnalytics = (days: number) =>
  useQuery({
    queryKey: [...keys.analytics, days],
    queryFn: () => api.admin.analytics(days),
    staleTime: MINUTE / 2,
    // Only runs while the page is visible.
    refetchInterval: MINUTE / 2,
    placeholderData: keepPreviousData,
  });

// Admin lists change while the admin works, so opening a page always asks again.
export const useAdminUsers = () =>
  useQuery({
    queryKey: keys.users,
    queryFn: api.admin.users.list,
    staleTime: 0,
  });

export const useAdminColors = () =>
  useQuery({
    queryKey: keys.adminColors,
    queryFn: api.admin.colors.list,
    staleTime: 0,
  });

export const useAdminPatterns = () =>
  useQuery({
    queryKey: keys.adminPatterns,
    queryFn: api.admin.patterns.list,
    staleTime: 0,
  });

export const useAdminProjects = (page: number) =>
  useQuery({
    queryKey: [...keys.adminProjects, page],
    queryFn: () => api.admin.projects.list(page),
    staleTime: 0,
    placeholderData: keepPreviousData,
  });

export const useActivity = (page: number) =>
  useQuery({
    queryKey: [...keys.activity, page],
    queryFn: () => api.admin.activity(page),
    staleTime: 0,
    placeholderData: keepPreviousData,
  });

export const useUpdateUser = () =>
  useChange(
    ({ id, ...data }: UpdateUser & { id: string }) =>
      api.admin.users.update(id, data),
    'User updated',
    [keys.users],
  );

export const useSaveSettings = () =>
  useChange(api.admin.saveSettings, 'Settings saved', [keys.settings]);

export const useSaveColor = () =>
  useChange(
    ({ id, data }: { id?: string; data: SaveColor }) =>
      api.admin.colors.save(data, id),
    'Colour saved',
    [keys.adminColors, keys.colors],
  );

export const useDeleteColor = () =>
  useChange(api.admin.colors.remove, 'Colour deleted', [
    keys.adminColors,
    keys.colors,
  ]);

/** Saves the pattern, then its picture when one was chosen. */
export function useSavePattern() {
  const client = useQueryClient();
  const reload = () =>
    Promise.all(
      [keys.adminPatterns, keys.patterns].map((queryKey) =>
        client.invalidateQueries({ queryKey }),
      ),
    );
  return useMutation({
    mutationFn: async ({
      id,
      data,
      image,
      onSaved,
    }: {
      id?: string;
      data: SavePattern;
      image?: File;
      /** Called before the picture is sent, so a second try changes the same pattern. */
      onSaved: (id: string) => void;
    }) => {
      const saved = await api.admin.patterns.save(data, id);
      onSaved(saved.id);
      if (image) await api.admin.patterns.setImage(saved.id, image);
    },
    onSuccess: () => toast.success('Pattern saved'),
    onSettled: reload,
  });
}

export const useDeletePattern = () =>
  useChange(api.admin.patterns.remove, 'Pattern deleted', [
    keys.adminPatterns,
    keys.patterns,
  ]);

export const useDeleteAnyProject = () =>
  useChange(api.admin.projects.remove, 'Design deleted', [keys.adminProjects]);
