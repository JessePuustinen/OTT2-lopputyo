//Whenever called resets the automatic logout timer to given value
export const sRefresh = async () => {
  try {
    const response = await fetch("http://localhost:5000/active", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      credentials: "include",
    });

    const data = await response.json();
    return {
      success: data.success,
      message: data.message,
    };
  } catch {}
};
