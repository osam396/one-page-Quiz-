import Question from "../models/Question.js";
import Quiz from "../models/Quiz.js";

export class QuizService {
  constructor(quizApi) {
    this.quizApi = quizApi;
  }

  async getCategories() {
    return await this.quizApi.getCategories();
  }

  async createQuizFromApi({
    amount,
    category,
    difficulty
  }) {
    const rawQuestions = await this.quizApi.getQuestions({
      amount,
      category,
      difficulty
    });

    const questions = rawQuestions.map((question, index) => {
      return new Question({
        id: `api-question-${Date.now()}-${index}`,
        text: question.question,
        type: "multiple-choice",
        options: [
          ...question.incorrect_answers,
          question.correct_answer
        ],
        correctAnswer: question.correct_answer,
        points: 1,
        difficulty: question.difficulty ?? difficulty ?? null,
        category: question.category ?? null
      });
    });

    return new Quiz({
      title: "API Quiz",
      category,
      difficulty: difficulty || "medium",
      questions
    });
  }
}