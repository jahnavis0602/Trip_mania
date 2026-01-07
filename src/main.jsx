import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { MantineProvider } from "@mantine/core";
import { ModalsProvider } from "@mantine/modals";
import { Notifications } from "@mantine/notifications";
import { Toaster } from "react-hot-toast";  // ✅ Added
import App from "./App.jsx";

import "@mantine/core/styles.css";
import "@mantine/dates/styles.css";
import "@mantine/notifications/styles.css";

const theme = {
  primaryColor: "blue",
  colors: {
    blue: [
      "#e7f5ff",
      "#d0ebff",
      "#a5d8ff",
      "#74c0fc",
      "#339af0",
      "#228be6",
      "#1c7ed6",
      "#1971c2",
      "#1864ab",
      "#0c5aa6",
    ],
  },
  fontFamily: "Inter, system-ui, Avenir, Helvetica, Arial, sans-serif",
  headings: {
    fontFamily: "Inter, system-ui, Avenir, Helvetica, Arial, sans-serif",
  },
};

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <MantineProvider theme={theme}>
      <ModalsProvider>
        <Notifications />
        <App />
        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              borderRadius: "8px",
              background: "#f8fafc",
              color: "#0f172a",
              fontFamily: "Inter, system-ui, sans-serif",
              fontSize: "14px",
            },
            success: {
              iconTheme: {
                primary: "#1c7ed6",
                secondary: "#fff",
              },
            },
            error: {
              iconTheme: {
                primary: "#e03131",
                secondary: "#fff",
              },
            },
          }}
        />
      </ModalsProvider>
    </MantineProvider>
  </StrictMode>
);
