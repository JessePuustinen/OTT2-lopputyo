import "../styles/Profile.css";
import { useEffect, useState } from "react";

const Profile = () => {
  const [nimi, setNimi] = useState("");
  const [email, setEmail] = useState("");
  const [visaMäärä, setVisaMäärä] = useState("");
  const [endlessTulos, setEndlessTulos] = useState("");
  const [logoutSuccessful, setLogoutSuccessful] = useState(false);

  useEffect(() => {
    fetch("http://localhost:5000/profile", {
      credentials: "include",
    })
      .then((res) => res.json())
      .then((data) => {
        if (data) {
          setNimi(data.username);
          setEmail(data.email);
          setVisaMäärä(data.total_quiz_count);
          if (data.high_score !== null) {
            setEndlessTulos(data.high_score);
          } else {
            setEndlessTulos("0");
          }
        }
      });
  }, []);

  const quizStats = {
    name: nimi,
    email: email,
    totalQuizzes: visaMäärä,
    endlessHighScore: endlessTulos,
  };

  const handleLogout = async () => {
    const response = await fetch("http://localhost:5000/logout", {
      method: "POST",
      credentials: "include",
    });

    const data = await response.json();

    if (data.message) {
      localStorage.setItem("login", JSON.stringify(false));
      setLogoutSuccessful(true);
    } else {
      alert("Et ole kirjautunut sisään");
    }
    return {
      success: data.success,
      message: data.message,
    };
  };

  return (
    <div className="profile-container">
      {logoutSuccessful && (
        <div className={`logout-popup ${logoutSuccessful ? "show" : "hide"}`}>
          <div className="logout-box">
            <h2>Logged out successfully</h2>
            <div className="ok-buttons">
              <button
                onClick={() => window.location.replace("/")}
                className="loggedout-btn"
              >
                OK
              </button>
            </div>
          </div>
        </div>
      )}
      <h1 className="profile-title">Welcome, {quizStats.name}!</h1>{" "}
      {/* Title moved outside */}
      <div className="profile-form">
        <p>
          <strong>Email:</strong> {quizStats.email}
        </p>
        <p>
          <strong>Total Quizzes Taken:</strong> {quizStats.totalQuizzes}
        </p>
        <p>
          <strong>Endless High Score:</strong> {quizStats.endlessHighScore}
        </p>
        <button
          type="button"
          className="profile-btn logout-btn"
          onClick={handleLogout}
        >
          Log out
        </button>
      </div>
    </div>
  );
};

export default Profile;
