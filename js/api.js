// كلاس مخصص فقط لجلب البيانات بناءً على مبدأ SRP.
export class QuizAPI {
    static async fetchCategories() {
        try {
            const response = await fetch('https://opentdb.com/api_category.php');
            if (!response.ok) {
                throw new Error(`HTTP error: ${response.status}`);
            }
            const data = await response.json();
            return data.trivia_categories;
        } catch (error) {
            console.error('Error fetching categories:', error);
            return [];
        }
    }

    static async fetchQuestions(amount, category, difficulty) {
        let url = `https://opentdb.com/api.php?amount=${amount}&type=multiple`;
        if (category) url += `&category=${category}`;
        if (difficulty) url += `&difficulty=${difficulty}`;

        try {
            const response = await fetch(url);
            const data = await response.json();
            return data.results;
        } catch (error) {
            alert('Error:' + error);
            return [];
        }
    }
}