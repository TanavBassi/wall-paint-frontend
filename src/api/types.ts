import type { components } from './schema';

// schema.d.ts is made from the server's own API description. Run
// "npm run api:types" after the server changes, and never edit it by hand.
type Schemas = components['schemas'];

export type Login = Schemas['LoginDto'];
export type Register = Schemas['RegisterDto'];
export type Session = Schemas['SessionDto'];
export type User = Schemas['UserDto'];
export type AdminUser = Schemas['AdminUserDto'];
export type UpdateUser = Schemas['UpdateUserDto'];
export type Photo = Schemas['PhotoDto'];
export type Color = Schemas['ColorDto'];
export type SaveColor = Schemas['SaveColorDto'];
export type Finish = Color['finishes'][number];
export type Pattern = Schemas['PatternDto'];
export type SavePattern = Schemas['SavePatternDto'];
export type PatternShape = Pattern['shape'];
export type ProjectSummary = Schemas['ProjectSummaryDto'];
export type Project = Schemas['ProjectDto'];
export type CreateProject = Schemas['CreateProjectDto'];
export type SaveProject = Schemas['SaveProjectDto'];
export type AdminProject = Schemas['AdminProjectDto'];
export type AdminProjectPage = Schemas['AdminProjectPageDto'];
export type Activity = Schemas['ActivityDto'];
export type ActivityPage = Schemas['ActivityPageDto'];
export type Analytics = Schemas['AnalyticsDto'];
export type Settings = Schemas['SettingsDto'];
export type Feedback = Schemas['SendFeedbackDto'];
