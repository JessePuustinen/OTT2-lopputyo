import React, { useState } from "react";
import "../styles/Login.css"; // Import styles for the login page

const Login = () => {
  const [username, setUsername] = useState(""); // State for username
  const [password, setPassword] = useState(""); // State for password
  const [error, setError] = useState(""); // State for error message
  const [loginSuccessful, setLoginSuccessful] = useState(false); // logged in pop up

  const handleSubmit = (e) => {
    e.preventDefault(); // Prevent form from submitting

    // Check if both username and password are filled
    if (username === "" || password === "") {
      setError("Both fields are required.");
    } else {
      // Proceed with form submission
      // Set data
      const data = {
        username: username,
        password: password,
      };
      // Send data to backend and wait for response
      (async () => {
        try {
          const rawResponse = await fetch("http://localhost:5000/userlogin", {
            method: "POST",
            headers: {
              Accept: "application/json",
              "Content-Type": "application/json",
            },
            body: JSON.stringify(data),
            credentials: "include",
          });
          const result = await rawResponse.json();
          if (result.message === "Kirjautuminen onnistui") {
            setError("");
            localStorage.setItem("login", JSON.stringify(true));
            console.log("Success:", result);
            setLoginSuccessful(true);
          } else {
            setError("Username or password wrong.");
          }
        } catch (error) {
          console.error("Error:", error);
          alert(error.message);
        }
      })();
      console.log("Form submitted", { username, password });
    }
  };

  return (
    <div className="login-container">
      {loginSuccessful && (
        <div className={`login-popup ${loginSuccessful ? "show" : "hide"}`}>
          <div className="login-box">
            <h2>Login successful</h2>
            <div className="ok-buttons">
              <button
                onClick={() => window.location.replace("/")}
                className="login-btn"
              >
                OK
              </button>
            </div>
          </div>
        </div>
      )}

      <h1>Login</h1>

      <form className="login-form" onSubmit={handleSubmit}>
        {/* Username input */}
        <input
          type="text"
          placeholder="Username"
          className="input-field"
          value={username}
          onChange={(e) => setUsername(e.target.value)} // Update state on change
        />

        {/* Password input */}
        <input
          type="password"
          placeholder="Password"
          className="input-field"
          value={password}
          onChange={(e) => setPassword(e.target.value)} // Update state on change
        />

        {/* Forgot Password Button */}
        <div className="forgot-password">
          <button className="forgot-password-btn">Forgot your password?</button>
        </div>

        {/* Error Message */}
        {error && <p className="error-message">{error}</p>}

        {/* Login Button */}
        <button type="submit" className="login-btn">
          Login
        </button>
      </form>
    </div>
  );
};

export default Login;
