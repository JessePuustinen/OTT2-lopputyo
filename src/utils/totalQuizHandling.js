export const totalQuizCountAddOne = async () => {
  try {
    const response = await fetch(
      "http://localhost:5000/update-total-quizzes-taken",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
      }
    );

    const data = await response.json();
    return {
      success: data.success,
      message: data.message,
    };
  } catch (error) {
    console.error("Total quiz update error: ", error);
  }
};
