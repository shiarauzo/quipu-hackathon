import React from "react";
import ReactDOM from "react-dom/client";
import "@fontsource/unifrakturmaguntia/400.css";
import "@fontsource/im-fell-english/400.css";
import { App } from "./App";
import "./styles.css";

const app = (
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
const root = document.getElementById("root")!;
if (root.hasChildNodes()) ReactDOM.hydrateRoot(root, app);
else ReactDOM.createRoot(root).render(app);
