import { useMemo } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";

const Settings = () => {
  const { user } = useAuth();

  const roles = useMemo(() => {
    if (!user?.roles?.length) {
      return "None";
    }

    return user.roles.join(", ");
  }, [user]);

  return (
    <main className="min-h-screen bg-slate-900 text-slate-100 p-6">
      <div className="mx-auto max-w-3xl">
        <header className="flex items-center justify-between">
          <h1 className="text-3xl font-bold">Settings</h1>
          <Link to="/" className="rounded-lg bg-slate-700 px-4 py-2 hover:bg-slate-600">
            Back
          </Link>
        </header>

        <section className="mt-8 rounded-2xl border border-slate-700 bg-slate-800 p-5">
          <h2 className="text-xl font-semibold">Auth session details</h2>
          <dl className="mt-4 space-y-3 text-slate-300">
            <div>
              <dt className="text-slate-400">Username</dt>
              <dd>{user?.userName || "User"}</dd>
            </div>
            <div>
              <dt className="text-slate-400">Roles</dt>
              <dd>{roles}</dd>
            </div>
          </dl>
        </section>
      </div>
    </main>
  );
};

export default Settings;
