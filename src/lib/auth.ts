
"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";

const AUTH_COOKIE_NAME = "session";

export type State = string | undefined;

export async function authenticate(
  _prevState: State,
  formData: FormData
): Promise<State> {
  const username = formData.get("username")?.toString() ?? "";
  const password = formData.get("password")?.toString() ?? "";

  const adminUsername = process.env.ADMIN_USERNAME ?? "admin";
  const adminPassword = process.env.ADMIN_PASSWORD ?? "EZDEAL123@";

  if (username === adminUsername && password === adminPassword) {
    const expires = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24h

    // Cast to a mutable cookie interface to support Next 14/15 server actions typings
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
      get: (name: string) => { value: string } | undefined;
    };

    cookieStore.set(AUTH_COOKIE_NAME, "true", {
      expires,
      httpOnly: true,
      secure: true,
      sameSite: "strict",
      path: "/",
    });

    redirect("/admin/dashboard");
  }

  return "Invalid username or password. Please try again.";
}

export async function handleLogout(): Promise<void> {
  const cookieStore = cookies() as unknown as {
    set: (name: string, value: string, options?: { expires?: Date; path?: string }) => void;
  };

  cookieStore.set(AUTH_COOKIE_NAME, "", { expires: new Date(0), path: "/" });
  redirect("/admin");
}

export async function getSession(): Promise<boolean> {
  const cookieStore = cookies() as unknown as {
    get: (name: string) => { value: string } | undefined;
  };

  return cookieStore.get(AUTH_COOKIE_NAME)?.value === "true";
}
