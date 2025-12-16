require("dotenv").config();
const express = require("express");
const cors = require("cors");
const { Pool } = require("pg");
const bcrypt = require("bcrypt");
const session = require("express-session");
const { faL } = require("@fortawesome/free-solid-svg-icons");
const saltRounds = 11;
const port = 5000;

const app = express();
app.use(
  cors({
    origin: "http://localhost:3000", // Frontend URL
    methods: ["GET", "POST"],
    credentials: true,
  })
);
app.use(express.json());

app.use(
  session({
    // Could be safer maybe improved in the future
    secret: "salainen-avain",
    resave: false,
    saveUninitialized: false,
    // secure: true when using https
    // maxAge = 1000*60*x = x min
    cookie: { secure: false, httpOnly: true, maxAge: 1000 * 60 * 60 },
  })
);

//Tarkistaa onko käyttäjä kirjautunut
const sessionAuth = (req, res, next) => {
  if (!req.session.asiakas) {
    return res.status(401).json({ error: "Unauthorized. Please login." });
  }
  next();
};

// https://node-postgres.com/features/connecting Tallennan itselle

const pool = new Pool({
  user: "postgres",
  host: "35.228.211.231",
  database: "postgres",
  password: "gudgAh-vobjy0-fiswif",
  port: 5432,
});

app.get("/questions", async (req, res) => {
  const { categoryids, difficultyid } = req.query;
  const categoryIds = categoryids.split(",").map(Number);

  try {
    // Kysymykset tietokannasta random järjestyksessä
    const questionsQuery = await pool.query(
      "SELECT * FROM questions WHERE categoryid = ANY($1) AND difficultyid = $2 ORDER BY RANDOM() LIMIT 10",
      [categoryIds, difficultyid]
    );
    const questions = questionsQuery.rows;

    // Oikeat että väärät vastaukset yhdessä vaihtoehdoissa
    const muokatutKysymykset = questions.map((kysymys) => {
      const vaihtoehdot = [
        kysymys.correct_answer,
        ...kysymys.incorrect_answers,
      ];
      return {
        ...kysymys,
        options: vaihtoehdot.sort(() => Math.random() - 0.5), // Sekoitetaan vaihtoehdot satunnaisesti, että oikea vastaus ei ole aina samassa paikassa
      };
    });

    res.json(muokatutKysymykset);
  } catch (err) {
    console.error("Virhe haettaessa kysymyksiä:", err);
    res.status(500).send("Tietokantavirhe");
  }
});

// Hakee kysymyksiä satunnaisessa järjestyksessä
app.get("/quickquestions", async (req, res) => {
  try {
    const questionsQuery = await pool.query(
      "SELECT * FROM quickquestions ORDER BY RANDOM() LIMIT 10"
    );
    const questions = questionsQuery.rows;

    for (let question of questions) {
      const optionsQuery = await pool.query(
        "SELECT id, option_text, is_correct FROM options WHERE question_id = $1",
        [question.id]
      );
      question.options = optionsQuery.rows;

      const correct = question.options.find((opt) => opt.is_correct);
      question.correct_answer = correct?.option_text;
    }

    res.json(questions);
  } catch (err) {
    console.error("Virhe haettaessa kysymyksiä:", err);
    res.status(500).send("tietokantavirhe");
  }
});

// ENDLESS MODE
//
app.get("/endlessquestions", async (req, res) => {
  try {
    const { amount = 1, questionCount = 0 } = req.query; // amount = fetch-määrä, questioncount laskee monesko kysymys menossa

    // todennäköisyydet kysymysten difficultyille
    let easyChance = Math.max(90 - questionCount, 0);
    let mediumChance = Math.max(10 + questionCount * 0.2, 0);
    let hardChance = Math.min(100, Math.max(0 + questionCount * 0.8));

    const totalChance = easyChance + mediumChance + hardChance;
    easyChance = (easyChance / totalChance) * 100;
    mediumChance = (mediumChance / totalChance) * 100;
    hardChance = (hardChance / totalChance) * 100;

    // difficulty "arvonta"
    const randomValue = Math.random() * 100;
    let difficulty = "easy";
    if (randomValue < easyChance) difficulty = "easy";
    else if (randomValue < easyChance + mediumChance) difficulty = "medium";
    else difficulty = "hard";

    // yksi random kysymys arvotulla vaikeudella
    const questionsQuery = await pool.query(
      "SELECT * FROM questions WHERE difficultyID = (SELECT difficultyID FROM difficulties WHERE difficulty = $1) ORDER BY RANDOM() LIMIT $2",
      [difficulty, amount]
    );
    const questions = questionsQuery.rows;

    res.json(questions);
  } catch (err) {
    console.error("Virhe haettaessa kysymyksiä:", err);
    res.status(500).send("tietokantavirhe");
  }
});

