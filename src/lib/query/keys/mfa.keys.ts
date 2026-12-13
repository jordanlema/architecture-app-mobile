const all = ['mfa'] as const;

export const mfaKeys = {
  all,
  status: (userId: string | null) => [...all, userId, 'status'] as const,
};
