import React from "react";
import ReactDOM from "react-dom/client";
import "./styles/Base.css";  // Import global styles
import App from "./App";  // Import the App component
import reportWebVitals from "./reportWebVitals";
import { BrowserRouter } from "react-router-dom";  // Import BrowserRouter

const root = ReactDOM.createRoot(document.getElementById("root"));

root.render(
  <React.StrictMode>
    <BrowserRouter>  {/* Wrapping App with BrowserRouter */}
      <App />
    </BrowserRouter>
  </React.StrictMode>
);

// If you want to start measuring performance in your app, pass a function
// to log results (for example: reportWebVitals(console.log))
reportWebVitals();