//LOGIN
// Tarkistaa onko annettua käyttäjätunnusta olemassa ja sopiiko se annettuun salasanaan
app.post("/userlogin", async (req, res) => {
  const userData = req.body;
  // SQL-kyselyt
  try {
    const Käyttäjätunnus = await pool.query(
      "SELECT * FROM users WHERE username = $1",
      [userData.username]
    );
    if (Käyttäjätunnus.rows.length === 0) {
      console.log("Käyttäjätunnusta ei ole olemassa");
      res.status(400).json({
        message: "Käyttäjätunnus tai salasana väärin",
      });
      return;
    }
    const Salasana = await pool.query(
      "SELECT password FROM users WHERE username = $1",
      [userData.username]
    );
    // Vertaa annettua salasanaa hajautettuun salasanaan tietokannassa
    const isMatch = await bcrypt.compare(
      userData.password,
      Salasana.rows[0].password
    );
    if (isMatch) {
      // Haetaan id tiedot
      const userInfo = await pool.query(
        "SELECT userid FROM users WHERE username = $1",
        [userData.username]
      );
      req.session.asiakas = userInfo.rows[0].userid;
      console.log("Kirjautuminen onnistui");
      res.status(200).json({
        message: "Kirjautuminen onnistui",
      });
    } else {
      console.log("Väärä salasana");
      res.status(400).json({
        message: "Käyttäjätunnus tai salasana väärin",
      });
      return;
    }
  } catch (err) {
    console.error("Virhe tietokannassa:", err);
  }
});

//REGISTER
//Tarkistaa onko käyttäjätunnus tai sähköposti käytössä, jos ei luo tunnnukset
app.post("/userregister", async (req, res) => {
  const userData = req.body;
  console.log("Received data");
  // Pävämäärä käyttäjän luomista varten
  const currentDate = new Date();
  const formattedDate = currentDate.toISOString().split("T")[0];
  // SQL-kyselyt
  try {
    //Luodaan eri suola jokaiselle käyttäjälle
    const salt = await bcrypt.genSalt(saltRounds);
    // Hajautetaan salasana
    const hash = await bcrypt.hash(userData.password, salt);
    const Käyttäjätunnus = await pool.query(
      "SELECT * FROM users WHERE username = $1",
      [userData.username]
    );
    if (Käyttäjätunnus.rows.length !== 0) {
      console.log("Käyttäjätunnus on jo olemassa");
      res.status(400).json({
        message: "Käyttäjätunnus on jo käytössä",
      });
      return;
    }
    const Sähköposti = await pool.query(
      "SELECT * FROM users WHERE email = $1",
      [userData.email]
    );
    if (Sähköposti.rows.length !== 0) {
      console.log("Sähköposti on jo käytössä");
      res.status(400).json({
        message: "Sähköposti on jo käytössä",
      });
      return;
    }
    const userInfo = await pool.query(
      "INSERT INTO users (username, password, email, create_date) VALUES ($1, $2, $3, $4) RETURNING userid",
      [userData.username, hash, userData.email, formattedDate]
    );
    req.session.asiakas = userInfo.rows[0].userid;
    console.log("Rekisteröinti onnistui");
    res.status(201).json({
      message: "Rekisteröinti onnistui",
    });
  } catch (err) {
    console.error("Virhe tietokannassa:", err);
  }
});

app.listen(port, () => {
  console.log(`http://localhost:${port}`);
});

// LEADERBOARD
// hakee pelaajien tuloksia tietokannasta
app.get("/leaderboard", sessionAuth, async (req, res) => {
  try {
    const userID = req.session.asiakas;

    // Fetch top leaderboard entries with pagination
    const leaderboardQuery = await pool.query(
      `SELECT 
        users.username, 
        quiz_scores.high_score,
        RANK() OVER (ORDER BY quiz_scores.high_score DESC) AS rank
      FROM quiz_scores
      JOIN users ON quiz_scores.userID = users.userID
      WHERE quiz_scores.categoryID = 1 AND quiz_scores.difficultyID = 5
      ORDER BY quiz_scores.high_score DESC`
    );

    const totalCountQuery = await pool.query(
      `SELECT COUNT(*) AS total FROM quiz_scores
       WHERE categoryID = 1 AND difficultyID = 5`
    );

    // Fetch logged-in user's rank and score
    const userRankQuery = await pool.query(
      `WITH RankedUsers AS (
          SELECT 
          users.userID,
            users.username, 
            quiz_scores.high_score,
            RANK() OVER (ORDER BY quiz_scores.high_score DESC) AS rank
          FROM quiz_scores
          JOIN users ON quiz_scores.userID = users.userID
          WHERE quiz_scores.categoryID = 1 AND quiz_scores.difficultyID = 5
        )
        SELECT * FROM RankedUsers WHERE userID = $1`,
      [userID]
    );

    res.json({
      leaderboard: leaderboardQuery.rows,
      user: userRankQuery.rows[0] || null,
      totalCount: parseInt(totalCountQuery.rows[0].total, 10),
    });
  } catch (err) {
    console.error("Virhe haettaessa tietoja:", err);
    res.status(500).send("tietokantavirhe");
  }
});

