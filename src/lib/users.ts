
'use server';

export type User = {
  id: number;
  username: string;
  password?: string; // Password should be optional when returning users
};
