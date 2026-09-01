import { QuizApi } from "./api/QuizApi.js";
import { QuizService } from "./services/QuizService.js";
import { QuizGame } from "./services/QuizGame.js";
import { QuizTimer } from "./services/QuizTimer.js";
import { QuizUI } from "./ui/QuizUI.js";
import { decodeHTML } from "./utils/helpers.js";

document.addEventListener("DOMContentLoaded", async () => {
  const api = new QuizApi();
  const quizService = new QuizService(api);
  const game = new QuizGame();

  const ui = new QuizUI();

  const timer = new QuizTimer({
    onTick: remainingSeconds => {
      ui.updateTimer(remainingSeconds);
    },

    onTimeUp: () => {
      handleTimeOut();
    }
  });

  ui.updateScores(
    game.score,
    game.highScore
  );

  try {
    const categories =
      await quizService.getCategories();

    ui.initCategories(categories);
  } catch (error) {
    console.error(error);

    ui.showError(
      "Failed to load quiz categories."
    );
  }

  ui.elements.startButton.addEventListener(
    "click",
    startQuiz
  );

  async function startQuiz() {
    const {
      category,
      amount,
      difficulty
    } = ui.getQuizSetupValues();

    if (!amount || amount < 1) {
      ui.showError(
        "Please enter a valid number of questions."
      );

      return;
    }

    try {
      const quiz =
        await quizService.createQuizFromApi({
          amount,
          category,
          difficulty
        });

      if (quiz.totalQuestions === 0) {
        ui.showError(
          "No questions were found."
        );

        return;
      }

      game.setQuiz(quiz);

      ui.toggleScreens(true);

      playRound();
    } catch (error) {
      console.error(error);

      ui.showError(
        "Failed to start the quiz. Please try again."
      );
    }
  }

  function playRound() {
    if (game.isGameOver()) {
      finishGame();
      return;
    }

    const currentQuestion =
      game.getCurrentQuestion();

    ui.updateProgress(
      game.questionIndex,
      game.getTotalQuestions()
    );

    ui.updateScores(
      game.score,
      game.highScore
    );

    ui.renderQuestion(
      currentQuestion,
      handleUserAnswer
    );

    const selectedDifficulty =
      ui.elements.difficultySelect.value ||
      currentQuestion.difficulty;

    const duration =
      QuizTimer.getDurationByDifficulty(
        selectedDifficulty
      );

    timer.start(duration);
  }

  function handleUserAnswer(
    selectedButton,
    selectedAnswer,
    correctAnswer
  ) {
    timer.pause();

    const isCorrect =
      decodeHTML(selectedAnswer) ===
      decodeHTML(correctAnswer);

    const pointsEarned =
      game.handleAnswerValidation(
        isCorrect
      );

    ui.showResultFeedback(
      selectedButton,
      isCorrect,
      correctAnswer,
      pointsEarned
    );

    ui.updateScores(
      game.score,
      game.highScore
    );

    setTimeout(() => {
      game.nextQuestion();
      playRound();
    }, 3000);
  }

  function handleTimeOut() {
    const currentQuestion =
      game.getCurrentQuestion();

    if (!currentQuestion) {
      return;
    }

    game.handleAnswerValidation(false);

    ui.showTimeoutFeedback(
      currentQuestion.correctAnswer
    );

    ui.updateScores(
      game.score,
      game.highScore
    );

    setTimeout(() => {
      game.nextQuestion();
      playRound();
    }, 3000);
  }

  function finishGame() {
    timer.cleanup();

    game.updateHighScore();

    ui.updateScores(
      game.score,
      game.highScore
    );

    ui.renderFinalResults(
      game.score,
      resetApp
    );
  }

  function resetApp() {
    timer.cleanup();

    game.resetGame();

    ui.toggleScreens(false);

    ui.updateScores(
      game.score,
      game.highScore
    );

    ui.elements.resultContainer.innerText = "";
  }
});