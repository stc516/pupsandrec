export type AuthUser = {
  id: string;
  displayName: string;
  email: string;
  avatar: string;
};

export const previewAuthUser: AuthUser = {
  id: 'owner-stephen',
  displayName: 'Stephen & Crew',
  email: 'hello@pupsandrec.app',
  avatar:
    'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=400&q=80',
};

export const useAuthPreview = () => previewAuthUser;


