export function availabilityOf(quiz, now = new Date()) {
  if (quiz.availableDate && now < new Date(quiz.availableDate)) {
    return "NOT_AVAILABLE";
  }
  if (quiz.untilDate && now > new Date(quiz.untilDate)) {
    return "CLOSED";
  }
  return "AVAILABLE";
}

export function attemptsAllowed(quiz) {
  return quiz.multipleAttempts ? quiz.howManyAttempts : 1;
}

// takes out the correct flags, the true/false key and the blanks
export function stripQuestion(question) {
  const stripped = {
    _id: question._id,
    type: question.type,
    title: question.title,
    points: question.points,
    question: question.question,
    choices: [],
  };
  if (question.type === "MULTIPLE_CHOICE") {
    stripped.choices = (question.choices || []).map((choice) => ({
      _id: choice._id,
      text: choice.text,
    }));
  }
  return stripped;
}

export function stripQuiz(quiz) {
  const { questions, accessCode, ...rest } = quiz;
  return {
    ...rest,
    questionCount: (questions || []).length,
    needsCode: !!accessCode,
  };
}

export function gradeQuestion(question, answer) {
  if (answer === undefined || answer === null || answer === "") {
    return false;
  }
  if (question.type === "MULTIPLE_CHOICE") {
    const right = (question.choices || []).find((choice) => choice.correct);
    return !!right && right._id === answer;
  }
  if (question.type === "TRUE_FALSE") {
    return answer === question.correctAnswer;
  }
  if (question.type === "FILL_IN_BLANK") {
    if (typeof answer !== "string") {
      return false;
    }
    const typed = answer.trim().toLowerCase();
    if (typed === "") {
      return false;
    }
    return (question.blanks || []).some(
      (blank) => blank.trim().toLowerCase() === typed,
    );
  }
  return false;
}

export function gradeAnswers(questions, answers) {
  const results = {};
  let score = 0;
  let totalPoints = 0;
  for (const question of questions) {
    const points = question.points || 0;
    totalPoints += points;
    const correct = gradeQuestion(question, answers ? answers[question._id] : undefined);
    const pointsEarned = correct ? points : 0;
    score += pointsEarned;
    results[question._id] = { correct, pointsEarned };
  }
  return { results, score, totalPoints };
}

export function deadlineFor(quiz, startedAt) {
  let deadline = null;
  if (quiz.timeLimit > 0) {
    deadline = new Date(startedAt.getTime() + quiz.timeLimit * 60 * 1000);
  }
  // the quiz closing ends the attempt too
  if (quiz.untilDate) {
    const until = new Date(quiz.untilDate);
    if (!deadline || until < deadline) {
      deadline = until;
    }
  }
  return deadline;
}

// 30 seconds extra so a slow submit at 0:00 still counts
export const GRACE_MS = 30 * 1000;

export function isPastGrace(attempt, now = new Date()) {
  if (!attempt.deadline) {
    return false;
  }
  return now.getTime() > new Date(attempt.deadline).getTime() + GRACE_MS;
}
