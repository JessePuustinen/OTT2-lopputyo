import React, { useState, useEffect } from "react";
import "../styles/QuizBase.css";
import { Link } from "react-router-dom";
import { saveHighScore } from "../utils/highScoreHandling";
import { totalQuizCountAddOne } from "../utils/totalQuizHandling.js";
import { sRefresh } from "../utils/sessionRefresh.js";
import correctSound from "../audio/OTT2-correct-answer.mp3";
import incorrectSound from "../audio/OTT2-incorrect-answer.mp3";

const Endless = () => {
  // Tyhjä taulukko kysymyksille
  const [questions, setQuestions] = useState([]);
  const [questionCount, setQuestionCount] = useState(0);
  const [selectedOption, setSelectedOption] = useState(null);
  const [shuffledOptions, setShuffledOptions] = useState([]);
  const [quizStarted, setQuizStarted] = useState(false);
  const [answerStatus, setAnswerStatus] = useState(null);
  const [showResults, setShowResults] = useState(false);
  const [answers, setAnswers] = useState([]);

  useEffect(() => {
    fetch("http://localhost:5000/endlessquestions", { credentials: "include" })
      .then((res) => res.json())
      .then((data) => {
        if (data.length > 0) {
          const newQuestion = data[0];
          setQuestions([newQuestion]);
          shuffleOptions(newQuestion);
        }
      })
      .catch((error) => console.error("Virhe kysymysten hakemisessa:", error));
  }, []);

  const fetchOneQuestion = async () => {
    try {
      console.log("Here: ", questionCount);
      const res = await fetch(
        `http://localhost:5000/endlessquestions?amount=1&questionCount=${questionCount}`,
        {
          credentials: "include",
        }
      );
      const data = await res.json();
      if (data.length > 0) {
        const newQuestion = data[0];
        setQuestions([newQuestion]);
        shuffleOptions(newQuestion);
      } else {
        alert("Ei kysymyksiä");
        setQuizStarted(false);
      }
    } catch (error) {
      console.error("Virhe kysymyksen haussa", error);
    }
  };
 // vastausten järjestyksen sekoitus
  const shuffleOptions = (question) => {
    const shuffled = [...question.incorrect_answers, question.correct_answer]
      .map((option) => decodeHTML(option))
      .sort(() => Math.random() - 0.5);
    setShuffledOptions(shuffled);
  };

  const StartQuiz = () => {
    sRefresh();
    setQuizStarted(true);
    setAnswers([]); 
    fetchOneQuestion();
  };

  const OptionClick = (option) => {
    setSelectedOption(option);
    const currentQuestion = questions[0];
    // check onko oikea vastaus
    const isCorrect = option === decodeHTML(currentQuestion.correct_answer);
    setAnswerStatus(isCorrect ? "correct" : "wrong");

    
    setAnswers(prev => [
      ...prev,
      {
        question: decodeHTML(currentQuestion.question),
        selected: option,
        correct: decodeHTML(currentQuestion.correct_answer)
      }
    ]);

    const audio = new Audio(isCorrect ? correctSound : incorrectSound);
    audio.play();

    setTimeout(() => {
      setSelectedOption(null);
      setAnswerStatus(null);

      if (isCorrect) {
        setQuestionCount((prev) => prev + 1);
        fetchOneQuestion();
      } else {
        totalQuizCountAddOne();
        // UserID muuttettava, kunhan kirjautumissysteemi on toimiva
        saveHighScore(1, 5, questionCount) // #1 on cat, #2 on difficulty, #3 on score
          .then((result) => {
            console.log("Result from saveHighScore:", result);
            setShowResults(true); 
          })
          .catch((error) => {
            console.error("Error saving high score:", error);
            alert("There was an error while saving your score.");
          });
      }
    }, 1000); // delayt voi muuttaa
  }; 

  // html merkkientiteettien muuttaminen luettaviksi
  const decodeHTML = (text) => {
    const parser = new DOMParser();
    const decodedString = parser.parseFromString(text, "text/html").body
      .textContent;
    return decodedString;
  };

  return (
    <div className="quickquiz-container">
      {/* Otsikko */}
      <h1>Endless Quiz</h1>

      <div className="quiz-content">
        {/* Kysymysten etenemis numero näkyviin visan alotettua*/}
        {quizStarted && (
          <span className="question-progress">Points: {questionCount}</span>
        )}

        {/* Jos visa ei olla aloitettu. Näytä aloitusnappi */}
        {!quizStarted ? (
          <div className="backstart-buttons">
            <Link className="back-button" to="/">
              Back
            </Link>
            <button className="start-button" onClick={StartQuiz}>
              Start Quiz
            </button>
          </div>
        ) : questions.length > 0 ? (
          <>
            {/* Näytetään nykyinen kysymys */}
            <h2>{decodeHTML(questions[0].question)}</h2>
            <div className="options">
              {shuffledOptions.map((option, index) => (
                <button
                  key={index}
                  className={`option-button ${
                    selectedOption === option
                      ? answerStatus === "correct"
                        ? "correct"
                        : "wrong"
                      : ""
                  }`}
                  onClick={() => OptionClick(option)}
                >
                  {option}
                </button>
              ))}
            </div>
          </>
        ) : (
          // Latausteksti
          <p>Loading question...</p>
        )}
      </div>

      {showResults && (
        <div className={`results-popup ${showResults ? "show" : "hide"}`}>
          <div className="results-box">
            <h2>Quiz Finished</h2>
            <h2 className="score-line">
              You got {questionCount} correct answers
            </h2>
            <div className="results-list">
              {answers.map((answer, index) => (
                <div key={index} className="result-item">
                  <p>
                    <strong>Q:</strong> {answer.question}
                  </p>
                  <p>
                    <strong>Your answer:</strong>{" "}
                    <span
                      className={
                        answer.selected === answer.correct ? "correct" : "wrong"
                      }
                    >
                      {answer.selected}
                    </span>
                  </p>
                  {answer.selected !== answer.correct && (
                    <p>
                      <strong>Correct answer:</strong>{" "}
                      <span className="correct">{answer.correct}</span>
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
      )}
    </div>
  );
};

export default Endless;
