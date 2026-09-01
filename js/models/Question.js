export default class Question {
  constructor({
    id,
    text,
    type = "multiple-choice",
    options = [],
    correctAnswer = null,
    points = 1,
    difficulty = null,
    category = null
  }) {
    this.id = id;
    this.text = text;
    this.type = type;
    this.options = options;
    this.correctAnswer = correctAnswer;
    this.points = points;
    this.difficulty = difficulty;
    this.category = category;
  }

  isAutoGradable() {
    return [
      "multiple-choice",
      "true-false",
      "short-answer"
    ].includes(this.type);
  }
}