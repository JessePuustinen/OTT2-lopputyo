// Categories.js
import React, { useState } from "react";
import { Link } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  
  faMusic,
  faFilm,
  faEarthAmericas,
  faGamepad,
  faHippo,
  faVolleyball,
} from "@fortawesome/free-solid-svg-icons";
import "../styles/Categories.css";
import { totalQuizCountAddOne } from "../utils/totalQuizHandling";
import { sRefresh } from "../utils/sessionRefresh";
import clickSound from "../audio/OTT2-click.mp3";

// HTML-merkkientiteettien muuttaminen luettaviksi
const decodeHTML = (text) => {
  const parser = new DOMParser();
  const decodedString = parser.parseFromString(text, "text/html").body
    .textContent;
  return decodedString;
};

const Categories = () => {
  const [selectedCategories, setSelectedCategories] = useState([]);
  const [selectedDifficulty, setSelectedDifficulty] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [QuestionIndex, setQuestionIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [quizStarted, setQuizStarted] = useState(false);
  const [noQuestionsFound, setNoQuestionsFound] = useState(false);
  const [selectedOption, setSelectedOption] = useState(null);
  const [showResults, setShowResults] = useState(false);
  const [answers, setAnswers] = useState([]);

  const handleCategoryClick = (categoryId) => {
    setSelectedCategories((tulos) =>
      tulos.includes(categoryId)
        ? tulos.filter((id) => id !== categoryId)
        : [...tulos, categoryId]
    );
    setNoQuestionsFound(false);
  };

  const handleDifficultyClick = (difficultyId) => {
    setSelectedDifficulty(difficultyId);
    setNoQuestionsFound(false);
  };

  const startQuiz = async () => {
    if (selectedCategories.length > 0 && selectedDifficulty) {
      try {
        const response = await fetch(
          `http://localhost:5000/questions?categoryids=${selectedCategories.join(
            ","
          )}&difficultyid=${selectedDifficulty}`
        );
        const data = await response.json();

        if (data.length === 0) {
          setNoQuestionsFound(true);
          setQuizStarted(false);
        } else {
          setQuestions(data);
          sRefresh();
          setQuizStarted(true);
          setNoQuestionsFound(false);
        }
      } catch (error) {
        console.error("Problem fetching the questions:", error);
        setNoQuestionsFound(true);
      }
    } else {
      alert("Choose at least one category and difficulty");
    }
  };

  const optionClick = (option) => {
    const audio = new Audio(clickSound);
    audio.play();
    setSelectedOption(option);
    const currentQuestion = questions[QuestionIndex];
    const isCorrect = option === currentQuestion.correct_answer;

    if (isCorrect) setScore((tulos) => tulos + 1);

    setAnswers((tulos) => [
      ...tulos,
      {
        question: currentQuestion.question,
        selected: option,
        correct: currentQuestion.correct_answer,
      },
    ]);

    setTimeout(() => {
      if (QuestionIndex < questions.length - 1) {
        setQuestionIndex(QuestionIndex + 1);
        setSelectedOption(null);
      } else {
        totalQuizCountAddOne();
        setShowResults(true);
      }
    }, 100); // Voi vaihtaa viiveen pituuden kysymysten välillä
  };

  if (quizStarted && !showResults) {
    const currentQuestion = questions[QuestionIndex];
    return (
      <div className="quickquiz-container">
        <h1>Categories Quiz</h1>
        <div className="quiz-content">
          <span className="question-progress">
            {QuestionIndex + 1} / {questions.length}
          </span>
          <h2>{decodeHTML(currentQuestion.question)}</h2>
          <div className="options">
            {currentQuestion.options.slice(0, 2).map((option, index) => (
              <button
                key={index}
                className={`option-button ${
                  selectedOption === option ? "selected" : ""
                }`}
                onClick={() => optionClick(option)}
              >
                {decodeHTML(option)}
              </button>
            ))}
            <div className="bottom-row">
              {currentQuestion.options.slice(2, 4).map((option, index) => (
                <button
                  key={index}
                  className={`option-button ${
                    selectedOption === option ? "selected" : ""
                  }`}
                  onClick={() => optionClick(option)}
                >
                  {decodeHTML(option)}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (showResults) {
    return (
      <div className="quickquiz-container">
        <div className={`results-popup ${showResults ? "show" : "hide"}`}>
          <div className="results-box">
            <h2>Quiz Finished</h2>
            <h2 className="score-line">
              You got {score} / {questions.length} correct
            </h2>

            <div className="results-list">
              {answers.map((answer, index) => (
                <div key={index} className="result-item">
                  <p>
                    <strong>Q:</strong> {decodeHTML(answer.question)}
                  </p>
                  <p>
                    <strong>Your answer:</strong>{" "}
                    <span
                      className={
                        answer.selected === answer.correct ? "correct" : "wrong"
                      }
                    >
                      {decodeHTML(answer.selected)}
                    </span>
                  </p>
                  {answer.selected !== answer.correct && (
                    <p>
                      <strong>Correct answer:</strong>{" "}
                      <span className="correct">
                        {decodeHTML(answer.correct)}
                      </span>
                    </p>
                  )}
                </div>
              ))}
            </div>

            <div className="result-buttons">
              <button
                onClick={() => window.location.reload()}
                className="start-button"
              >
                Try Again
              </button>
              <Link to="/" className="start-button">
                Home
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="quickquiz-container">
      <h1>Select a Category and Difficulty</h1>
      <div className="quiz-selection">
        <div className="row">
          <div
            className={`container ${
              selectedCategories.includes(21) ? "selected" : ""
            }`} // 21 urheilu
            onClick={() => handleCategoryClick(21)}
          >
            <h2>
              <FontAwesomeIcon icon={faVolleyball} className="category-icon" /> Sports
            </h2>
          </div>
          <div
            className={`container ${
              selectedCategories.includes(12) ? "selected" : ""
            }`} // 12 musiikki
            onClick={() => handleCategoryClick(12)}
          >
            <h2>
              <FontAwesomeIcon icon={faMusic} className="category-icon" /> Music
            </h2>
          </div>
        </div>

        <div className="row">
          <div
            className={`container ${
              selectedCategories.includes(11) ? "selected" : ""
            }`} // 11 elokuvat
            onClick={() => handleCategoryClick(11)}
          >
            <h2>
              <FontAwesomeIcon icon={faFilm} className="category-icon" /> Movies
            </h2>
          </div>
          <div
            className={`container ${
              selectedCategories.includes(22) ? "selected" : ""
            }`} // 22 maantieto
            onClick={() => handleCategoryClick(22)}
          >
            <h2>
              <FontAwesomeIcon
                icon={faEarthAmericas}
                className="category-icon"
              />{" "}
              Geography
            </h2>
          </div>
        </div>

        <div className="row">
          <div
            className={`container ${
              selectedCategories.includes(15) ? "selected" : ""
            }`} // 15 videopelit
            onClick={() => handleCategoryClick(15)}
          >
            <h2>
              <FontAwesomeIcon icon={faGamepad} className="category-icon" />{" "}
              Video games
            </h2>
          </div>
          <div
            className={`container ${
              selectedCategories.includes(27) ? "selected" : ""
            }`} // 27 eläimet
            onClick={() => handleCategoryClick(27)}
          >
            <h2>
              <FontAwesomeIcon icon={faHippo} className="category-icon" />{" "}
              Animals
            </h2>
          </div>
        </div>

        <div className="row">
          <div
            className={`container ${
              selectedDifficulty === 1 ? "selected" : ""
            }`} // helppo
            onClick={() => handleDifficultyClick(1)}
          >
            <h2>Easy</h2>
          </div>
          <div
            className={`container ${
              selectedDifficulty === 2 ? "selected" : ""
            }`} // keskitaso
            onClick={() => handleDifficultyClick(2)}
          >
            <h2>Medium</h2>
          </div>
          <div
            className={`container ${
              selectedDifficulty === 3 ? "selected" : ""
            }`} // vaikea
            onClick={() => handleDifficultyClick(3)}
          >
            <h2>Hard</h2>
          </div>
        </div>

        {noQuestionsFound && (
          <p className="no-questions">
            Can't find questions from selected category/categories
          </p>
        )}

        <div className="backstart-buttons">
          <Link className="back-button" to="/">
            Back
          </Link>
          <button className="start-button" onClick={startQuiz}>
            Start Quiz
          </button>
        </div>
      </div>
    </div>
  );
};

export default Categories;
