import { useEffect, useState } from "react";
import { RouterProvider } from "react-router-dom";

import { router } from "./routes/router";
import { initializeAuthFromUrl } from "./services/authService";

function App() {
  const [isReady, setIsReady] = useState(false);
  const [bootError, setBootError] = useState("");

  useEffect(() => {
    initializeAuthFromUrl()
      .catch((error) => {
        setBootError(error.message ?? "Unable to initialize technician authentication.");
      })
      .finally(() => {
        setIsReady(true);
      });
  }, []);

  if (!isReady) {
    return null;
  }

  if (bootError) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-950 px-6 text-white">
        <div className="w-full max-w-xl rounded-2xl border border-white/10 bg-white/5 p-6">
          <h1 className="text-2xl font-semibold">Technician Sign-in Failed</h1>
          <p className="mt-3 text-sm text-slate-300">{bootError}</p>
          <p className="mt-2 text-sm text-slate-400">
            Go back to <a href={import.meta.env.VITE_USER_LOGIN_URL ?? "http://localhost:5173/login"} className="underline">user login</a> and sign in again.
          </p>
        </div>
      </main>
    );
  }

  return <RouterProvider router={router} />;
}

export default App;
