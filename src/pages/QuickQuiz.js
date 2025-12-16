import React, { useState, useEffect } from "react";
import "../styles/QuizBase.css";
import { Link } from "react-router-dom";
import { totalQuizCountAddOne } from "../utils/totalQuizHandling";
import { sRefresh } from "../utils/sessionRefresh";
import clickSound from "../audio/OTT2-click.mp3";

const QuickQuiz = () => {
  const [questions, setQuestions] = useState([]);
  const [QuestionIndex, setQuestionIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState(null);
  const [quizStarted, setQuizStarted] = useState(false);
  const [score, setScore] = useState(0);
  const [showResults, setShowResults] = useState(false);
  const [answers, setAnswers] = useState([]);
  const [Lataa, setLataa] = useState(true);
  const [shuffledOptions, setShuffledOptions] = useState([]);

  useEffect(() => {
    fetch("http://localhost:5000/quickquestions")
      .then((res) => res.json())
      .then((data) => {
        setQuestions(data);
        setLataa(false);
      })
      .catch((error) => {
        console.error("Virhe kysymysten hakemisessa:", error);
        setLataa(false);
      });
  }, []);

  const shuffleOptions = (question) => {
    if (!question) return [];
    
    
    const allOptions = question.options.map(option => option.option_text);
    return [...allOptions].sort(() => Math.random() - 0.5);
  };

  useEffect(() => {
    if (questions.length > 0 && QuestionIndex < questions.length) {
      setShuffledOptions(shuffleOptions(questions[QuestionIndex]));
    }
  }, [questions, QuestionIndex]);

  const StartQuiz = () => {
    sRefresh();
    setQuizStarted(true);
  };

  const OptionClick = (option) => {
    const audio = new Audio(clickSound);
    audio.play();
    const currentQuestion = questions[QuestionIndex];
    const isCorrect = option === currentQuestion.correct_answer;
    if (isCorrect) setScore((tulos) => tulos + 1);

    setAnswers((tulos) => [
      ...tulos,
      {
        question: currentQuestion.question_text,
        selected: option,
        correct: currentQuestion.correct_answer,
      },
    ]);

    setSelectedOption(option);

    setTimeout(() => {
      if (QuestionIndex < questions.length - 1) {
        setQuestionIndex(QuestionIndex + 1);
        setSelectedOption(null);
      } else {
        totalQuizCountAddOne();
        setShowResults(true);
      }
    }, 100); // Viive kysymysten välissä
  };

  // varmistaa, että ei näy oudated state kun menee kysymyksiin
  if (Lataa) {
    return (
      <div className="quickquiz-container">
        <p>:D</p>
      </div>
    );
  }

  return (
    <div className="quickquiz-container">
      {showResults && (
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

      {/* Otsikko */}
      <h1>Quick Quiz</h1>

      <div className="quiz-content">
        {/* Kysymysten etenemis numero näkyviin visan alotettua*/}
        {quizStarted && (
          <span className="question-progress">
            {QuestionIndex + 1} / {questions.length}
          </span>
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
        ) : (
          <>
          {/* Näytetään nykyinen kysymys */}
            <h2>{questions[QuestionIndex]?.question_text}</h2>
            <div className="options">
              {/* Ensimmäiset kaksi vaihtoehtoa */}
              {shuffledOptions.slice(0, 2).map((option, index) => (
                <button
                  key={index}
                  className={`option-button ${
                    selectedOption === option ? "selected" : ""
                  }`}
                  onClick={() => OptionClick(option)}
                >
                  {option}
                </button>
              ))}

             {/* Toiset kaksi vaihtoehtoa */}
              <div className="bottom-row">
                {shuffledOptions.slice(2, 4).map((option, index) => (
                  <button
                    key={index + 2}
                    className={`option-button ${
                      selectedOption === option ? "selected" : ""
                    }`}
                    onClick={() => OptionClick(option)}
                  >
                    {option}
                  </button>
                ))}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default QuickQuiz;