import React, { useEffect, useState } from "react";
import "../styles/Leaderboard.css";

const Leaderboard = () => {
  const [players, setPlayers] = useState([]); // State to store leaderboard data
  const [user, setUser] = useState(null);
  const [currentPage, setCurrentPage] = useState(1); // Start from page 1
  const pageSize = 10;
  const totalPages = Math.ceil(players.length / pageSize); // Calculate total pages

  useEffect(() => {
    fetchLeaderboard();
  }, []);

  const fetchLeaderboard = async () => {
    try {
      const response = await fetch(`http://localhost:5000/leaderboard`, {
        credentials: "include",
      });
      const result = await response.json();

      if (result.leaderboard && Array.isArray(result.leaderboard)) {
        setPlayers(result.leaderboard);
        setUser(result.user || null);
        console.log("Fetched leaderboard data successfully");
      } else {
        console.error("Invalid data structure:", result);
      }
    } catch (error) {
      console.error("Error fetching leaderboard:", error);
    }
  };

  // 10 players for the each page
  const paginatedPlayers = players.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  return (
    <div className="leaderboard-container">
      <h1>Leaderboard</h1>

      <div className="leaderboard-list">
        {paginatedPlayers.length > 0 ? (
          paginatedPlayers.map((player, index) => (
            <div
              key={index}
              className={`leaderboard-item ${
                user && user.username === player.username ? "highlight" : ""
              }`}
            >
              <span className="rank">#{player.rank}</span>
              <span className="username">{player.username}</span>
              <span className="high_score">{player.high_score} pts</span>
            </div>
          ))
        ) : (
          <p className="no-data">No leaderboard data available.</p>
        )}
        {/* Logged-in User's Rank Section */}
        {user && (
          <>
            <h3 className="your-rank-header">Your Rank</h3>
            <div className="leaderboard-item highlight">
              <span className="rank">#{user.rank}</span>
              <span className="username">{user.username}</span>
              <span className="high_score">{user.high_score} pts</span>
            </div>
          </>
        )}
      </div>

      {/* Pagination Controls */}
      <div className="pagination-controls">
        <button
          onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
          disabled={currentPage === 1}
        >
          Previous
        </button>
        <span>
          Page {currentPage} of {totalPages}
        </span>
        <button
          onClick={() =>
            setCurrentPage((prev) => Math.min(prev + 1, totalPages))
          }
          disabled={currentPage === totalPages}
        >
          Next
        </button>
      </div>
    </div>
  );
};

export default Leaderboard;
