export class QuizGame {
  constructor() {
    this.highScore =
      Number(
        localStorage.getItem("HighScoreTrivia")
      ) || 0;

    this.baseScorePerQuestion = 1000;
    this.penaltyPerSecond = 10;

    this.resetGame();
  }

  resetGame() {
    this.quiz = null;
    this.score = 0;
    this.questionIndex = 0;
    this.questionStartTime = null;
  }

  setQuiz(quiz) {
    this.quiz = quiz;
    this.score = 0;
    this.questionIndex = 0;
    this.questionStartTime = null;
  }

  getCurrentQuestion() {
    if (!this.quiz) {
      return null;
    }

    const question =
      this.quiz.questions[this.questionIndex];

    this.questionStartTime = Date.now();

    return question;
  }

  calculatePoints() {
    if (!this.questionStartTime) {
      return 0;
    }

    const timeTaken =
      (Date.now() - this.questionStartTime) / 1000;

    return Math.max(
      this.baseScorePerQuestion -
      Math.floor(timeTaken) *
      this.penaltyPerSecond,
      0
    );
  }

  handleAnswerValidation(isCorrect) {
    if (!isCorrect) {
      return 0;
    }

    const points = this.calculatePoints();

    this.score += points;

    return points;
  }

  nextQuestion() {
    this.questionIndex++;
    this.questionStartTime = null;
  }

  isGameOver() {
    return (
      !this.quiz ||
      this.questionIndex >=
      this.quiz.questions.length
    );
  }

  getTotalQuestions() {
    return this.quiz?.questions.length || 0;
  }

  updateHighScore() {
    if (this.score > this.highScore) {
      this.highScore = this.score;

      localStorage.setItem(
        "HighScoreTrivia",
        this.highScore.toString()
      );
    }
  }
}