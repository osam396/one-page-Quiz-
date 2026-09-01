export class QuizApi {
  constructor(baseUrl = "https://opentdb.com") {
    this.baseUrl = baseUrl;
  }

  async getCategories() {
    const response = await fetch(
      `${this.baseUrl}/api_category.php`
    );

    if (!response.ok) {
      throw new Error(
        `Failed to fetch categories. HTTP status: ${response.status}`
      );
    }

    const data = await response.json();

    return data.trivia_categories ?? [];
  }

  async getQuestions({
    amount = 10,
    category = "",
    difficulty = ""
  }) {
    const params = new URLSearchParams({
      amount: String(amount),
      type: "multiple"
    });

    if (category) {
      params.append("category", category);
    }

    if (difficulty) {
      params.append("difficulty", difficulty);
    }

    const response = await fetch(
      `${this.baseUrl}/api.php?${params.toString()}`
    );

    if (!response.ok) {
      throw new Error(
        `Failed to fetch questions. HTTP status: ${response.status}`
      );
    }

    const data = await response.json();

    if (data.response_code !== 0) {
      throw new Error(
        `Quiz API returned response code: ${data.response_code}`
      );
    }

    return data.results ?? [];
  }
}