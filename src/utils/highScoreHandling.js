// funktio quiz-tulosten tallentamista varten. ID:t ja tulos parametreina
export const saveHighScore = async (categoryID, difficultyID, newScore) => {
  try {
    const response = await fetch("http://localhost:5000/update-highscore", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        categoryID,
        difficultyID,
        newScore,
      }),
      credentials: "include",
    });

    const data = await response.json();
    return {
      success: data.success,
      message: data.message,
      isNewHighScore: data.success && data.message === "High score updated!",
      theHighScore: data.theHighScore,
    };
  } catch (error) {
    console.error("Score save error: ", error);
  }
};
