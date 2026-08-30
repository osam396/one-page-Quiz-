import { QuizAPI } from './api.js';
import { QuizGame } from './game.js';
import { UIController } from './ui.js';
import { QuizTimer } from './QuizTimer.js';
import { decodeHTML } from './utils.js';

document.addEventListener('DOMContentLoaded', async () => {
    const ui = new UIController();
    const game = new QuizGame();

    const timer = new QuizTimer({
        onTick: (remainingSeconds, totalDuration) => {
            ui.updateTimer(remainingSeconds, totalDuration);
        },
        onTimeUp: () => {
            handleTimeOut();
        }
    });

    // التهيئة الأولية
    ui.updateScores(game.score, game.highScore);
    const categories = await QuizAPI.fetchCategories();
    ui.initCategories(categories);

    // بدء اللعبة
    ui.elements.startButton.addEventListener('click', async () => {
        const category = ui.elements.categorySelect.value;
        const amount = ui.elements.amountInput.value;
        const difficulty = ui.elements.difficultySelect.value;

        const questions = await QuizAPI.fetchQuestions(amount, category, difficulty);
        
        if (questions.length > 0) {
            game.setQuestions(questions);
            ui.toggleScreens(true);
            playRound();
        }
    });

    function playRound() {
        if (game.isGameOver()) {
            timer.cleanup();
            game.updateHighScore();
            ui.updateScores(game.score, game.highScore);
            ui.renderFinalResults(game.score, resetApp);
            return;
        }

        const currentQuestion = game.getCurrentQuestion();
        ui.updateProgress(game.questionIndex, game.currentQuestions.length);
        ui.updateScores(game.score, game.highScore);
        ui.renderQuestion(currentQuestion, handleUserAnswer);

        // ضبط مدة المؤقت بناءً على مستوى الصعوبة: 30s سهلة، 45s متوسطة، 60s صعبة
        const activeDifficulty = ui.elements.difficultySelect.value || currentQuestion.difficulty;
        const duration = QuizTimer.getDurationByDifficulty(activeDifficulty);
        timer.start(duration);
    }

    function handleUserAnswer(selectedButton, selectedAnswer, correctAnswer) {
        timer.pause();

        const isCorrect = decodeHTML(selectedAnswer) === decodeHTML(correctAnswer);
        const pointsEarned = game.handleAnswerValidation(isCorrect);

        ui.showResultFeedback(selectedButton, isCorrect, correctAnswer, pointsEarned);
        ui.updateScores(game.score, game.highScore);

        setTimeout(() => {
            game.nextQuestion();
            playRound();
        }, 3000);
    }

    function handleTimeOut() {
        const currentQuestion = game.currentQuestions[game.questionIndex];
        if (!currentQuestion) return;

        // انتهاء الوقت دون إجابة (صفر نقاط)
        game.handleAnswerValidation(false);
        ui.showTimeoutFeedback(currentQuestion.correct_answer);
        ui.updateScores(game.score, game.highScore);

        setTimeout(() => {
            game.nextQuestion();
            playRound();
        }, 3000);
    }

    function resetApp() {
        timer.cleanup();
        game.resetGame();
        ui.toggleScreens(false);
        ui.updateScores(game.score, game.highScore);
    }
});