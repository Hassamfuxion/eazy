
"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getUserByUsername } from "./user-data";

const AUTH_COOKIE_NAME = "user_session";

export type AuthState = {
    message: string;
};

export async function authenticateUser(
  _prevState: AuthState,
  formData: FormData
): Promise<AuthState> {
  const username = formData.get("username")?.toString() ?? "";
  const password = formData.get("password")?.toString() ?? "";

  const user = await getUserByUsername(username);

  if (user && user.password === password) {
    const expires = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24h

    const sessionPayload = JSON.stringify({ username: user.username });

    const cookieStore = cookies() as unknown as {
      set: (
        name: string,
        value: string,
        options?: {
          expires?: Date;
          httpOnly?: boolean;
          secure?: boolean;
          sameSite?: "lax" | "strict" | "none";
          path?: string;
        }
      ) => void;
    };

    cookieStore.set(AUTH_COOKIE_NAME, sessionPayload, {
      expires,
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: "strict",
      path: "/",
    });

    redirect("/user-panel");
  }

  return { message: "Invalid username or password. Please try again." };
}

export async function handleUserLogout(): Promise<void> {
  const cookieStore = cookies() as unknown as {
    set: (name: string, value: string, options?: { expires?: Date; path?: string }) => void;
  };

  cookieStore.set(AUTH_COOKIE_NAME, "", { expires: new Date(0), path: "/" });
  redirect("/user-login");
}
