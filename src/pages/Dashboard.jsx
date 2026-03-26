import { Link } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";

const Dashboard = () => {
  const { user } = useAuth();

  return (
    <main className="min-h-screen bg-slate-900 text-slate-100 p-6">
      <div className="mx-auto max-w-4xl">
        <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-3xl font-bold">Dashboard</h1>
            <p className="text-slate-400 mt-1">Welcome, {user?.userName || "User"}</p>
          </div>
          <div className="flex gap-3">
            <Link className="rounded-lg bg-slate-700 px-4 py-2 hover:bg-slate-600" to="/settings">
              Settings
            </Link>
          </div>
        </header>

        <section className="mt-8 rounded-2xl border border-slate-700 bg-slate-800 p-5">
          <h2 className="text-xl font-semibold">Template starter</h2>
          <p className="text-slate-300 mt-2">
            This page is protected by the auth context and encrypted token helpers.
          </p>
        </section>
      </div>
    </main>
  );
};

export default Dashboard;
