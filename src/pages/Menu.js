// Menu.js
import React from "react";
import { Link } from "react-router-dom"; // Import Link for routing
import "../styles/Menu.css"; // Import styles for the menu

const Menu = () => {
  return (
    <div className="menu">
      {/* Welcome text */}
      <h1>Select a game mode</h1>

      {/* Containers */}
      <div className="containers">
        {/* First Container with Link to Quick Quiz */}
        <Link to="/quickquiz" className="container-link">
          <div className="container">
            <h2>Quick Quiz</h2>
            <p>10 random questions</p>
          </div>
        </Link>

        {/* Second Container with Link to Categories */}
        <Link to="/categories" className="container-link">
          <div className="container">
            <h2>Category Based Quiz</h2>
            <p>Choose between categories</p>
          </div>
        </Link>

        {/* Third Container with Link to Categories */}
        <Link to="/endless" className="container-link">
          <div className="container">
            <h2>Endless Quiz</h2>
            <p>Play until you answer incorrectly</p>
          </div>
        </Link>
      </div>
    </div>
  );
};

export default Menu;
