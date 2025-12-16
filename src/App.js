import { Routes, Route } from "react-router-dom"; // Import Routes and Route from react-router-dom
import NavBar from "./components/NavBar"; // Import your NavBar component
import Menu from "./pages/Menu"; // Assuming your homepage component
import Categories from "./pages/Categories"; // Import the Categories page
import QuickQuiz from "./pages/QuickQuiz"; // Import the QuickQuiz page
import Login from "./pages/Login"; // Import the Login page
import Register from "./pages/Register"; // Import the Register page
import Endless from "./pages/Endless"; // Import the Endless page
import Profile from "./pages/Profile"; // Import the Profile page
import Leaderboard from "./pages/Leaderboard"; // Import the Leaderboard page

const App = () => {
  return (
    <div className="app">
      {/* Navbar */}
      <NavBar />
      <meta
        name="viewport"
        content="width=device-width, initial-scale=1.0"
      ></meta>
      {/* Main Content */}
      <div className="main-content">
        {/* Define Routes */}
        <Routes>
          {/* Route for the Home page */}
          <Route path="/" element={<Menu />} />

          {/* Route for the Categories page */}
          <Route path="/categories" element={<Categories />} />

          {/* Route for the Quick Quiz page */}
          <Route path="/quickquiz" element={<QuickQuiz />} />

          {/* Route for the Login page */}
          <Route path="/login" element={<Login />} />

          {/* Route for the Register page */}
          <Route path="/register" element={<Register />} />

          {/* Route for the Endless page */}
          <Route path="/endless" element={<Endless />} />

          {/* Route for the profile page */}
          <Route path="/profile" element={<Profile />} />

          {/* Route for the leaderboard page */}
          <Route path="/leaderboard" element={<Leaderboard />} />
        </Routes>
      </div>
    </div>
  );
};

export default App;
