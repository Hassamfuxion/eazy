
"use client";

import { Button } from "@/components/ui/button";
import { handleUserLogout } from "@/lib/user-auth";
import { LogOut } from "lucide-react";

export function UserPanelHeader({ username }: { username: string }) {
  return (
    <header className="bg-card border-b">
      <div className="container mx-auto flex h-16 items-center justify-between">
        <p>
          Welcome, <span className="font-semibold">{username}</span>
        </p>
        <form action={handleUserLogout}>
          <Button variant="ghost" type="submit">
            <LogOut className="mr-2 h-4 w-4" />
            Logout
          </Button>
        </form>
      </div>
    </header>
  );
}
