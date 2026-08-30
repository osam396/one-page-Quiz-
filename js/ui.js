// يحتوي على كلاس وظيفته الوحيدة هي التعامل مع الـ DOM (تحديث الشاشة، الأزرار، النصوص).

import { decodeHTML, shuffleArray } from './utils.js';
import { QuizTimer } from './QuizTimer.js';

export class UIController {
    constructor() {
        this.elements = {
            questionContainer: document.getElementById('question'),
            answersContainer: document.getElementById('answers'),
            resultContainer: document.getElementById('result'),
            progressContainer: document.getElementById('progress'),
            currentScoreDisplay: document.getElementById('currentScore'),
            highScoreDisplay: document.getElementById('highScore'),
            gameSetupDiv: document.getElementById('game-setup'),
            quizDiv: document.getElementById('quiz'),
            categorySelect: document.getElementById('category'),
            amountInput: document.getElementById('amount'),
            difficultySelect: document.getElementById('difficulty'),
            startButton: document.getElementById('start-btn'),
            timerContainer: document.getElementById('timer-container'),
            timerBadge: document.getElementById('timer-badge'),
            timerDisplay: document.getElementById('timer-display')
        };
    }

    initCategories(categories) {
        categories.forEach(category => {
            const option = document.createElement('option');
            option.value = category.id;
            option.textContent = category.name;
            this.elements.categorySelect.appendChild(option);
        });
    }

    toggleScreens(isQuizStarted) {
        this.elements.gameSetupDiv.style.display = isQuizStarted ? 'none' : 'block';
        this.elements.quizDiv.style.display = isQuizStarted ? 'block' : 'none';
    }

    updateScores(score, highScore) {
        this.elements.currentScoreDisplay.innerText = `Current Score: ${score}`;
        this.elements.highScoreDisplay.innerText = `High Score: ${highScore}`;
    }

    updateProgress(currentIndex, totalQuestions) {
        this.elements.progressContainer.innerText = `Question ${currentIndex + 1}/${totalQuestions}`;
    }

    updateTimer(remainingSeconds, totalDuration) {
        if (!this.elements.timerDisplay || !this.elements.timerBadge) return;

        this.elements.timerDisplay.innerText = QuizTimer.formatTime(remainingSeconds);

        this.elements.timerBadge.classList.remove('warning', 'danger');
        if (remainingSeconds <= 5) {
            this.elements.timerBadge.classList.add('danger');
        } else if (remainingSeconds <= 10) {
            this.elements.timerBadge.classList.add('warning');
        }
    }

    resetTimerUI() {
        if (!this.elements.timerBadge) return;
        this.elements.timerBadge.classList.remove('warning', 'danger');
    }

    renderQuestion(questionData, onAnswerCallback) {
        this.resetTimerUI();
        this.elements.questionContainer.innerHTML = decodeHTML(questionData.question);
        this.elements.answersContainer.innerHTML = '';
        this.elements.resultContainer.innerText = '';

        const answers = [...questionData.incorrect_answers, questionData.correct_answer];
        shuffleArray(answers);

        answers.forEach(answer => {
            const button = document.createElement('button');
            button.innerHTML = decodeHTML(answer);
            button.className = 'answer-btn';
            button.addEventListener('click', () => onAnswerCallback(button, answer, questionData.correct_answer));
            this.elements.answersContainer.appendChild(button);
        });
    }

    showResultFeedback(selectedButton, isCorrect, correctAnswer, points) {
        this.disableAnswerButtons();
        
        const allButtons = Array.from(this.elements.answersContainer.getElementsByClassName('answer-btn'));
        const correctBtn = allButtons.find(btn => btn.innerHTML === decodeHTML(correctAnswer));

        if (isCorrect) {
            selectedButton.classList.add('correct');
            this.elements.resultContainer.innerText = `Correct! + ${points} Points`;
        } else {
            selectedButton.classList.add('incorrect');
            if (correctBtn) correctBtn.classList.add('correct');
            this.elements.resultContainer.innerText = `Wrong! The correct answer was: ${decodeHTML(correctAnswer)}`;
        }
    }

    showTimeoutFeedback(correctAnswer) {
        this.disableAnswerButtons();

        if (this.elements.timerDisplay) {
            this.elements.timerDisplay.innerText = '00:00';
        }
        if (this.elements.timerBadge) {
            this.elements.timerBadge.classList.remove('warning');
            this.elements.timerBadge.classList.add('danger');
        }

        const allButtons = Array.from(this.elements.answersContainer.getElementsByClassName('answer-btn'));
        const correctBtn = allButtons.find(btn => btn.innerHTML === decodeHTML(correctAnswer));
        if (correctBtn) {
            correctBtn.classList.add('correct');
        }

        this.elements.resultContainer.innerText = `Time's up! The correct answer was: ${decodeHTML(correctAnswer)}`;
    }

    disableAnswerButtons() {
        const buttons = this.elements.answersContainer.getElementsByClassName('answer-btn');
        for (let button of buttons) {
            button.disabled = true;
        }
    }

    renderFinalResults(finalScore, onRestartCallback) {
        this.resetTimerUI();
        this.elements.questionContainer.innerText = 'Quiz Finished!';
        this.elements.answersContainer.innerHTML = '';
        this.elements.resultContainer.innerText = `Your final score is ${finalScore}`;
        this.elements.progressContainer.innerText = '';

        const restartButton = document.createElement('button');
        restartButton.textContent = 'Restart Quiz';
        restartButton.addEventListener('click', onRestartCallback);
        this.elements.answersContainer.appendChild(restartButton);
    }
}