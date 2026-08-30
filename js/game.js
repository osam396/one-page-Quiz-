// هذا الكلاس مسؤول فقط عن حساب الدرجات بناءً على الوقت، وإدارة حالة اللعبة (Game State).

export class QuizGame {
    constructor() {
        this.highScore = parseInt(localStorage.getItem('HighScoreTrivia')) || 0;
        this.baseScorePerQuestion = 1000;
        this.penaltyPerSecond = 10;
        this.resetGame();
    }

    resetGame() {
        this.currentQuestions = [];
        this.score = 0;
        this.questionIndex = 0;
        this.questionStartTime = null;
    }

    setQuestions(questions) {
        this.currentQuestions = questions;
    }

    getCurrentQuestion() {
        this.questionStartTime = Date.now();
        return this.currentQuestions[this.questionIndex];
    }

    calculatePoints() {
        const timeTaken = (Date.now() - this.questionStartTime) / 1000;
        return Math.max(this.baseScorePerQuestion - Math.floor(timeTaken) * this.penaltyPerSecond, 0);
    }

    handleAnswerValidation(isCorrect) {
        let points = 0;
        if (isCorrect) {
            points = this.calculatePoints();
            this.score += points;
        }
        return points;
    }

    nextQuestion() {
        this.questionIndex++;
    }

    isGameOver() {
        return this.questionIndex >= this.currentQuestions.length;
    }

    updateHighScore() {
        if (this.score > this.highScore) {
            this.highScore = this.score;
            localStorage.setItem('HighScoreTrivia', this.highScore.toString());
        }
    }
}