//HIGH-SCORE UPDATE
//quiz-tulosten päivitys tietokantaan
app.post("/update-highscore", sessionAuth, async (req, res) => {
  try {
    const { categoryID, difficultyID, newScore } = req.body;
    const userID = req.session.asiakas;

    const currentScoreQuery = await pool.query(
      `SELECT high_score FROM quiz_scores 
       WHERE userID = $1 AND categoryID = $2 AND difficultyID = $3`,
      [userID, categoryID, difficultyID]
    );

    let currentHighScore;
    if (currentScoreQuery.rows.length > 0) {
      currentHighScore = currentScoreQuery.rows[0].high_score;

      // jos uusi tulos on parempi niin päivitä
      if (newScore > currentHighScore) {
        await pool.query(
          `UPDATE quiz_scores SET high_score = $1 
           WHERE userID = $2 AND categoryID = $3 AND difficultyID = $4`,
          [newScore, userID, categoryID, difficultyID]
        );
        return res.json({
          success: true,
          message: "High score updated",
          isNewHighScore: true,
          theHighScore: newScore,
        });
      } else {
        return res.json({
          success: false,
          message: `Current high score is ${currentHighScore}`,
          isNewHighScore: false,
          theHighScore: currentHighScore,
        });
      }
    } else {
      await pool.query(
        `INSERT INTO quiz_scores (userID, categoryID, difficultyID, high_score) 
         VALUES ($1, $2, $3, $4)`,
        [userID, categoryID, difficultyID, newScore]
      );
      return res.json({
        success: true,
        message: "High score saved",
        isNewHighScore: true,
        theHighScore: newScore,
      });
    }
  } catch (err) {
    console.error("virhe tuloksen päivityksessä", err);
    res
      .status(500)
      .send({ success: false, message: "error score-tallennuksessa" });
  }
});

app.post("/update-total-quizzes-taken", async (req, res) => {
  try {
    await pool.query(
      "UPDATE users SET total_quiz_count = total_quiz_count + 1 WHERE userid = $1",
      [req.session.asiakas]
    );
  } catch (err) {
    console.error("virhe tehtyjen visojen määrän päivityksessä", err);
    res
      .status(500)
      .send({ success: false, message: "error total_quiz-tallennuksessa" });
  }
});

app.get("/profile", sessionAuth, async (req, res) => {
  try {
    // haetaan profiilitiedot
    const profileQuery = await pool.query(
      "SELECT users.username, users.email, users.total_quiz_count, quiz_scores.high_score FROM users LEFT JOIN quiz_scores ON users.userid=quiz_scores.userid WHERE users.userid = $1",
      [req.session.asiakas]
    );
    const profileInfo = profileQuery.rows[0];
    res.json(profileInfo);
  } catch (err) {
    console.error("Virhe haettaessa tietoja:", err);
    res.status(500).send("tietokantavirhe");
  }
});

app.post("/logout", sessionAuth, async (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      return res.status(500).json({ message: "Logout failed" });
    }
    res.clearCookie("connect.sid");
    res.json({ message: "Logged out" });
  });
});

app.get("/check-login", (req, res) => {
  if (req.session.asiakas) {
    res.json({ isLoggedIn: true });
  } else {
    res.json({ isLoggedIn: false });
  }
});

//Whenever called refresh the timer to keep active users logged in
app.post("/active", sessionAuth, async (req, res) => {
  if (req.session.asiakas) {
    const id = req.session.asiakas; // Store user ID before destroying session

    // Recreate a new session after destroying the old one
    req.session.regenerate((err) => {
      if (err) {
        return res.status(500).json({ message: "Session regeneration failed" });
      }
      req.session.asiakas = id; // Restore user ID
      req.session.cookie.maxAge = 1000 * 60 * 60; // Keep logged in for 1000 * 60 * x, where x min
      return res.json({ status: "Session refreshed, maxAge reset" });
    });
  } else {
    return res.status(401).json({ status: "Session expired" });
  }
});
