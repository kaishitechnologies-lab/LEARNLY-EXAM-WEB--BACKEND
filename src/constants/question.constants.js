// Answer options
const OPTION_IDS = ["A", "B", "C", "D"];
const OPTION_TEXT_MAX = 500;
const OPTIONS_MIN = 2;

// Question text
const PROMPT_MAX = 1000;
const SENTENCE_MAX = 5000;
const EXPLANATION_MAX = 2000;
const EXAMPLE_TEXT_MAX = 500;
const TRANSCRIPT_MAX = 5000;

// Bulk creation
const BULK_QUESTIONS_MAX = 100;

// Fields hidden from students
const STUDENT_HIDDEN_FIELDS = "-correctOptionId -explanation -example -tutorId";

module.exports = {
    OPTION_IDS,
    OPTION_TEXT_MAX,
    OPTIONS_MIN,
    PROMPT_MAX,
    SENTENCE_MAX,
    EXPLANATION_MAX,
    EXAMPLE_TEXT_MAX,
    TRANSCRIPT_MAX,
    BULK_QUESTIONS_MAX,
    STUDENT_HIDDEN_FIELDS,
};