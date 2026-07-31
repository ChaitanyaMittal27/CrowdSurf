import type { Role } from "./auth";

export type AdminUser = {
  id: string;
  username: string;
  email: string;
  name: string;
  role: Role;
  isVerifiedOrganization: boolean;
  createdAt: string;
};

export type AdminEvent = {
  id: string;
  title: string;
  description: string | null;
  startTime: string;
  endTime: string;
  privacyLevel: string;
  organizer: {
    id: string;
    username: string;
    name: string;
  } | null;
};
