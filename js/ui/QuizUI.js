import { decodeHTML, shuffleArray } from "../utils/helpers.js";
import { QuizTimer } from "../services/QuizTimer.js";

export class QuizUI {
    constructor() {
        this.elements = {
            questionContainer: document.getElementById("question"),
            answersContainer: document.getElementById("answers"),
            resultContainer: document.getElementById("result"),
            progressContainer: document.getElementById("progress"),
            currentScoreDisplay: document.getElementById("currentScore"),
            highScoreDisplay: document.getElementById("highScore"),

            gameSetupDiv: document.getElementById("game-setup"),
            quizDiv: document.getElementById("quiz"),

            categorySelect: document.getElementById("category"),
            amountInput: document.getElementById("amount"),
            difficultySelect: document.getElementById("difficulty"),

            startButton: document.getElementById("start-btn"),

            timerBadge: document.getElementById("timer-badge"),
            timerDisplay: document.getElementById("timer-display")
        };
    }

    initCategories(categories) {
        this.elements.categorySelect.innerHTML =
            '<option value="">Any Category</option>';

        categories.forEach(category => {
            const option = document.createElement("option");

            option.value = category.id;
            option.textContent = category.name;

            this.elements.categorySelect.appendChild(option);
        });
    }

    getQuizSetupValues() {
        return {
            category: this.elements.categorySelect.value,
            amount: Number(this.elements.amountInput.value),
            difficulty: this.elements.difficultySelect.value
        };
    }

    toggleScreens(isQuizStarted) {
        this.elements.gameSetupDiv.style.display =
            isQuizStarted ? "none" : "block";

        this.elements.quizDiv.style.display =
            isQuizStarted ? "block" : "none";
    }

    updateScores(score, highScore) {
        this.elements.currentScoreDisplay.innerText =
            `Current Score: ${score}`;

        this.elements.highScoreDisplay.innerText =
            `High Score: ${highScore}`;
    }

    updateProgress(currentIndex, totalQuestions) {
        this.elements.progressContainer.innerText =
            `Question ${currentIndex + 1}/${totalQuestions}`;
    }

    updateTimer(remainingSeconds) {
        if (
            !this.elements.timerDisplay ||
            !this.elements.timerBadge
        ) {
            return;
        }

        this.elements.timerDisplay.innerText =
            QuizTimer.formatTime(remainingSeconds);

        this.elements.timerBadge.classList.remove(
            "warning",
            "danger"
        );

        if (remainingSeconds <= 5) {
            this.elements.timerBadge.classList.add("danger");
        } else if (remainingSeconds <= 10) {
            this.elements.timerBadge.classList.add("warning");
        }
    }

    resetTimerUI() {
        this.elements.timerBadge?.classList.remove(
            "warning",
            "danger"
        );
    }

    renderQuestion(question, onAnswerCallback) {
        this.resetTimerUI();

        this.elements.questionContainer.innerHTML =
            decodeHTML(question.text);

        this.elements.answersContainer.innerHTML = "";
        this.elements.resultContainer.innerText = "";

        const answers = [...question.options];

        shuffleArray(answers);

        answers.forEach(answer => {
            const button = document.createElement("button");

            button.innerHTML = decodeHTML(answer);
            button.className = "answer-btn";

            button.addEventListener("click", () => {
                onAnswerCallback(
                    button,
                    answer,
                    question.correctAnswer
                );
            });

            this.elements.answersContainer.appendChild(button);
        });
    }

    showResultFeedback(
        selectedButton,
        isCorrect,
        correctAnswer,
        points
    ) {
        this.disableAnswerButtons();

        const buttons = Array.from(
            this.elements.answersContainer.getElementsByClassName(
                "answer-btn"
            )
        );

        const correctButton = buttons.find(
            button =>
                button.innerHTML ===
                decodeHTML(correctAnswer)
        );

        if (isCorrect) {
            selectedButton.classList.add("correct");

            this.elements.resultContainer.innerText =
                `Correct! + ${points} Points`;
        } else {
            selectedButton.classList.add("incorrect");

            correctButton?.classList.add("correct");

            this.elements.resultContainer.innerText =
                `Wrong! The correct answer was: ${decodeHTML(
                    correctAnswer
                )}`;
        }
    }

    showTimeoutFeedback(correctAnswer) {
        this.disableAnswerButtons();

        this.elements.timerDisplay.innerText = "00:00";

        this.elements.timerBadge.classList.remove("warning");
        this.elements.timerBadge.classList.add("danger");

        const buttons = Array.from(
            this.elements.answersContainer.getElementsByClassName(
                "answer-btn"
            )
        );

        const correctButton = buttons.find(
            button =>
                button.innerHTML ===
                decodeHTML(correctAnswer)
        );

        correctButton?.classList.add("correct");

        this.elements.resultContainer.innerText =
            `Time's up! The correct answer was: ${decodeHTML(
                correctAnswer
            )}`;
    }

    disableAnswerButtons() {
        const buttons =
            this.elements.answersContainer.getElementsByClassName(
                "answer-btn"
            );

        Array.from(buttons).forEach(button => {
            button.disabled = true;
        });
    }

    renderFinalResults(finalScore, onRestartCallback) {
        this.resetTimerUI();

        this.elements.questionContainer.innerText =
            "Quiz Finished!";

        this.elements.answersContainer.innerHTML = "";

        this.elements.resultContainer.innerText =
            `Your final score is ${finalScore}`;

        this.elements.progressContainer.innerText = "";

        const restartButton =
            document.createElement("button");

        restartButton.textContent = "Restart Quiz";
        restartButton.className = "answer-btn";

        restartButton.addEventListener(
            "click",
            onRestartCallback
        );

        this.elements.answersContainer.appendChild(
            restartButton
        );
    }

    showError(message) {
        this.elements.resultContainer.innerText = message;
    }
}