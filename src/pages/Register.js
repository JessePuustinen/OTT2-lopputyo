import React, { useState } from "react";
import "../styles/Register.css"; // Importing the CSS for styling

const Register = () => {
  // State for the input fields
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState(""); // State to hold the error message
  const [registerSuccessful, setRegisterSuccesfull] = useState(false);

  // Handle form submission
  const handleSubmit = (e) => {
    e.preventDefault();

    // Check if any fields are empty
    if (!username || !email || !password) {
      setErrorMessage("All fields must be filled.");
      return;
    }

    // Check if the email includes '@'
    else if (!email.includes("@")) {
      setErrorMessage("Invalid email, it should include '@'.");
      return;
    } else {
      // If all fields are valid, submit the form (you can add logic to submit here)

      const data = {
        username: username,
        email: email,
        password: password,
      };
      // Send data to backend and wait for response
      (async () => {
        try {
          const rawResponse = await fetch(
            "http://localhost:5000/userregister",
            {
              method: "POST",
              headers: {
                Accept: "application/json",
                "Content-Type": "application/json",
              },
              body: JSON.stringify(data),
              credentials: "include",
            }
          );
          const result = await rawResponse.json();
          if (result.message === "Rekisteröinti onnistui") {
            setErrorMessage("");
            localStorage.setItem("login", JSON.stringify(true));
            console.log("Success:", result);
            setRegisterSuccesfull(true);
          } else {
            setErrorMessage("Username or gmail already in use.");
          }
        } catch (error) {
          console.error("Error:", error);
          alert(error.message);
        }
      })();
      console.log("Form submitted", { username, email, password });
    }
  };

  // Handle clearing the form
  const handleClear = () => {
    setUsername("");
    setEmail("");
    setPassword("");
    setErrorMessage("");
  };

  return (
    <div className="register-container">
      {registerSuccessful && (
        <div
          className={`register-popup ${registerSuccessful ? "show" : "hide"}`}
        >
          <div className="register-box">
            <h2>Registered successfully</h2>
            <div className="ok-buttons">
              <button
                onClick={() => window.location.replace("/")}
                className="register-btn"
              >
                OK
              </button>
            </div>
          </div>
        </div>
      )}

      <h1>Register</h1>
      <form onSubmit={handleSubmit} className="register-form">
        {/* Username Field */}
        <input
          type="text"
          className="input-field"
          placeholder="Username *"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
        />

        {/* Email Field */}
        <input
          type="email"
          className="input-field"
          placeholder="Email *"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        {/* Password Field */}
        <input
          type="password"
          className="input-field"
          placeholder="Password *"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        {/* Error Message */}
        {errorMessage && <p className="error-message">{errorMessage}</p>}

        {/* Register Button */}
        <button type="submit" className="register-btn">
          Register
        </button>

        {/* Clear Button */}
        <button type="button" className="clear-btn" onClick={handleClear}>
          Clear
        </button>
      </form>
    </div>
  );
};

export default Register;
