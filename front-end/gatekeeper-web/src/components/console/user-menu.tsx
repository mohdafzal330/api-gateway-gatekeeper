import { logout } from "@/app/actions/auth";
import { getCurrentUser } from "@/lib/auth/dal";
import { ROLE_LABEL } from "@/lib/auth/roles";
import { Button } from "@/components/ui/button";

export async function UserMenu() {
  const user = await getCurrentUser();

  return (
    <div className="flex items-center gap-2 sm:gap-4">
      <div className="hidden text-right sm:block">
        <p className="text-sm font-medium text-fg">{user.username}</p>
        <p className="text-xs text-subtle">{ROLE_LABEL[user.role]}</p>
      </div>
      <div className="hidden size-9 items-center sm:flex justify-center rounded-full bg-gradient-to-br from-brand-400 to-signal-400 text-sm font-semibold text-slate-950 uppercase">
        {user.username.charAt(0)}
      </div>
      <form action={logout}>
        <Button type="submit" variant="ghost" className="px-3 sm:px-4">
          Sign out
        </Button>
      </form>
    </div>
  );
}
