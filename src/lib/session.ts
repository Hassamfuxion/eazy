
'use server';

import { cookies } from "next/headers";

const AUTH_COOKIE_NAME = "user_session";

export async function getUserSession(): Promise<{ username: string } | null> {
  const cookieStore = cookies() as unknown as {
    get: (name: string) => { value: string } | undefined;
  };

  const sessionCookie = cookieStore.get(AUTH_COOKIE_NAME)?.value;

  if (!sessionCookie) {
    return null;
  }
  try {
    const session = JSON.parse(sessionCookie);
    if (session.username) {
        return session;
    }
    return null;
  } catch {
    return null;
  }
}
