import { useEffect, useState } from "react";
import { RouterProvider } from "react-router-dom";

import { router } from "./routes/router";
import { initializeAuthFromUrl } from "./services/authService";

function App() {
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    initializeAuthFromUrl().finally(() => {
      setIsReady(true);
    });
  }, []);

  if (!isReady) {
    return null;
  }

  return <RouterProvider router={router} />;
}

export default App;
