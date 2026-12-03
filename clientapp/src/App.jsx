import { useEffect, useState } from "react";

function App() {
  const [apiStatus, setApiStatus] = useState("Connecting to API...");

  useEffect(() => {
    fetch(`${import.meta.env.VITE_API_BASE_URL}/api/health`)
      .then((response) => {
        if (!response.ok) {
          throw new Error("API request failed");
        }

        return response.json();
      })
      .then((data) => {
        setApiStatus(data.status);
      })
      .catch((error) => {
        console.error(error);
        setApiStatus("Unable to connect to API");
      });
  }, []);

  return (
    <div>
      <h1>Dobol John's Lomi House</h1>
      <p>API Status: {apiStatus}</p>
    </div>
  );
}

export default App;
