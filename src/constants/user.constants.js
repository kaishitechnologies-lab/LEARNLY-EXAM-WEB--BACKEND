// for shared values and request validations
// should match with the frontend

const AVATAR_IDS = ["welcome", "study", "success", "thinking"];

const EXAM_CATEGORIES = [
  "Language Exams (JLPT · IELTS · TOEFL · PTE)",
  "University Admission (SAT · GRE · EJU · A-Levels)",
  "Finance & Accounting (US CPA · ACCA · CFA)",
  "IT & Technology (Cisco CCNA · AWS · CompTIA)",
  "Professional Certification (PMP · Medical · Law)",
  "Government & Teaching Exams",
];

const TARGET_COUNTRIES = ["Japan", "USA", "UK", "Canada", "Australia", "Global"];

const MAX_EXPERIENCE_YEARS = 50;

const FULL_NAME_MAX = 100;
const TITLE_MAX = 120;

const PASSWORD_MIN = 8;
const PASSWORD_MAX = 64;

module.exports = {
  AVATAR_IDS,
  EXAM_CATEGORIES,
  TARGET_COUNTRIES,
  MAX_EXPERIENCE_YEARS,
  FULL_NAME_MAX,
  TITLE_MAX,
  PASSWORD_MIN,
  PASSWORD_MAX,
};