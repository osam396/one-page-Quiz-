export default class Quiz {
  constructor({
    id = null,
    title = "Quiz",
    description = "",
    category = null,
    difficulty = "medium",
    duration = 30,
    questions = [],
    ownerId = null,
    status = "draft"
  }) {
    this.id = id;
    this.title = title;
    this.description = description;
    this.category = category;
    this.difficulty = difficulty;
    this.duration = duration;
    this.questions = questions;
    this.ownerId = ownerId;
    this.status = status;
  }

  get totalQuestions() {
    return this.questions.length;
  }

  get totalPoints() {
    return this.questions.reduce(
      (total, question) => total + question.points,
      0
    );
  }

  addQuestion(question) {
    this.questions.push(question);
  }

  removeQuestion(questionId) {
    this.questions = this.questions.filter(
      question => question.id !== questionId
    );
  }

  publish() {
    this.status = "published";
  }

  archive() {
    this.status = "archived";
  }
}