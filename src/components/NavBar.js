import { Link } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faUser, faBars } from "@fortawesome/free-solid-svg-icons"; // Import the user icon
import { faSquarePollHorizontal } from "@fortawesome/free-solid-svg-icons"; // Example icon
import "../styles/NavBar.css";
import { useCallback, useEffect, useState } from "react";

const NavBar = () => {
  // Hamburger menu
  const [showNav, setShowNav] = useState(false);
  const [expSession, setExpSession] = useState(false);

  // Boolean for navbar items if logged in
  const isLoggedIn = JSON.parse(localStorage.getItem("login")) ? true : false;

  const checkSession = useCallback(() => {
    fetch("http://localhost:5000/check-login", {
      credentials: "include",
    })
      .then((response) => response.json())
      .then((data) => {
        if (!data.isLoggedIn && isLoggedIn) {
          localStorage.setItem("login", JSON.stringify(false));
          setExpSession(true);
        }
      })
      .catch((error) => console.error("Error checking session:", error));
  }, [isLoggedIn]); // This ensures the function is stable across renders

  useEffect(() => {
    // Interval how often login status is checked every x seconds (x*1000)
    const intervalId = setInterval(checkSession, 30 * 1000);

    // Cleanup the interval when the component unmounts
    return () => {
      clearInterval(intervalId);
    };
  }, [checkSession]); // The empty array ensures this effect runs only once (component mounts)

  // Function to toggle the hamburger menu
  const toggleNavItems = () => {
    setShowNav(!showNav);
  };

  // Navbar items for logged out users
  const navLoggedOut = [
    { name: "HOME", path: "/" },
    { name: "LOGIN", path: "/login" },
    { name: "REGISTER", path: "/register" },
  ];

  // Navbar items for logged in users
  const navLoggedIn = [
    { name: "HOME", path: "/" },
    { name: "LEADERBOARD", path: "/leaderboard" },
    {
      name: <FontAwesomeIcon icon={faUser} size="lg" />,
      path: "/profile",
    },
  ];

  // Selects which navbar items to show based on the user's login status
  const navBarData = isLoggedIn ? navLoggedIn : navLoggedOut;

  // Test all nav items together
  // const navBarData = navLoggedIn.concat(navLoggedOut);

  return (
    <div className="navbar">
      {expSession && (
        <div className={`exp-popup ${expSession ? "show" : "hide"}`}>
          <div className="exp-box">
            <h2> Session expired, you have been logged out.</h2>
            <div className="ok-buttons">
              <button
                onClick={() => window.location.replace("/login")}
                className="exp-btn"
              >
                OK
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="logo">
        <FontAwesomeIcon
          icon={faSquarePollHorizontal}
          size="2x"
          className="logo-icon"
        />
        <div className="sitename">TRIVIA</div>
      </div>
      <div className="menu-icon" onClick={toggleNavItems}>
        <FontAwesomeIcon icon={faBars} size="2x" />
      </div>
      <div className={`nav-links ${showNav && "active"}`}>
        <ul>
          {navBarData.map((item, index) => {
            return (
              <Link key={index} to={item.path} className="nav-link">
                {item.name}
              </Link>
            );
          })}
        </ul>
      </div>
    </div>
  );
};

export default NavBar;
