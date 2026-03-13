export type QuestionType = 'multiple-choice' | 'true-false' | 'fill-in-blank' | 'matching' | 'short-answer';

export type Question = {
  id: string;
  type: QuestionType;
  text: string;
  options?: string[]; // For multiple-choice
  correctAnswer: string;
  explanation: string;
  placeholder?: string; // For fill-in-blank and short-answer
  imageUrl?: string; // Optional image for the question
  pairs?: { left: string, right: string }[]; // For matching
};

export function generateQuestions(gradeId: number, topicId: string, levelId: string, count: number = 5, language: string = 'vi'): Question[] {
  const questions: Question[] = [];
  const usedKeys = new Set<string>();
  
  let attempts = 0;
  const maxAttempts = count * 20;
  
  while (questions.length < count && attempts < maxAttempts) {
    const randomIndex = Math.floor(Math.random() * 100000);
    const q = generateQuestion(gradeId, topicId, levelId, randomIndex, language);
    
    const uniqueKey = `${q.text}_${q.correctAnswer}_${q.imageUrl || ''}`;
    
    if (!usedKeys.has(uniqueKey)) {
      usedKeys.add(uniqueKey);
      questions.push(q);
    }
    attempts++;
  }
  
  // Fallback if we couldn't find enough unique questions
  if (questions.length < count) {
    for (let i = questions.length; i < count; i++) {
      questions.push(generateQuestion(gradeId, topicId, levelId, i, language));
    }
  }
  
  return questions;
}

function generateQuestion(gradeId: number, topicId: string, levelId: string, index: number, language: string): Question {
  const isHard = levelId === 'hard';
  const isMedium = levelId === 'medium';
  const isEasy = levelId === 'easy';

  // Randomly select question type based on topic and difficulty
  let type: QuestionType = 'multiple-choice';
  const rand = Math.random();

  // Determine if topic is highly suitable for fill-in-blank (math calculations)
  const isCalculationHeavy = topicId.includes('so-hoc') || topicId.includes('do-luong') || topicId.includes('chuyen-dong');

  if (isEasy) {
     // Easy mode: 40% multiple choice, 20% true/false, 20% matching, 10% fill-in-blank, 10% short-answer
     if (rand > 0.9 && isCalculationHeavy) type = 'short-answer';
     else if (rand > 0.8 && isCalculationHeavy) type = 'fill-in-blank';
     else if (rand > 0.6) type = 'matching';
     else if (rand > 0.4) type = 'true-false';
  } else if (isMedium) {
     // Medium: 20% Multiple Choice, 20% True/False, 20% Matching, 20% Fill-in-blank, 20% short-answer
     if (rand < 0.2) type = 'multiple-choice';
     else if (rand < 0.4) type = 'true-false';
     else if (rand < 0.6) type = 'matching';
     else if (rand < 0.8) type = isCalculationHeavy ? 'fill-in-blank' : 'multiple-choice';
     else type = isCalculationHeavy ? 'short-answer' : 'multiple-choice';
  } else {
     // Hard: 10% Multiple Choice, 10% True/False, 20% Matching, 30% Fill-in-blank, 30% short-answer
     if (rand < 0.1) type = 'multiple-choice';
     else if (rand < 0.2) type = 'true-false';
     else if (rand < 0.4) type = 'matching';
     else if (rand < 0.7) type = 'fill-in-blank';
     else type = 'short-answer';
  }

  // Specific logic for Geometry and Measurement
  if (topicId.includes('hinh-hoc')) {
    return generateGeometryQuestion(gradeId, levelId, type, index, language);
  } else if (topicId.includes('do-luong')) {
    return generateMeasurementQuestion(gradeId, levelId, type, index, language);
  } else if (topicId.includes('chuyen-dong')) {
    return generateMotionQuestion(gradeId, levelId, type, index, language);
  }

  // Default Arithmetic Logic (Simplified for brevity, focusing on structure)
  return generateArithmeticQuestion(gradeId, levelId, type, index, language);
}

function generateArithmeticQuestion(gradeId: number, levelId: string, type: QuestionType, index: number, language: string): Question {
  let num1 = 0, num2 = 0, answer = 0, text = '', textEn = '', explanation = '', explanationEn = '';
  
  // Determine operations based on grade
  let operations = ['+', '-'];
  if (gradeId >= 2) operations.push('x', '/');
  
  const operator = operations[Math.floor(Math.random() * operations.length)];
  const isHard = levelId === 'hard';
  
  // Generate numbers based on grade and operation
  if (operator === '+') {
      const max = gradeId === 1 ? (isHard ? 100 : 20) : gradeId === 2 ? (isHard ? 1000 : 100) : gradeId === 3 ? (isHard ? 10000 : 1000) : (isHard ? 100000 : 10000);
      num1 = Math.floor(Math.random() * max) + 1;
      num2 = Math.floor(Math.random() * max) + 1;
      answer = num1 + num2;
  } else if (operator === '-') {
      const max = gradeId === 1 ? (isHard ? 100 : 20) : gradeId === 2 ? (isHard ? 1000 : 100) : gradeId === 3 ? (isHard ? 10000 : 1000) : (isHard ? 100000 : 10000);
      num1 = Math.floor(Math.random() * max) + 1;
      num2 = Math.floor(Math.random() * max) + 1;
      if (num1 < num2) [num1, num2] = [num2, num1];
      answer = num1 - num2;
  } else if (operator === 'x') {
      const max1 = gradeId === 2 ? 5 : gradeId === 3 ? 10 : gradeId === 4 ? 100 : 1000;
      const max2 = gradeId === 2 ? 10 : gradeId === 3 ? 100 : gradeId === 4 ? 100 : 100;
      num1 = Math.floor(Math.random() * max1) + 2;
      num2 = Math.floor(Math.random() * max2) + 2;
      answer = num1 * num2;
  } else if (operator === '/') {
      const divisor = gradeId === 2 ? (Math.floor(Math.random() * 4) + 2) : gradeId === 3 ? (Math.floor(Math.random() * 9) + 2) : (Math.floor(Math.random() * 90) + 10);
      const quotient = gradeId === 2 ? (Math.floor(Math.random() * 10) + 1) : gradeId === 3 ? (Math.floor(Math.random() * 50) + 1) : (Math.floor(Math.random() * 100) + 1);
      num1 = divisor * quotient;
      num2 = divisor;
      answer = quotient;
  }

  // 40% chance of being a word problem
  const isWordProblem = Math.random() < 0.4;
  
  if (isWordProblem) {
      const names = ['Việt', 'Mai', 'Nam', 'Hoa', 'Rô-bốt', 'Mi', 'Khoa'];
      const name1 = names[Math.floor(Math.random() * names.length)];
      let name2 = names[Math.floor(Math.random() * names.length)];
      while (name1 === name2) name2 = names[Math.floor(Math.random() * names.length)];
      
      const items = [
          { vi: 'quyển vở', en: 'notebooks' },
          { vi: 'viên bi', en: 'marbles' },
          { vi: 'quả táo', en: 'apples' },
          { vi: 'bông hoa', en: 'flowers' },
          { vi: 'chiếc kẹo', en: 'candies' },
          { vi: 'chiếc bút', en: 'pens' }
      ];
      const item = items[Math.floor(Math.random() * items.length)];

      if (operator === '+') {
          text = `${name1} có ${num1} ${item.vi}, ${name2} cho ${name1} thêm ${num2} ${item.vi}. Hỏi ${name1} có tất cả bao nhiêu ${item.vi}?`;
          textEn = `${name1} has ${num1} ${item.en}, ${name2} gives ${name1} ${num2} more ${item.en}. How many ${item.en} does ${name1} have in total?`;
          explanation = `Ta có phép tính: ${num1} + ${num2} = ${answer}.`;
          explanationEn = `We have: ${num1} + ${num2} = ${answer}.`;
      } else if (operator === '-') {
          text = `${name1} có ${num1} ${item.vi}, ${name1} cho ${name2} ${num2} ${item.vi}. Hỏi ${name1} còn lại bao nhiêu ${item.vi}?`;
          textEn = `${name1} has ${num1} ${item.en}, ${name1} gives ${name2} ${num2} ${item.en}. How many ${item.en} does ${name1} have left?`;
          explanation = `Ta có phép tính: ${num1} - ${num2} = ${answer}.`;
          explanationEn = `We have: ${num1} - ${num2} = ${answer}.`;
      } else if (operator === 'x') {
          text = `Mỗi hộp có ${num1} ${item.vi}. Hỏi ${num2} hộp như thế có tất cả bao nhiêu ${item.vi}?`;
          textEn = `Each box has ${num1} ${item.en}. How many ${item.en} are there in ${num2} such boxes?`;
          explanation = `Ta có phép tính: ${num1} x ${num2} = ${answer}.`;
          explanationEn = `We have: ${num1} x ${num2} = ${answer}.`;
      } else if (operator === '/') {
          text = `Có ${num1} ${item.vi} chia đều cho ${num2} bạn. Hỏi mỗi bạn nhận được bao nhiêu ${item.vi}?`;
          textEn = `There are ${num1} ${item.en} divided equally among ${num2} friends. How many ${item.en} does each friend get?`;
          explanation = `Ta có phép tính: ${num1} : ${num2} = ${answer}.`;
          explanationEn = `We have: ${num1} : ${num2} = ${answer}.`;
      }
  } else {
      let opStr = operator;
      if (operator === 'x') opStr = '×';
      if (operator === '/') opStr = ':';
      
      text = `${num1} ${opStr} ${num2} = ?`;
      textEn = `${num1} ${opStr} ${num2} = ?`;
      
      if (operator === '+') {
          explanation = `${num1} cộng ${num2} bằng ${answer}.`;
          explanationEn = `${num1} plus ${num2} equals ${answer}.`;
      } else if (operator === '-') {
          explanation = `${num1} trừ ${num2} bằng ${answer}.`;
          explanationEn = `${num1} minus ${num2} equals ${answer}.`;
      } else if (operator === 'x') {
          explanation = `${num1} nhân ${num2} bằng ${answer}.`;
          explanationEn = `${num1} times ${num2} equals ${answer}.`;
      } else if (operator === '/') {
          explanation = `${num1} chia ${num2} bằng ${answer}.`;
          explanationEn = `${num1} divided by ${num2} equals ${answer}.`;
      }
  }

  const finalQText = language === 'en' ? textEn : language === 'vi-en' ? `${text} / ${textEn}` : text;
  const finalQExpl = language === 'en' ? explanationEn : language === 'vi-en' ? `${explanation} / ${explanationEn}` : explanation;

  if (type === 'true-false') {
    const isCorrect = Math.random() > 0.5;
    const displayedAnswer = isCorrect ? answer : answer + Math.floor(Math.random() * 5) + 1;
    
    const tfText = language === 'en' ? `Is the following statement TRUE or FALSE?\n\nQuestion: ${textEn}\nAnswer: ${displayedAnswer}` :
                   language === 'vi-en' ? `Khẳng định sau ĐÚNG hay SAI? / Is the following statement TRUE or FALSE?\n\nHỏi/Question: ${text} / ${textEn}\nĐáp án/Answer: ${displayedAnswer}` :
                   `Khẳng định sau ĐÚNG hay SAI?\n\nHỏi: ${text}\nĐáp án: ${displayedAnswer}`;
                  
    const expl = isCorrect 
      ? (language === 'en' ? 'The statement is correct.' : language === 'vi-en' ? 'Khẳng định đúng. / The statement is correct.' : 'Khẳng định đúng.')
      : (language === 'en' ? `Incorrect, the correct answer is ${answer}.` : language === 'vi-en' ? `Sai rồi, kết quả đúng là ${answer}. / Incorrect, the correct answer is ${answer}.` : `Sai rồi, kết quả đúng là ${answer}.`);

    return {
      id: `arith-${index}`,
      type: 'true-false',
      text: tfText,
      correctAnswer: isCorrect ? 'true' : 'false',
      explanation: expl
    };
  }

  if (type === 'fill-in-blank' || type === 'short-answer') {
    return {
      id: `arith-${index}`,
      type: type,
      text: finalQText,
      correctAnswer: answer.toString(),
      explanation: finalQExpl,
      placeholder: language === 'en' ? 'Enter number...' : language === 'vi-en' ? 'Nhập số... / Enter number...' : 'Nhập số...'
    };
  }

  if (type === 'matching') {
      // Generate 4 pairs with unique answers
      const pairs: { left: string, right: string }[] = [];
      const usedAnswers = new Set<string>();
      
      while (pairs.length < 4) {
          let pNum1 = 0, pNum2 = 0, pAnswer = 0;
          if (operator === '+') {
              pNum1 = Math.floor(Math.random() * 50) + 1;
              pNum2 = Math.floor(Math.random() * 50) + 1;
              pAnswer = pNum1 + pNum2;
          } else if (operator === '-') {
              pNum1 = Math.floor(Math.random() * 50) + 1;
              pNum2 = Math.floor(Math.random() * 50) + 1;
              if (pNum1 < pNum2) [pNum1, pNum2] = [pNum2, pNum1];
              pAnswer = pNum1 - pNum2;
          } else if (operator === 'x') {
              pNum1 = Math.floor(Math.random() * 9) + 2;
              pNum2 = Math.floor(Math.random() * 9) + 2;
              pAnswer = pNum1 * pNum2;
          } else if (operator === '/') {
              const pDivisor = Math.floor(Math.random() * 9) + 2;
              const pQuotient = Math.floor(Math.random() * 9) + 2;
              pNum1 = pDivisor * pQuotient;
              pNum2 = pDivisor;
              pAnswer = pQuotient;
          }
          
          const answerStr = `${pAnswer}`;
          if (!usedAnswers.has(answerStr)) {
              usedAnswers.add(answerStr);
              let opStr = operator;
              if (operator === 'x') opStr = '×';
              if (operator === '/') opStr = ':';
              
              pairs.push({ left: `${pNum1} ${opStr} ${pNum2}`, right: answerStr });
          }
      }
      
      const mText = language === 'en' ? 'Match the calculation with the correct answer:' :
                    language === 'vi-en' ? 'Hãy ghép phép tính với đáp án đúng: / Match the calculation with the correct answer:' :
                    'Hãy ghép phép tính với đáp án đúng:';
      const mExpl = language === 'en' ? 'You matched all pairs correctly!' :
                    language === 'vi-en' ? 'Bạn đã ghép đúng tất cả các cặp! / You matched all pairs correctly!' :
                    'Bạn đã ghép đúng tất cả các cặp!';
                    
      return {
          id: `arith-${index}`,
          type: 'matching',
          text: mText,
          correctAnswer: 'matching',
          explanation: mExpl,
          pairs: pairs
      };
  }

  // Generate options for multiple choice
  const options = new Set<string>();
  options.add(answer.toString());
  while (options.size < 4) {
    const offset = Math.floor(Math.random() * 10) + 1;
    const isPlus = Math.random() > 0.5;
    const wrongAnswer = isPlus ? answer + offset : answer - offset;
    if (wrongAnswer >= 0) {
      options.add(wrongAnswer.toString());
    }
  }

  return {
    id: `arith-${index}`,
    type: 'multiple-choice',
    text: finalQText,
    options: Array.from(options).sort(() => Math.random() - 0.5),
    correctAnswer: answer.toString(),
    explanation: finalQExpl
  };
}

function generateGeometryQuestion(gradeId: number, levelId: string, type: QuestionType, index: number, language: string): Question {
  // SVG Data URIs for basic shapes
  const squareSvg = `data:image/svg+xml;utf8,<svg width="150" height="150" xmlns="http://www.w3.org/2000/svg"><rect x="25" y="25" width="100" height="100" fill="%234f46e5" stroke="%23312e81" stroke-width="4"/></svg>`;
  const triangleSvg = `data:image/svg+xml;utf8,<svg width="150" height="150" xmlns="http://www.w3.org/2000/svg"><polygon points="75,25 125,125 25,125" fill="%2310b981" stroke="%23047857" stroke-width="4"/></svg>`;
  const circleSvg = `data:image/svg+xml;utf8,<svg width="150" height="150" xmlns="http://www.w3.org/2000/svg"><circle cx="75" cy="75" r="50" fill="%23f59e0b" stroke="%23b45309" stroke-width="4"/></svg>`;
  const rectangleSvg = `data:image/svg+xml;utf8,<svg width="150" height="150" xmlns="http://www.w3.org/2000/svg"><rect x="15" y="40" width="120" height="70" fill="%23ef4444" stroke="%23991b1b" stroke-width="4"/></svg>`;
  const rightAngleSvg = `data:image/svg+xml;utf8,<svg width="150" height="150" xmlns="http://www.w3.org/2000/svg"><polyline points="25,25 25,125 125,125" fill="none" stroke="%233b82f6" stroke-width="6"/><rect x="25" y="105" width="20" height="20" fill="none" stroke="%233b82f6" stroke-width="2"/></svg>`;
  const parallelSvg = `data:image/svg+xml;utf8,<svg width="150" height="150" xmlns="http://www.w3.org/2000/svg"><line x1="25" y1="50" x2="125" y2="50" stroke="%238b5cf6" stroke-width="6"/><line x1="25" y1="100" x2="125" y2="100" stroke="%238b5cf6" stroke-width="6"/></svg>`;

  const isDynamic = Math.random() > 0.4 && gradeId >= 3;
  if (isDynamic) {
      let qText = '', qTextEn = '', answer = '', expl = '', explEn = '';
      
      if (gradeId === 3) {
          const qType = Math.floor(Math.random() * 4);
          if (qType === 0) {
              const l = Math.floor(Math.random() * 10) + 5;
              const w = Math.floor(Math.random() * 4) + 1;
              const p = (l + w) * 2;
              qText = `Hình chữ nhật có chiều dài ${l}cm, chiều rộng ${w}cm. Chu vi là bao nhiêu?`;
              qTextEn = `A rectangle has length ${l}cm, width ${w}cm. What is its perimeter?`;
              answer = `${p}cm`;
              expl = `(${l} + ${w}) x 2 = ${p} (cm).`;
              explEn = `(${l} + ${w}) x 2 = ${p} (cm).`;
          } else if (qType === 1) {
              const l = Math.floor(Math.random() * 10) + 5;
              const w = Math.floor(Math.random() * 4) + 1;
              const a = l * w;
              qText = `Hình chữ nhật có chiều dài ${l}cm, chiều rộng ${w}cm. Diện tích là bao nhiêu?`;
              qTextEn = `A rectangle has length ${l}cm, width ${w}cm. What is its area?`;
              answer = `${a}cm²`;
              expl = `${l} x ${w} = ${a} (cm²).`;
              explEn = `${l} x ${w} = ${a} (cm²).`;
          } else if (qType === 2) {
              const a = Math.floor(Math.random() * 10) + 3;
              const p = a * 4;
              qText = `Hình vuông có cạnh ${a}cm. Chu vi là bao nhiêu?`;
              qTextEn = `A square has side ${a}cm. What is its perimeter?`;
              answer = `${p}cm`;
              expl = `${a} x 4 = ${p} (cm).`;
              explEn = `${a} x 4 = ${p} (cm).`;
          } else {
              const a = Math.floor(Math.random() * 10) + 3;
              const area = a * a;
              qText = `Hình vuông có cạnh ${a}cm. Diện tích là bao nhiêu?`;
              qTextEn = `A square has side ${a}cm. What is its area?`;
              answer = `${area}cm²`;
              expl = `${a} x ${a} = ${area} (cm²).`;
              explEn = `${a} x ${a} = ${area} (cm²).`;
          }
      } else if (gradeId === 4) {
          const qType = Math.floor(Math.random() * 2);
          if (qType === 0) {
              const b = Math.floor(Math.random() * 20) + 5;
              const h = Math.floor(Math.random() * 10) + 3;
              const a = b * h;
              qText = `Hình bình hành có độ dài đáy ${b}cm, chiều cao ${h}cm. Diện tích là bao nhiêu?`;
              qTextEn = `A parallelogram has a base of ${b}cm and a height of ${h}cm. What is its area?`;
              answer = `${a}cm²`;
              expl = `${b} x ${h} = ${a} (cm²).`;
              explEn = `${b} x ${h} = ${a} (cm²).`;
          } else {
              const d1 = (Math.floor(Math.random() * 10) + 3) * 2;
              const d2 = (Math.floor(Math.random() * 10) + 3) * 2;
              const a = (d1 * d2) / 2;
              qText = `Hình thoi có độ dài hai đường chéo là ${d1}cm và ${d2}cm. Diện tích là bao nhiêu?`;
              qTextEn = `A rhombus has diagonals of ${d1}cm and ${d2}cm. What is its area?`;
              answer = `${a}cm²`;
              expl = `(${d1} x ${d2}) : 2 = ${a} (cm²).`;
              explEn = `(${d1} x ${d2}) : 2 = ${a} (cm²).`;
          }
      } else if (gradeId === 5) {
          const qType = Math.floor(Math.random() * 4);
          if (qType === 0) {
              const b = (Math.floor(Math.random() * 10) + 3) * 2;
              const h = Math.floor(Math.random() * 10) + 3;
              const a = (b * h) / 2;
              qText = `Hình tam giác có độ dài đáy ${b}cm, chiều cao ${h}cm. Diện tích là bao nhiêu?`;
              qTextEn = `A triangle has a base of ${b}cm and a height of ${h}cm. What is its area?`;
              answer = `${a}cm²`;
              expl = `(${b} x ${h}) : 2 = ${a} (cm²).`;
              explEn = `(${b} x ${h}) : 2 = ${a} (cm²).`;
          } else if (qType === 1) {
              const b1 = Math.floor(Math.random() * 10) + 5;
              const b2 = Math.floor(Math.random() * 5) + 2;
              const h = (Math.floor(Math.random() * 5) + 2) * 2;
              const a = ((b1 + b2) * h) / 2;
              qText = `Hình thang có độ dài hai đáy lần lượt là ${b1}cm và ${b2}cm, chiều cao ${h}cm. Diện tích là bao nhiêu?`;
              qTextEn = `A trapezoid has bases of ${b1}cm and ${b2}cm, and a height of ${h}cm. What is its area?`;
              answer = `${a}cm²`;
              expl = `(${b1} + ${b2}) x ${h} : 2 = ${a} (cm²).`;
              explEn = `(${b1} + ${b2}) x ${h} : 2 = ${a} (cm²).`;
          } else if (qType === 2) {
              const l = Math.floor(Math.random() * 5) + 3;
              const w = Math.floor(Math.random() * 3) + 2;
              const h = Math.floor(Math.random() * 4) + 2;
              const v = l * w * h;
              qText = `Hình hộp chữ nhật có chiều dài ${l}cm, chiều rộng ${w}cm, chiều cao ${h}cm. Thể tích là bao nhiêu?`;
              qTextEn = `A rectangular prism has length ${l}cm, width ${w}cm, height ${h}cm. What is its volume?`;
              answer = `${v}cm³`;
              expl = `${l} x ${w} x ${h} = ${v} (cm³).`;
              explEn = `${l} x ${w} x ${h} = ${v} (cm³).`;
          } else {
              const a = Math.floor(Math.random() * 5) + 2;
              const v = a * a * a;
              qText = `Hình lập phương có cạnh ${a}cm. Thể tích là bao nhiêu?`;
              qTextEn = `A cube has side ${a}cm. What is its volume?`;
              answer = `${v}cm³`;
              expl = `${a} x ${a} x ${a} = ${v} (cm³).`;
              explEn = `${a} x ${a} x ${a} = ${v} (cm³).`;
          }
      }
      
      if (qText !== '') {
          const finalQText = language === 'en' ? qTextEn : language === 'vi-en' ? `${qText} / ${qTextEn}` : qText;
          const finalQExpl = language === 'en' ? explEn : language === 'vi-en' ? `${expl} / ${explEn}` : expl;
          
          if (type === 'fill-in-blank' || type === 'short-answer') {
              return {
                  id: `geom-dyn-${index}`,
                  type: type,
                  text: finalQText,
                  correctAnswer: answer.replace(/[^0-9,.]/g, ''),
                  explanation: finalQExpl,
                  placeholder: language === 'en' ? 'Enter number...' : language === 'vi-en' ? 'Nhập số... / Enter number...' : 'Nhập số...'
              };
          }
          
          const options = new Set<string>();
          options.add(answer);
          const unit = answer.replace(/[0-9,.]/g, '');
          const val = parseFloat(answer.replace(/[^0-9,.]/g, ''));
          while (options.size < 4) {
              const wrongVal = val + Math.floor(Math.random() * 20) - 10;
              if (wrongVal > 0 && wrongVal !== val) {
                  options.add(`${wrongVal}${unit}`);
              }
          }
          
          return {
              id: `geom-dyn-${index}`,
              type: 'multiple-choice',
              text: finalQText,
              options: Array.from(options).sort(() => Math.random() - 0.5),
              correctAnswer: answer,
              explanation: finalQExpl
          };
      }
  }

  // Sample data for geometry questions
  const questionsByGrade: Record<number, any[]> = {
    1: [
      { text: "Hình bên dưới là hình gì?", textEn: "What shape is this?", answer: "Hình vuông", answerEn: "Square", options: ["Hình vuông", "Hình tròn", "Hình tam giác", "Hình chữ nhật"], optionsEn: ["Square", "Circle", "Triangle", "Rectangle"], expl: "Đây là hình vuông vì có 4 cạnh bằng nhau.", explEn: "This is a square because it has 4 equal sides.", img: squareSvg },
      { text: "Hình bên dưới là hình gì?", textEn: "What shape is this?", answer: "Hình tam giác", answerEn: "Triangle", options: ["Hình vuông", "Hình tròn", "Hình tam giác", "Hình chữ nhật"], optionsEn: ["Square", "Circle", "Triangle", "Rectangle"], expl: "Đây là hình tam giác vì có 3 cạnh.", explEn: "This is a triangle because it has 3 sides.", img: triangleSvg },
      { text: "Hình bên dưới là hình gì?", textEn: "What shape is this?", answer: "Hình tròn", answerEn: "Circle", options: ["Hình vuông", "Hình tròn", "Hình tam giác", "Hình chữ nhật"], optionsEn: ["Square", "Circle", "Triangle", "Rectangle"], expl: "Đây là hình tròn.", explEn: "This is a circle.", img: circleSvg },
      { text: "Hình vuông có mấy cạnh?", textEn: "How many sides does a square have?", answer: "4", answerEn: "4", options: ["3", "4", "5", "2"], optionsEn: ["3", "4", "5", "2"], expl: "Hình vuông có 4 cạnh bằng nhau.", explEn: "A square has 4 equal sides." },
      { text: "Hình tam giác có mấy cạnh?", textEn: "How many sides does a triangle have?", answer: "3", answerEn: "3", options: ["3", "4", "2", "5"], optionsEn: ["3", "4", "2", "5"], expl: "Hình tam giác có 3 cạnh.", explEn: "A triangle has 3 sides." },
      { text: "Quả bóng đá có dạng hình gì?", textEn: "What shape is a soccer ball?", answer: "Khối cầu", answerEn: "Sphere", options: ["Khối cầu", "Khối lập phương", "Khối hộp chữ nhật", "Hình tròn"], optionsEn: ["Sphere", "Cube", "Rectangular prism", "Circle"], expl: "Quả bóng có dạng khối cầu.", explEn: "A ball is a sphere." },
      { text: "Hộp quà thường có dạng hình gì?", textEn: "What shape is a gift box usually?", answer: "Khối lập phương", answerEn: "Cube", options: ["Khối lập phương", "Khối cầu", "Hình tròn", "Hình tam giác"], optionsEn: ["Cube", "Sphere", "Circle", "Triangle"], expl: "Hộp quà thường có dạng khối lập phương hoặc khối hộp chữ nhật.", explEn: "A gift box is usually a cube or rectangular prism." },
      { text: "Viên gạch lát nền thường có hình gì?", textEn: "What shape is a floor tile usually?", answer: "Hình vuông", answerEn: "Square", options: ["Hình vuông", "Hình tròn", "Hình tam giác", "Khối cầu"], optionsEn: ["Square", "Circle", "Triangle", "Sphere"], expl: "Viên gạch lát nền thường có dạng hình vuông.", explEn: "A floor tile is usually a square." },
      { text: "Quyển sách có dạng hình gì?", textEn: "What shape is a book?", answer: "Hình chữ nhật", answerEn: "Rectangle", options: ["Hình vuông", "Hình tròn", "Hình chữ nhật", "Hình tam giác"], optionsEn: ["Square", "Circle", "Rectangle", "Triangle"], expl: "Quyển sách thường có dạng hình chữ nhật.", explEn: "A book is usually a rectangle." },
      { text: "Bánh xe có dạng hình gì?", textEn: "What shape is a wheel?", answer: "Hình tròn", answerEn: "Circle", options: ["Hình vuông", "Hình tròn", "Hình chữ nhật", "Khối cầu"], optionsEn: ["Square", "Circle", "Rectangle", "Sphere"], expl: "Bánh xe có dạng hình tròn để dễ lăn.", explEn: "A wheel is a circle so it can roll easily." },
      { text: "Mặt bàn học thường có hình gì?", textEn: "What shape is a desk surface usually?", answer: "Hình chữ nhật", answerEn: "Rectangle", options: ["Hình chữ nhật", "Hình tròn", "Hình tam giác", "Khối cầu"], optionsEn: ["Rectangle", "Circle", "Triangle", "Sphere"], expl: "Mặt bàn thường có dạng hình chữ nhật.", explEn: "A desk surface is usually a rectangle." },
      { text: "Biển báo giao thông hình tam giác có mấy góc?", textEn: "How many corners does a triangular traffic sign have?", answer: "3", answerEn: "3", options: ["2", "3", "4", "5"], optionsEn: ["2", "3", "4", "5"], expl: "Hình tam giác luôn có 3 góc.", explEn: "A triangle always has 3 corners." },
      { text: "Đồng xu có dạng hình gì?", textEn: "What shape is a coin?", answer: "Hình tròn", answerEn: "Circle", options: ["Hình tròn", "Hình vuông", "Hình tam giác", "Hình chữ nhật"], optionsEn: ["Circle", "Square", "Triangle", "Rectangle"], expl: "Đồng xu có dạng hình tròn.", explEn: "A coin is a circle." },
      { text: "Cái bảng đen trong lớp có hình gì?", textEn: "What shape is the blackboard in the classroom?", answer: "Hình chữ nhật", answerEn: "Rectangle", options: ["Hình chữ nhật", "Hình vuông", "Hình tròn", "Hình tam giác"], optionsEn: ["Rectangle", "Square", "Circle", "Triangle"], expl: "Bảng đen thường có dạng hình chữ nhật.", explEn: "A blackboard is usually a rectangle." },
      { text: "Khối rubik có dạng hình gì?", textEn: "What shape is a Rubik's cube?", answer: "Khối lập phương", answerEn: "Cube", options: ["Khối lập phương", "Khối cầu", "Hình tròn", "Hình chữ nhật"], optionsEn: ["Cube", "Sphere", "Circle", "Rectangle"], expl: "Khối rubik là một khối lập phương.", explEn: "A Rubik's cube is a cube." },
      { text: "Cái tủ lạnh có dạng khối gì?", textEn: "What shape is a refrigerator?", answer: "Khối hộp chữ nhật", answerEn: "Rectangular prism", options: ["Khối hộp chữ nhật", "Khối lập phương", "Khối cầu", "Hình tròn"], optionsEn: ["Rectangular prism", "Cube", "Sphere", "Circle"], expl: "Tủ lạnh thường có dạng khối hộp chữ nhật.", explEn: "A refrigerator is usually a rectangular prism." },
      { text: "Lon nước ngọt có dạng khối gì?", textEn: "What shape is a soda can?", answer: "Khối trụ", answerEn: "Cylinder", options: ["Khối trụ", "Khối cầu", "Khối lập phương", "Khối hộp chữ nhật"], optionsEn: ["Cylinder", "Sphere", "Cube", "Rectangular prism"], expl: "Lon nước ngọt có dạng khối trụ.", explEn: "A soda can is a cylinder." },
      { text: "Cái nón lá có dạng hình gì?", textEn: "What shape is a conical hat?", answer: "Hình nón", answerEn: "Cone", options: ["Hình nón", "Hình tròn", "Hình tam giác", "Khối cầu"], optionsEn: ["Cone", "Circle", "Triangle", "Sphere"], expl: "Nón lá có dạng hình nón.", explEn: "A conical hat is a cone." }
    ],
    2: [
      { text: "Hình bên dưới là hình gì?", textEn: "What shape is this?", answer: "Hình chữ nhật", answerEn: "Rectangle", options: ["Hình vuông", "Hình tròn", "Hình tam giác", "Hình chữ nhật"], optionsEn: ["Square", "Circle", "Triangle", "Rectangle"], expl: "Đây là hình chữ nhật.", explEn: "This is a rectangle.", img: rectangleSvg },
      { text: "Hình vuông có bao nhiêu đỉnh?", textEn: "How many vertices does a square have?", answer: "4", answerEn: "4", options: ["3", "4", "5", "6"], optionsEn: ["3", "4", "5", "6"], expl: "Hình vuông có 4 đỉnh và 4 cạnh.", explEn: "A square has 4 vertices and 4 sides.", img: squareSvg },
      { text: "Hình tam giác có bao nhiêu đỉnh?", textEn: "How many vertices does a triangle have?", answer: "3", answerEn: "3", options: ["3", "4", "5", "6"], optionsEn: ["3", "4", "5", "6"], expl: "Hình tam giác có 3 đỉnh.", explEn: "A triangle has 3 vertices.", img: triangleSvg },
      { text: "Đường gấp khúc ABCD gồm mấy đoạn thẳng?", textEn: "How many segments does the polyline ABCD have?", answer: "3", answerEn: "3", options: ["2", "3", "4", "5"], optionsEn: ["2", "3", "4", "5"], expl: "Gồm đoạn AB, BC và CD.", explEn: "It includes segments AB, BC, and CD." },
      { text: "Hình tứ giác có bao nhiêu đỉnh?", textEn: "How many vertices does a quadrilateral have?", answer: "4", answerEn: "4", options: ["3", "4", "5", "6"], optionsEn: ["3", "4", "5", "6"], expl: "Hình tứ giác có 4 đỉnh và 4 cạnh.", explEn: "A quadrilateral has 4 vertices and 4 sides." },
      { text: "Ba điểm thẳng hàng là ba điểm cùng nằm trên một...?", textEn: "Three collinear points are three points that lie on the same...?", answer: "Đường thẳng", answerEn: "Line", options: ["Đường thẳng", "Đường cong", "Hình tròn", "Đoạn thẳng"], optionsEn: ["Line", "Curve", "Circle", "Segment"], expl: "Ba điểm thẳng hàng cùng nằm trên một đường thẳng.", explEn: "Three collinear points lie on the same line." },
      { text: "Hình chữ nhật có mấy góc vuông?", textEn: "How many right angles does a rectangle have?", answer: "4", answerEn: "4", options: ["2", "3", "4", "5"], optionsEn: ["2", "3", "4", "5"], expl: "Hình chữ nhật có 4 góc vuông.", explEn: "A rectangle has 4 right angles." },
      { text: "Khối trụ có mấy mặt đáy?", textEn: "How many bases does a cylinder have?", answer: "2", answerEn: "2", options: ["1", "2", "3", "4"], optionsEn: ["1", "2", "3", "4"], expl: "Khối trụ có 2 mặt đáy là hình tròn.", explEn: "A cylinder has 2 circular bases." },
      { text: "Quả địa cầu có dạng khối gì?", textEn: "What shape is a globe?", answer: "Khối cầu", answerEn: "Sphere", options: ["Khối trụ", "Khối cầu", "Khối lập phương", "Hình tròn"], optionsEn: ["Cylinder", "Sphere", "Cube", "Circle"], expl: "Quả địa cầu có dạng khối cầu.", explEn: "A globe is a sphere." },
      { text: "Đoạn thẳng có mấy điểm đầu mút?", textEn: "How many endpoints does a segment have?", answer: "2", answerEn: "2", options: ["1", "2", "3", "0"], optionsEn: ["1", "2", "3", "0"], expl: "Đoạn thẳng bị giới hạn bởi 2 điểm đầu mút.", explEn: "A segment is bounded by 2 endpoints." },
      { text: "Hình tứ giác có mấy cạnh?", textEn: "How many sides does a quadrilateral have?", answer: "4", answerEn: "4", options: ["3", "4", "5", "6"], optionsEn: ["3", "4", "5", "6"], expl: "Tứ giác là hình có 4 cạnh.", explEn: "A quadrilateral is a shape with 4 sides." },
      { text: "Độ dài đường gấp khúc bằng tổng độ dài các...?", textEn: "The length of a polyline equals the sum of the lengths of its...?", answer: "Đoạn thẳng", answerEn: "Segments", options: ["Đoạn thẳng", "Đường thẳng", "Đỉnh", "Góc"], optionsEn: ["Segments", "Lines", "Vertices", "Angles"], expl: "Độ dài đường gấp khúc bằng tổng độ dài các đoạn thẳng tạo nên nó.", explEn: "The length of a polyline equals the sum of the lengths of its segments." },
      { text: "Hình vuông có 4 cạnh như thế nào với nhau?", textEn: "How are the 4 sides of a square related?", answer: "Bằng nhau", answerEn: "Equal", options: ["Bằng nhau", "Khác nhau", "Song song", "Vuông góc"], optionsEn: ["Equal", "Different", "Parallel", "Perpendicular"], expl: "Hình vuông có 4 cạnh bằng nhau.", explEn: "A square has 4 equal sides." },
      { text: "Hình chữ nhật có 2 cạnh dài như thế nào với nhau?", textEn: "How are the 2 long sides of a rectangle related?", answer: "Bằng nhau", answerEn: "Equal", options: ["Bằng nhau", "Khác nhau", "Cắt nhau", "Vuông góc"], optionsEn: ["Equal", "Different", "Intersecting", "Perpendicular"], expl: "Hình chữ nhật có 2 cạnh dài bằng nhau và 2 cạnh ngắn bằng nhau.", explEn: "A rectangle has 2 equal long sides and 2 equal short sides." },
      { text: "Hình gồm 3 đoạn thẳng khép kín gọi là hình gì?", textEn: "A closed shape with 3 segments is called what?", answer: "Hình tam giác", answerEn: "Triangle", options: ["Hình tam giác", "Hình tứ giác", "Hình vuông", "Hình tròn"], optionsEn: ["Triangle", "Quadrilateral", "Square", "Circle"], expl: "Hình tam giác là hình khép kín tạo bởi 3 đoạn thẳng.", explEn: "A triangle is a closed shape formed by 3 segments." },
      { text: "Hình tứ giác có thể có mấy góc vuông?", textEn: "How many right angles can a quadrilateral have?", answer: "Có thể 0, 1, 2, 3 hoặc 4", answerEn: "Can be 0, 1, 2, 3 or 4", options: ["Chỉ 4", "Chỉ 0", "Có thể 0, 1, 2, 3 hoặc 4", "Chỉ 2"], optionsEn: ["Only 4", "Only 0", "Can be 0, 1, 2, 3 or 4", "Only 2"], expl: "Hình tứ giác có thể không có góc vuông nào, hoặc có 1, 2, 3, 4 góc vuông.", explEn: "A quadrilateral can have 0, 1, 2, 3, or 4 right angles." },
      { text: "Đường thẳng có bị giới hạn ở hai đầu không?", textEn: "Is a line bounded at both ends?", answer: "Không", answerEn: "No", options: ["Có", "Không", "Chỉ một đầu", "Tùy lúc"], optionsEn: ["Yes", "No", "Only one end", "Depends"], expl: "Đường thẳng kéo dài mãi mãi về hai phía.", explEn: "A line extends infinitely in both directions." }

    ],
    3: [
      { text: "Góc trong hình bên dưới là góc gì?", textEn: "What angle is this?", answer: "Góc vuông", answerEn: "Right angle", options: ["Góc nhọn", "Góc tù", "Góc vuông", "Góc bẹt"], optionsEn: ["Acute angle", "Obtuse angle", "Right angle", "Straight angle"], expl: "Đây là góc vuông (90 độ).", explEn: "This is a right angle (90 degrees).", img: rightAngleSvg },
      { text: "Hình chữ nhật có chiều dài 5cm, chiều rộng 3cm. Chu vi là bao nhiêu?", textEn: "A rectangle has length 5cm, width 3cm. What is its perimeter?", answer: "16cm", answerEn: "16cm", options: ["15cm", "16cm", "8cm", "10cm"], optionsEn: ["15cm", "16cm", "8cm", "10cm"], expl: "(5 + 3) x 2 = 16 (cm).", explEn: "(5 + 3) x 2 = 16 (cm).", img: rectangleSvg },
      { text: "Hình vuông có cạnh 4cm. Diện tích là?", textEn: "A square has side 4cm. What is its area?", answer: "16cm²", answerEn: "16cm²", options: ["16cm²", "12cm²", "8cm²", "20cm²"], optionsEn: ["16cm²", "12cm²", "8cm²", "20cm²"], expl: "4 x 4 = 16 (cm²).", explEn: "4 x 4 = 16 (cm²).", img: squareSvg },
      { text: "Góc vuông thường được kiểm tra bằng dụng cụ gì?", textEn: "What tool is usually used to check a right angle?", answer: "Ê-ke", answerEn: "Set square", options: ["Thước kẻ", "Ê-ke", "Com-pa", "Bút chì"], optionsEn: ["Ruler", "Set square", "Compass", "Pencil"], expl: "Dùng Ê-ke để kiểm tra góc vuông.", explEn: "Use a set square to check a right angle." },
      { text: "Góc lớn hơn góc vuông là góc gì?", textEn: "What angle is larger than a right angle?", answer: "Góc tù", answerEn: "Obtuse angle", options: ["Góc nhọn", "Góc tù", "Góc bẹt", "Góc vuông"], optionsEn: ["Acute angle", "Obtuse angle", "Straight angle", "Right angle"], expl: "Góc tù lớn hơn góc vuông.", explEn: "An obtuse angle is larger than a right angle." },
      { text: "Góc nhỏ hơn góc vuông là góc gì?", textEn: "What angle is smaller than a right angle?", answer: "Góc nhọn", answerEn: "Acute angle", options: ["Góc nhọn", "Góc tù", "Góc bẹt", "Góc vuông"], optionsEn: ["Acute angle", "Obtuse angle", "Straight angle", "Right angle"], expl: "Góc nhọn nhỏ hơn góc vuông.", explEn: "An acute angle is smaller than a right angle." },
      { text: "Chu vi hình vuông có cạnh 5cm là bao nhiêu?", textEn: "What is the perimeter of a square with side 5cm?", answer: "20cm", answerEn: "20cm", options: ["15cm", "20cm", "25cm", "10cm"], optionsEn: ["15cm", "20cm", "25cm", "10cm"], expl: "5 x 4 = 20 (cm).", explEn: "5 x 4 = 20 (cm)." },
      { text: "Diện tích hình chữ nhật có chiều dài 6cm, chiều rộng 4cm là?", textEn: "What is the area of a rectangle with length 6cm, width 4cm?", answer: "24cm²", answerEn: "24cm²", options: ["20cm²", "24cm²", "10cm²", "36cm²"], optionsEn: ["20cm²", "24cm²", "10cm²", "36cm²"], expl: "6 x 4 = 24 (cm²).", explEn: "6 x 4 = 24 (cm²)." },
      { text: "Hình tròn có bao nhiêu tâm?", textEn: "How many centers does a circle have?", answer: "1", answerEn: "1", options: ["1", "2", "3", "Vô số"], optionsEn: ["1", "2", "3", "Infinite"], expl: "Mỗi hình tròn chỉ có 1 tâm duy nhất.", explEn: "Every circle has exactly 1 center." },
      { text: "Bán kính hình tròn bằng một nửa...?", textEn: "The radius of a circle is half of the...?", answer: "Đường kính", answerEn: "Diameter", options: ["Đường kính", "Chu vi", "Diện tích", "Cạnh"], optionsEn: ["Diameter", "Perimeter", "Area", "Side"], expl: "Bán kính bằng 1/2 đường kính.", explEn: "Radius is 1/2 of the diameter." },
      { text: "Sân trường hình chữ nhật có chiều dài 50m, chiều rộng 30m. Chu vi sân trường là?", textEn: "A rectangular school yard has length 50m, width 30m. What is its perimeter?", answer: "160m", answerEn: "160m", options: ["160m", "80m", "1500m", "100m"], optionsEn: ["160m", "80m", "1500m", "100m"], expl: "(50 + 30) x 2 = 160 (m).", explEn: "(50 + 30) x 2 = 160 (m)." },
      { text: "Một viên gạch hình vuông có cạnh 40cm. Chu vi viên gạch là?", textEn: "A square tile has side 40cm. What is its perimeter?", answer: "160cm", answerEn: "160cm", options: ["160cm", "80cm", "1600cm", "120cm"], optionsEn: ["160cm", "80cm", "1600cm", "120cm"], expl: "40 x 4 = 160 (cm).", explEn: "40 x 4 = 160 (cm)." },
      { text: "Điểm ở chính giữa của đường kính gọi là gì?", textEn: "What is the point exactly in the middle of a diameter called?", answer: "Tâm", answerEn: "Center", options: ["Tâm", "Bán kính", "Đỉnh", "Góc"], optionsEn: ["Center", "Radius", "Vertex", "Angle"], expl: "Tâm là trung điểm của đường kính.", explEn: "The center is the midpoint of the diameter." }
    ],
    4: [
      { text: "Hai đường thẳng trong hình bên dưới là hai đường thẳng...", textEn: "The two lines below are...", answer: "Song song", answerEn: "Parallel", options: ["Cắt nhau", "Song song", "Vuông góc", "Trùng nhau"], optionsEn: ["Intersecting", "Parallel", "Perpendicular", "Coincident"], expl: "Hai đường thẳng song song không bao giờ cắt nhau.", explEn: "Parallel lines never intersect.", img: parallelSvg },
      { text: "Góc bẹt có số đo bằng bao nhiêu độ?", textEn: "What is the measure of a straight angle in degrees?", answer: "180", answerEn: "180", options: ["90", "180", "60", "360"], optionsEn: ["90", "180", "60", "360"], expl: "Góc bẹt bằng hai góc vuông, là 180 độ.", explEn: "A straight angle is equal to two right angles, which is 180 degrees." },
      { text: "Góc vuông có số đo bằng bao nhiêu độ?", textEn: "What is the measure of a right angle in degrees?", answer: "90", answerEn: "90", options: ["90", "180", "60", "45"], optionsEn: ["90", "180", "60", "45"], expl: "Góc vuông có số đo là 90 độ.", explEn: "A right angle measures 90 degrees.", img: rightAngleSvg },
      { text: "Hai đường thẳng song song là hai đường thẳng...", textEn: "Two parallel lines are two lines that...", answer: "Không bao giờ cắt nhau", answerEn: "Never intersect", options: ["Cắt nhau tại 1 điểm", "Không bao giờ cắt nhau", "Vuông góc với nhau", "Trùng nhau"], optionsEn: ["Intersect at 1 point", "Never intersect", "Are perpendicular", "Are coincident"], expl: "Hai đường thẳng song song không bao giờ cắt nhau.", explEn: "Parallel lines never intersect." },
      { text: "Hình thoi có hai đường chéo...", textEn: "A rhombus has two diagonals that are...", answer: "Vuông góc với nhau", answerEn: "Perpendicular to each other", options: ["Bằng nhau", "Vuông góc với nhau", "Song song", "Không cắt nhau"], optionsEn: ["Equal", "Perpendicular to each other", "Parallel", "Do not intersect"], expl: "Hình thoi có hai đường chéo vuông góc với nhau và cắt nhau tại trung điểm mỗi đường.", explEn: "A rhombus has two diagonals that are perpendicular to each other and bisect each other." },
      { text: "Hình bình hành có các cặp cạnh đối diện...", textEn: "A parallelogram has opposite sides that are...", answer: "Song song và bằng nhau", answerEn: "Parallel and equal", options: ["Chỉ song song", "Chỉ bằng nhau", "Song song và bằng nhau", "Vuông góc"], optionsEn: ["Only parallel", "Only equal", "Parallel and equal", "Perpendicular"], expl: "Hình bình hành có các cặp cạnh đối diện song song và bằng nhau.", explEn: "A parallelogram has opposite sides that are parallel and equal." },
      { text: "Hai đường thẳng vuông góc tạo thành mấy góc vuông?", textEn: "How many right angles do two perpendicular lines form?", answer: "4", answerEn: "4", options: ["1", "2", "3", "4"], optionsEn: ["1", "2", "3", "4"], expl: "Hai đường thẳng vuông góc cắt nhau tạo thành 4 góc vuông.", explEn: "Two perpendicular lines intersect to form 4 right angles." },
      { text: "Diện tích hình bình hành bằng...", textEn: "The area of a parallelogram is...", answer: "Đáy nhân chiều cao", answerEn: "Base times height", options: ["Đáy nhân chiều cao", "Đáy cộng chiều cao", "Đáy nhân chiều cao chia 2", "Cạnh nhân cạnh"], optionsEn: ["Base times height", "Base plus height", "Base times height divided by 2", "Side times side"], expl: "S = a x h.", explEn: "S = a x h." },
      { text: "Diện tích hình thoi bằng...", textEn: "The area of a rhombus is...", answer: "Tích hai đường chéo chia 2", answerEn: "Product of two diagonals divided by 2", options: ["Tích hai đường chéo", "Tích hai đường chéo chia 2", "Tổng hai đường chéo", "Cạnh nhân cạnh"], optionsEn: ["Product of two diagonals", "Product of two diagonals divided by 2", "Sum of two diagonals", "Side times side"], expl: "S = (m x n) : 2.", explEn: "S = (m x n) : 2." },
      { text: "Hình thoi có mấy cạnh bằng nhau?", textEn: "How many equal sides does a rhombus have?", answer: "4", answerEn: "4", options: ["2", "3", "4", "Không có"], optionsEn: ["2", "3", "4", "None"], expl: "Hình thoi có 4 cạnh bằng nhau.", explEn: "A rhombus has 4 equal sides." },
      { text: "Một mảnh đất hình bình hành có độ dài đáy 20m, chiều cao 10m. Diện tích mảnh đất là?", textEn: "A parallelogram-shaped plot of land has a base of 20m and a height of 10m. What is its area?", answer: "200m²", answerEn: "200m²", options: ["200m²", "100m²", "30m²", "60m²"], optionsEn: ["200m²", "100m²", "30m²", "60m²"], expl: "20 x 10 = 200 (m²).", explEn: "20 x 10 = 200 (m²)." },
      { text: "Một tấm kính hình thoi có hai đường chéo là 10cm và 8cm. Diện tích tấm kính là?", textEn: "A rhombus-shaped glass has diagonals of 10cm and 8cm. What is its area?", answer: "40cm²", answerEn: "40cm²", options: ["80cm²", "40cm²", "18cm²", "36cm²"], optionsEn: ["80cm²", "40cm²", "18cm²", "36cm²"], expl: "(10 x 8) : 2 = 40 (cm²).", explEn: "(10 x 8) : 2 = 40 (cm²)." }
    ],
    5: [
      { text: "Muốn tính diện tích hình tam giác ta làm thế nào?", textEn: "How do you calculate the area of a triangle?", answer: "Đáy nhân chiều cao chia 2", answerEn: "Base times height divided by 2", options: ["Đáy nhân chiều cao", "Đáy nhân chiều cao chia 2", "Đáy cộng chiều cao nhân 2", "Cạnh nhân cạnh"], optionsEn: ["Base times height", "Base times height divided by 2", "Base plus height times 2", "Side times side"], expl: "S = (a x h) : 2", explEn: "S = (a x h) : 2", img: triangleSvg },
      { text: "Hình lập phương có mấy mặt?", textEn: "How many faces does a cube have?", answer: "6", answerEn: "6", options: ["4", "6", "8", "12"], optionsEn: ["4", "6", "8", "12"], expl: "Hình lập phương có 6 mặt là các hình vuông bằng nhau.", explEn: "A cube has 6 equal square faces." },
      { text: "Công thức tính chu vi hình tròn bán kính r là?", textEn: "What is the formula for the perimeter of a circle with radius r?", answer: "r x 2 x 3,14", answerEn: "r x 2 x 3.14", options: ["r x 3,14", "r x r x 3,14", "r x 2 x 3,14", "d x 3,14 : 2"], optionsEn: ["r x 3.14", "r x r x 3.14", "r x 2 x 3.14", "d x 3.14 : 2"], expl: "C = r x 2 x 3,14 hoặc C = d x 3,14.", explEn: "C = r x 2 x 3.14 or C = d x 3.14.", img: circleSvg },
      { text: "Diện tích hình thang bằng...", textEn: "The area of a trapezoid is...", answer: "Tổng hai đáy nhân chiều cao chia 2", answerEn: "Sum of two bases times height divided by 2", options: ["Tổng hai đáy nhân chiều cao", "Tổng hai đáy nhân chiều cao chia 2", "Đáy lớn nhân chiều cao", "Đáy bé nhân chiều cao"], optionsEn: ["Sum of two bases times height", "Sum of two bases times height divided by 2", "Large base times height", "Small base times height"], expl: "S = (a + b) x h : 2.", explEn: "S = (a + b) x h : 2." },
      { text: "Thể tích hình hộp chữ nhật bằng...", textEn: "The volume of a rectangular prism is...", answer: "Dài x Rộng x Cao", answerEn: "Length x Width x Height", options: ["Dài x Rộng", "Dài x Rộng x Cao", "Dài + Rộng + Cao", "Chu vi đáy x Cao"], optionsEn: ["Length x Width", "Length x Width x Height", "Length + Width + Height", "Base perimeter x Height"], expl: "V = a x b x c.", explEn: "V = a x b x c." },
      { text: "Thể tích hình lập phương cạnh a là...", textEn: "The volume of a cube with side a is...", answer: "a x a x a", answerEn: "a x a x a", options: ["a x 3", "a x a x 6", "a x a x a", "a x a x 4"], optionsEn: ["a x 3", "a x a x 6", "a x a x a", "a x a x 4"], expl: "V = a x a x a.", explEn: "V = a x a x a." },
      { text: "Diện tích toàn phần hình lập phương cạnh a là...", textEn: "The total surface area of a cube with side a is...", answer: "a x a x 6", answerEn: "a x a x 6", options: ["a x a x 4", "a x a x 6", "a x a x a", "a x 6"], optionsEn: ["a x a x 4", "a x a x 6", "a x a x a", "a x 6"], expl: "Stp = a x a x 6.", explEn: "Stp = a x a x 6." },
      { text: "Hình hộp chữ nhật có mấy đỉnh?", textEn: "How many vertices does a rectangular prism have?", answer: "8", answerEn: "8", options: ["4", "6", "8", "12"], optionsEn: ["4", "6", "8", "12"], expl: "Hình hộp chữ nhật có 8 đỉnh.", explEn: "A rectangular prism has 8 vertices." },
      { text: "Diện tích xung quanh hình hộp chữ nhật bằng...", textEn: "The lateral surface area of a rectangular prism is...", answer: "Chu vi đáy nhân chiều cao", answerEn: "Base perimeter times height", options: ["Chu vi đáy nhân chiều cao", "Diện tích đáy nhân chiều cao", "Dài nhân rộng", "Tổng 3 kích thước"], optionsEn: ["Base perimeter times height", "Base area times height", "Length times width", "Sum of 3 dimensions"], expl: "Sxq = Chu vi đáy x Chiều cao.", explEn: "Sxq = Base perimeter x Height." },
      { text: "Đường kính hình tròn là 6cm, chu vi là bao nhiêu?", textEn: "The diameter of a circle is 6cm, what is its perimeter?", answer: "18,84cm", answerEn: "18.84cm", options: ["18,84cm", "9,42cm", "28,26cm", "37,68cm"], optionsEn: ["18.84cm", "9.42cm", "28.26cm", "37.68cm"], expl: "C = d x 3,14 = 6 x 3,14 = 18,84 (cm).", explEn: "C = d x 3.14 = 6 x 3.14 = 18.84 (cm)." },
      { text: "Một bể cá hình hộp chữ nhật có chiều dài 2m, chiều rộng 1m, chiều cao 1m. Thể tích bể cá là?", textEn: "A rectangular fish tank has length 2m, width 1m, height 1m. What is its volume?", answer: "2m³", answerEn: "2m³", options: ["2m³", "4m³", "3m³", "1m³"], optionsEn: ["2m³", "4m³", "3m³", "1m³"], expl: "V = 2 x 1 x 1 = 2 (m³).", explEn: "V = 2 x 1 x 1 = 2 (m³)." },
      { text: "Một hình tam giác có đáy 10cm, chiều cao 5cm. Diện tích là?", textEn: "A triangle has base 10cm, height 5cm. What is its area?", answer: "25cm²", answerEn: "25cm²", options: ["50cm²", "25cm²", "15cm²", "30cm²"], optionsEn: ["50cm²", "25cm²", "15cm²", "30cm²"], expl: "S = (10 x 5) : 2 = 25 (cm²).", explEn: "S = (10 x 5) : 2 = 25 (cm²)." }
    ]
  };

  // Use a pseudo-random shuffle based on gradeId and topicId to ensure we get different questions
  // but for simplicity here we just use the index directly. Since there are 10 questions and we ask 10,
  // index % length will pick all 10 unique questions!
  const gradeQs = questionsByGrade[gradeId] || questionsByGrade[1];
  const q = gradeQs[index % gradeQs.length];

  const qText = language === 'en' ? q.textEn : language === 'vi-en' ? `${q.text} / ${q.textEn}` : q.text;
  const qAnswer = language === 'en' ? q.answerEn : language === 'vi-en' ? `${q.answer} / ${q.answerEn}` : q.answer;
  const qExpl = language === 'en' ? q.explEn : language === 'vi-en' ? `${q.expl} / ${q.explEn}` : q.expl;
  const qOptions = language === 'en' ? q.optionsEn : language === 'vi-en' ? q.options.map((o: string, i: number) => `${o} / ${q.optionsEn[i]}`) : q.options;

  // Adapt to types
  if (type === 'matching') {
    // Pick 4 random questions from the grade to form pairs with unique answers
    const shuffledQs = [...gradeQs].sort(() => Math.random() - 0.5);
    const selectedQs = [];
    const usedAnswers = new Set<string>();
    
    for (const sq of shuffledQs) {
      const sqAnswer = language === 'en' ? sq.answerEn : language === 'vi-en' ? `${sq.answer} / ${sq.answerEn}` : sq.answer;
      if (!usedAnswers.has(sqAnswer)) {
        usedAnswers.add(sqAnswer);
        selectedQs.push(sq);
        if (selectedQs.length === 4) break;
      }
    }
    
    // Fallback if not enough unique answers
    if (selectedQs.length < 4) {
      for (const sq of shuffledQs) {
        if (selectedQs.length === 4) break;
        if (!selectedQs.includes(sq)) {
          selectedQs.push(sq);
        }
      }
    }

    const pairs = selectedQs.map(sq => {
      const sqText = language === 'en' ? sq.textEn.replace('What shape is this?', 'Shape with feature: ' + sq.explEn) :
                     language === 'vi-en' ? `${sq.text.replace('Hình bên dưới là hình gì?', 'Hình có đặc điểm: ' + sq.expl)} / ${sq.textEn.replace('What shape is this?', 'Shape with feature: ' + sq.explEn)}` :
                     sq.text.replace('Hình bên dưới là hình gì?', 'Hình có đặc điểm: ' + sq.expl);
      const sqAnswer = language === 'en' ? sq.answerEn : language === 'vi-en' ? `${sq.answer} / ${sq.answerEn}` : sq.answer;
      return {
        left: sqText,
        right: sqAnswer
      };
    });
    
    const mText = language === 'en' ? 'Match the question with the correct answer:' :
                  language === 'vi-en' ? 'Hãy ghép câu hỏi với đáp án đúng: / Match the question with the correct answer:' :
                  'Hãy ghép câu hỏi với đáp án đúng:';
    const mExpl = language === 'en' ? 'You matched all pairs correctly!' :
                  language === 'vi-en' ? 'Bạn đã ghép đúng tất cả các cặp! / You matched all pairs correctly!' :
                  'Bạn đã ghép đúng tất cả các cặp!';
                  
    return {
      id: `geo-${index}`,
      type: 'matching',
      text: mText,
      correctAnswer: 'matching',
      explanation: mExpl,
      pairs
    };
  }

  if (type === 'true-false') {
    const isCorrect = Math.random() > 0.5;
    const displayedAnswer = isCorrect ? qAnswer : (qOptions.find((o: string) => o !== qAnswer) || "Sai / False");
    
    const tfText = language === 'en' ? `Is the following statement TRUE or FALSE?\n\nQuestion: ${q.textEn}\nAnswer: ${displayedAnswer}` :
                   language === 'vi-en' ? `Khẳng định sau ĐÚNG hay SAI? / Is the following statement TRUE or FALSE?\n\nHỏi/Question: ${q.text} / ${q.textEn}\nĐáp án/Answer: ${displayedAnswer}` :
                   `Khẳng định sau ĐÚNG hay SAI?\n\nHỏi: ${q.text}\nĐáp án: ${displayedAnswer}`;
                   
    return {
      id: `geo-${index}`,
      type: 'true-false',
      text: tfText,
      correctAnswer: isCorrect ? 'true' : 'false',
      explanation: qExpl,
      imageUrl: q.img
    };
  }

  if (type === 'fill-in-blank' || type === 'short-answer') {
    return {
      id: `geo-${index}`,
      type: type,
      text: qText,
      correctAnswer: qAnswer,
      explanation: qExpl,
      placeholder: language === 'en' ? 'Enter your answer...' : language === 'vi-en' ? 'Nhập câu trả lời... / Enter your answer...' : 'Nhập câu trả lời...',
      imageUrl: q.img
    };
  }

  return {
    id: `geo-${index}`,
    type: 'multiple-choice',
    text: qText,
    options: qOptions.sort(() => Math.random() - 0.5),
    correctAnswer: qAnswer,
    explanation: qExpl,
    imageUrl: q.img
  };
}

function generateMeasurementQuestion(gradeId: number, levelId: string, type: QuestionType, index: number, language: string): Question {
  const isDynamic = Math.random() > 0.3;
  
  if (isDynamic) {
      let qText = '', qTextEn = '', answer = '', expl = '', explEn = '';
      
      if (gradeId === 1) {
          const qType = Math.floor(Math.random() * 2);
          if (qType === 0) {
              const a = Math.floor(Math.random() * 10) + 1;
              const b = Math.floor(Math.random() * 10) + 1;
              qText = `Sợi dây dài ${a}cm, nối thêm ${b}cm. Sợi dây dài tất cả bao nhiêu cm?`;
              qTextEn = `A string is ${a}cm long, add ${b}cm. How long is the string in total?`;
              answer = `${a + b}cm`;
              expl = `${a} + ${b} = ${a + b} (cm).`;
              explEn = `${a} + ${b} = ${a + b} (cm).`;
          } else {
              const a = Math.floor(Math.random() * 10) + 10;
              const b = Math.floor(Math.random() * 9) + 1;
              qText = `Sợi dây dài ${a}cm, cắt đi ${b}cm. Còn lại bao nhiêu cm?`;
              qTextEn = `A string is ${a}cm long, cut off ${b}cm. How much is left?`;
              answer = `${a - b}cm`;
              expl = `${a} - ${b} = ${a - b} (cm).`;
              explEn = `${a} - ${b} = ${a - b} (cm).`;
          }
      } else if (gradeId === 2) {
          const qType = Math.floor(Math.random() * 3);
          if (qType === 0) {
              const a = Math.floor(Math.random() * 20) + 5;
              const b = Math.floor(Math.random() * 10) + 2;
              qText = `Con chó nặng ${a}kg, con mèo nặng ${b}kg. Cả hai con nặng bao nhiêu kg?`;
              qTextEn = `A dog weighs ${a}kg, a cat weighs ${b}kg. How much do they weigh in total?`;
              answer = `${a + b}kg`;
              expl = `${a} + ${b} = ${a + b} (kg).`;
              explEn = `${a} + ${b} = ${a + b} (kg).`;
          } else if (qType === 1) {
              const a = Math.floor(Math.random() * 15) + 10;
              const b = Math.floor(Math.random() * 8) + 2;
              qText = `Thùng có ${a} lít nước, dùng hết ${b} lít. Còn lại bao nhiêu lít?`;
              qTextEn = `A tank has ${a} liters of water, used ${b} liters. How many liters are left?`;
              answer = `${a - b} lít`;
              expl = `${a} - ${b} = ${a - b} (lít).`;
              explEn = `${a} - ${b} = ${a - b} (liters).`;
          } else {
              const a = Math.floor(Math.random() * 5) + 7;
              const b = Math.floor(Math.random() * 3) + 1;
              qText = `Từ ${a} giờ sáng đến ${a + b} giờ sáng là mấy giờ?`;
              qTextEn = `From ${a} AM to ${a + b} AM is how many hours?`;
              answer = `${b} giờ`;
              expl = `${a + b} - ${a} = ${b} (giờ).`;
              explEn = `${a + b} - ${a} = ${b} (hours).`;
          }
      } else if (gradeId === 3) {
          const qType = Math.floor(Math.random() * 3);
          if (qType === 0) {
              const a = Math.floor(Math.random() * 5) + 2;
              const b = Math.floor(Math.random() * 800) + 100;
              qText = `Mẹ mua ${a} kg thịt và ${b} g cá. Hỏi mẹ mua tất cả bao nhiêu gam?`;
              qTextEn = `Mom bought ${a} kg of meat and ${b} g of fish. How many grams did she buy in total?`;
              answer = `${a * 1000 + b} g`;
              expl = `${a} kg = ${a * 1000} g. ${a * 1000} + ${b} = ${a * 1000 + b} (g).`;
              explEn = `${a} kg = ${a * 1000} g. ${a * 1000} + ${b} = ${a * 1000 + b} (g).`;
          } else if (qType === 1) {
              const a = Math.floor(Math.random() * 3) + 1;
              const b = Math.floor(Math.random() * 5) + 2;
              const c = Math.floor(Math.random() * 100) + 50;
              qText = `Một chai nước có ${a} lít. Rót ra ${b} cốc, mỗi cốc ${c} ml. Trong chai còn lại bao nhiêu ml?`;
              qTextEn = `A bottle has ${a} liters of water. Pour into ${b} cups, ${c} ml each. How many ml are left?`;
              const left = a * 1000 - b * c;
              answer = `${left} ml`;
              expl = `Rót ra: ${b} x ${c} = ${b * c} ml. Còn lại: ${a * 1000} - ${b * c} = ${left} ml.`;
              explEn = `Poured out: ${b} x ${c} = ${b * c} ml. Left: ${a * 1000} - ${b * c} = ${left} ml.`;
          } else {
              const a = Math.floor(Math.random() * 10) + 2;
              const b = Math.floor(Math.random() * 9) + 1;
              qText = `Đoạn thẳng AB dài ${a} cm ${b} mm. Hỏi đoạn thẳng AB dài bao nhiêu mm?`;
              qTextEn = `Segment AB is ${a} cm ${b} mm long. How long is segment AB in mm?`;
              answer = `${a * 10 + b} mm`;
              expl = `${a} cm = ${a * 10} mm. ${a * 10} + ${b} = ${a * 10 + b} (mm).`;
              explEn = `${a} cm = ${a * 10} mm. ${a * 10} + ${b} = ${a * 10 + b} (mm).`;
          }
      } else if (gradeId === 4) {
          const qType = Math.floor(Math.random() * 3);
          if (qType === 0) {
              const a = Math.floor(Math.random() * 5) + 2;
              const b = Math.floor(Math.random() * 8) + 1;
              qText = `Một xe tải chở ${a} tấn hàng, xe thứ hai chở ${b} tạ hàng. Cả hai xe chở bao nhiêu kg hàng?`;
              qTextEn = `A truck carries ${a} tons of goods, a second truck carries ${b} quintals. How many kg do they carry in total?`;
              answer = `${a * 1000 + b * 100} kg`;
              expl = `${a} tấn = ${a * 1000} kg. ${b} tạ = ${b * 100} kg. ${a * 1000} + ${b * 100} = ${a * 1000 + b * 100} (kg).`;
              explEn = `${a} tons = ${a * 1000} kg. ${b} quintals = ${b * 100} kg. ${a * 1000} + ${b * 100} = ${a * 1000 + b * 100} (kg).`;
          } else if (qType === 1) {
              const a = Math.floor(Math.random() * 5) + 2;
              const b = Math.floor(Math.random() * 40) + 10;
              qText = `${a} phút ${b} giây bằng bao nhiêu giây?`;
              qTextEn = `How many seconds is ${a} minutes ${b} seconds?`;
              answer = `${a * 60 + b}`;
              expl = `${a} phút = ${a * 60} giây. ${a * 60} + ${b} = ${a * 60 + b} (giây).`;
              explEn = `${a} minutes = ${a * 60} seconds. ${a * 60} + ${b} = ${a * 60 + b} (seconds).`;
          } else {
              const a = Math.floor(Math.random() * 10) + 2;
              qText = `${a} m² bằng bao nhiêu dm²?`;
              qTextEn = `How many dm² is ${a} m²?`;
              answer = `${a * 100}`;
              expl = `1 m² = 100 dm². ${a} m² = ${a * 100} dm².`;
              explEn = `1 m² = 100 dm². ${a} m² = ${a * 100} dm².`;
          }
      } else if (gradeId === 5) {
          const qType = Math.floor(Math.random() * 3);
          if (qType === 0) {
              const v = Math.floor(Math.random() * 30) + 20;
              const t = Math.floor(Math.random() * 3) + 2;
              qText = `Một ô tô đi với vận tốc ${v} km/giờ trong ${t} giờ. Quãng đường ô tô đi được là bao nhiêu km?`;
              qTextEn = `A car travels at ${v} km/h for ${t} hours. What is the distance traveled?`;
              answer = `${v * t} km`;
              expl = `Quãng đường = Vận tốc x Thời gian = ${v} x ${t} = ${v * t} (km).`;
              explEn = `Distance = Speed x Time = ${v} x ${t} = ${v * t} (km).`;
          } else if (qType === 1) {
              const p = (Math.floor(Math.random() * 4) + 1) * 10;
              const total = (Math.floor(Math.random() * 10) + 5) * 10;
              qText = `Tìm ${p}% của ${total} kg?`;
              qTextEn = `What is ${p}% of ${total} kg?`;
              answer = `${(total * p) / 100} kg`;
              expl = `${total} x ${p}% = ${(total * p) / 100} (kg).`;
              explEn = `${total} x ${p}% = ${(total * p) / 100} (kg).`;
          } else {
              const a = Math.floor(Math.random() * 5) + 2;
              qText = `Một bể nước có thể tích ${a} m³. Hỏi bể đó chứa được tối đa bao nhiêu lít nước?`;
              qTextEn = `A water tank has a volume of ${a} m³. What is the maximum number of liters of water it can hold?`;
              answer = `${a * 1000} lít`;
              expl = `1 m³ = 1000 dm³ = 1000 lít. ${a} m³ = ${a * 1000} lít.`;
              explEn = `1 m³ = 1000 dm³ = 1000 liters. ${a} m³ = ${a * 1000} liters.`;
          }
      }
      
      if (qText !== '') {
          const finalQText = language === 'en' ? qTextEn : language === 'vi-en' ? `${qText} / ${qTextEn}` : qText;
          const finalQExpl = language === 'en' ? explEn : language === 'vi-en' ? `${expl} / ${explEn}` : expl;
          
          if (type === 'fill-in-blank' || type === 'short-answer') {
              return {
                  id: `meas-dyn-${index}`,
                  type: type,
                  text: finalQText,
                  correctAnswer: answer.replace(/[^0-9,.]/g, ''),
                  explanation: finalQExpl,
                  placeholder: language === 'en' ? 'Enter number...' : language === 'vi-en' ? 'Nhập số... / Enter number...' : 'Nhập số...'
              };
          }
          
          const options = new Set<string>();
          options.add(answer);
          const unit = answer.replace(/[0-9,.]/g, '').trim();
          const val = parseFloat(answer.replace(/[^0-9,.]/g, ''));
          while (options.size < 4) {
              const wrongVal = val + Math.floor(Math.random() * 20) - 10;
              if (wrongVal > 0 && wrongVal !== val) {
                  options.add(unit ? `${wrongVal} ${unit}` : `${wrongVal}`);
              }
          }
          
          return {
              id: `meas-dyn-${index}`,
              type: 'multiple-choice',
              text: finalQText,
              options: Array.from(options).sort(() => Math.random() - 0.5),
              correctAnswer: answer,
              explanation: finalQExpl
          };
      }
  }

   const questionsByGrade: Record<number, any[]> = {
    1: [
      { text: "1 tuần lễ có mấy ngày?", textEn: "How many days are in a week?", answer: "7", answerEn: "7", options: ["5", "6", "7", "8"], optionsEn: ["5", "6", "7", "8"], expl: "Một tuần có 7 ngày: Thứ 2 đến Chủ nhật.", explEn: "A week has 7 days: Monday to Sunday." },
      { text: "Đồng hồ chỉ 12 giờ thì kim ngắn chỉ số mấy?", textEn: "When the clock shows 12 o'clock, which number does the short hand point to?", answer: "12", answerEn: "12", options: ["12", "6", "3", "1"], optionsEn: ["12", "6", "3", "1"], expl: "12 giờ đúng thì cả kim ngắn và kim dài đều chỉ số 12.", explEn: "At exactly 12 o'clock, both the short and long hands point to 12." },
      { text: "Gang tay của em dài khoảng bao nhiêu?", textEn: "How long is your hand span approximately?", answer: "15 cm", answerEn: "15 cm", options: ["15 cm", "1 m", "1 km", "1 mm"], optionsEn: ["15 cm", "1 m", "1 km", "1 mm"], expl: "Gang tay học sinh lớp 1 khoảng 10-15cm.", explEn: "A 1st grader's hand span is about 10-15cm." },
      { text: "Một ngày có mấy giờ?", textEn: "How many hours are in a day?", answer: "24", answerEn: "24", options: ["12", "24", "10", "60"], optionsEn: ["12", "24", "10", "60"], expl: "Một ngày có 24 giờ.", explEn: "A day has 24 hours." },
      { text: "Hôm nay là thứ Ba, ngày mai là thứ mấy?", textEn: "Today is Tuesday, what day is tomorrow?", answer: "Thứ Tư", answerEn: "Wednesday", options: ["Thứ Hai", "Thứ Tư", "Thứ Năm", "Chủ nhật"], optionsEn: ["Monday", "Wednesday", "Thursday", "Sunday"], expl: "Sau thứ Ba là thứ Tư.", explEn: "After Tuesday is Wednesday." },
      { text: "Sợi dây dài 10cm, cắt đi 3cm còn lại bao nhiêu?", textEn: "A string is 10cm long, cut off 3cm, how much is left?", answer: "7cm", answerEn: "7cm", options: ["7cm", "13cm", "6cm", "8cm"], optionsEn: ["7cm", "13cm", "6cm", "8cm"], expl: "10 - 3 = 7 (cm).", explEn: "10 - 3 = 7 (cm)." },
      { text: "Tháng 1 có bao nhiêu ngày?", textEn: "How many days are in January?", answer: "31", answerEn: "31", options: ["30", "31", "28", "29"], optionsEn: ["30", "31", "28", "29"], expl: "Tháng 1 có 31 ngày.", explEn: "January has 31 days." },
      { text: "Kim dài của đồng hồ chỉ phút hay chỉ giờ?", textEn: "Does the long hand of a clock point to minutes or hours?", answer: "Chỉ phút", answerEn: "Minutes", options: ["Chỉ phút", "Chỉ giờ", "Chỉ giây", "Chỉ ngày"], optionsEn: ["Minutes", "Hours", "Seconds", "Days"], expl: "Kim dài chỉ phút, kim ngắn chỉ giờ.", explEn: "The long hand points to minutes, the short hand points to hours." },
      { text: "1 chục bằng bao nhiêu?", textEn: "How much is 1 ten?", answer: "10", answerEn: "10", options: ["1", "10", "100", "12"], optionsEn: ["1", "10", "100", "12"], expl: "1 chục = 10.", explEn: "1 ten = 10." },
      { text: "Buổi sáng em đi học lúc mấy giờ?", textEn: "What time do you go to school in the morning?", answer: "7 giờ", answerEn: "7 o'clock", options: ["7 giờ", "12 giờ", "20 giờ", "24 giờ"], optionsEn: ["7 o'clock", "12 o'clock", "20 o'clock", "24 o'clock"], expl: "Học sinh thường đi học lúc 7 giờ sáng.", explEn: "Students usually go to school at 7 AM." },
      { text: "Hôm qua là thứ Hai, hôm nay là thứ mấy?", textEn: "Yesterday was Monday, what day is today?", answer: "Thứ Ba", answerEn: "Tuesday", options: ["Thứ Ba", "Chủ nhật", "Thứ Tư", "Thứ Năm"], optionsEn: ["Tuesday", "Sunday", "Wednesday", "Thursday"], expl: "Sau thứ Hai là thứ Ba.", explEn: "After Monday is Tuesday." },
      { text: "Một năm có bao nhiêu tháng?", textEn: "How many months are in a year?", answer: "12", answerEn: "12", options: ["10", "11", "12", "13"], optionsEn: ["10", "11", "12", "13"], expl: "Một năm có 12 tháng từ tháng 1 đến tháng 12.", explEn: "A year has 12 months from January to December." },
      { text: "Đồng hồ chỉ 6 giờ thì kim dài chỉ số mấy?", textEn: "When the clock shows 6 o'clock, which number does the long hand point to?", answer: "12", answerEn: "12", options: ["6", "12", "3", "9"], optionsEn: ["6", "12", "3", "9"], expl: "Khi giờ đúng, kim dài luôn chỉ số 12.", explEn: "On the hour, the long hand always points to 12." },
      { text: "Thước kẻ của em thường dài bao nhiêu?", textEn: "How long is your ruler usually?", answer: "20 cm", answerEn: "20 cm", options: ["20 cm", "2 m", "20 m", "2 km"], optionsEn: ["20 cm", "2 m", "20 m", "2 km"], expl: "Thước kẻ học sinh thường dài 20cm hoặc 30cm.", explEn: "A student ruler is usually 20cm or 30cm long." },
      { text: "Tháng 2 thường có bao nhiêu ngày?", textEn: "How many days does February usually have?", answer: "28", answerEn: "28", options: ["30", "31", "28", "29"], optionsEn: ["30", "31", "28", "29"], expl: "Tháng 2 thường có 28 ngày (năm nhuận có 29 ngày).", explEn: "February usually has 28 days (29 in a leap year)." }
    ],
    2: [
      { text: "1 dm bằng bao nhiêu cm?", textEn: "How many cm is 1 dm?", answer: "10", answerEn: "10", options: ["10", "100", "1", "20"], optionsEn: ["10", "100", "1", "20"], expl: "1 dm = 10 cm.", explEn: "1 dm = 10 cm." },
      { text: "1 ngày có bao nhiêu giờ?", textEn: "How many hours are in a day?", answer: "24", answerEn: "24", options: ["12", "24", "10", "60"], optionsEn: ["12", "24", "10", "60"], expl: "Một ngày có 24 giờ.", explEn: "A day has 24 hours." },
      { text: "Đơn vị nào dùng để đo cân nặng?", textEn: "Which unit is used to measure weight?", answer: "kg", answerEn: "kg", options: ["kg", "lít", "km", "giờ"], optionsEn: ["kg", "liter", "km", "hour"], expl: "Ki-lô-gam (kg) dùng để đo khối lượng (cân nặng).", explEn: "Kilogram (kg) is used to measure weight." },
      { text: "1 mét bằng bao nhiêu dm?", textEn: "How many dm is 1 meter?", answer: "10", answerEn: "10", options: ["10", "100", "1", "1000"], optionsEn: ["10", "100", "1", "1000"], expl: "1 m = 10 dm.", explEn: "1 m = 10 dm." },
      { text: "1 mét bằng bao nhiêu cm?", textEn: "How many cm is 1 meter?", answer: "100", answerEn: "100", options: ["10", "100", "1000", "1"], optionsEn: ["10", "100", "1000", "1"], expl: "1 m = 100 cm.", explEn: "1 m = 100 cm." },
      { text: "1 lít nước cộng 2 lít nước bằng mấy lít?", textEn: "1 liter of water plus 2 liters of water equals how many liters?", answer: "3 lít", answerEn: "3 liters", options: ["2 lít", "3 lít", "4 lít", "1 lít"], optionsEn: ["2 liters", "3 liters", "4 liters", "1 liter"], expl: "1 + 2 = 3 (lít).", explEn: "1 + 2 = 3 (liters)." },
      { text: "Quả dưa hấu nặng khoảng bao nhiêu?", textEn: "How much does a watermelon weigh approximately?", answer: "3 kg", answerEn: "3 kg", options: ["3 kg", "30 kg", "300 kg", "3 g"], optionsEn: ["3 kg", "30 kg", "300 kg", "3 g"], expl: "Quả dưa hấu thường nặng khoảng 2-5 kg.", explEn: "A watermelon usually weighs about 2-5 kg." },
      { text: "Bút chì dài khoảng bao nhiêu?", textEn: "How long is a pencil approximately?", answer: "15 cm", answerEn: "15 cm", options: ["15 cm", "15 m", "15 mm", "15 dm"], optionsEn: ["15 cm", "15 m", "15 mm", "15 dm"], expl: "Bút chì thường dài khoảng 15 cm.", explEn: "A pencil is usually about 15 cm long." },
      { text: "1 giờ có bao nhiêu phút?", textEn: "How many minutes are in 1 hour?", answer: "60", answerEn: "60", options: ["30", "60", "24", "100"], optionsEn: ["30", "60", "24", "100"], expl: "1 giờ = 60 phút.", explEn: "1 hour = 60 minutes." },
      { text: "Tháng 2 thường có bao nhiêu ngày?", textEn: "How many days does February usually have?", answer: "28", answerEn: "28", options: ["28", "30", "31", "29"], optionsEn: ["28", "30", "31", "29"], expl: "Tháng 2 thường có 28 ngày (năm nhuận có 29 ngày).", explEn: "February usually has 28 days (leap year has 29 days)." },
      { text: "Mẹ mua 5 kg gạo, sau đó mua thêm 2 kg nữa. Hỏi mẹ đã mua tất cả bao nhiêu kg gạo?", textEn: "Mom bought 5 kg of rice, then bought 2 kg more. How many kg of rice did she buy in total?", answer: "7 kg", answerEn: "7 kg", options: ["3 kg", "7 kg", "10 kg", "5 kg"], optionsEn: ["3 kg", "7 kg", "10 kg", "5 kg"], expl: "5 + 2 = 7 (kg).", explEn: "5 + 2 = 7 (kg)." },
      { text: "Bình nước có 5 lít nước. Rót ra 2 lít. Trong bình còn lại bao nhiêu lít?", textEn: "A water bottle has 5 liters of water. Pour out 2 liters. How many liters are left in the bottle?", answer: "3 lít", answerEn: "3 liters", options: ["7 lít", "3 lít", "2 lít", "5 lít"], optionsEn: ["7 liters", "3 liters", "2 liters", "5 liters"], expl: "5 - 2 = 3 (lít).", explEn: "5 - 2 = 3 (liters)." },
      { text: "Một gang tay của em dài khoảng 15 cm. Hai gang tay dài khoảng bao nhiêu?", textEn: "One of your hand spans is about 15 cm long. How long are two hand spans approximately?", answer: "30 cm", answerEn: "30 cm", options: ["15 cm", "20 cm", "30 cm", "40 cm"], optionsEn: ["15 cm", "20 cm", "30 cm", "40 cm"], expl: "15 + 15 = 30 (cm).", explEn: "15 + 15 = 30 (cm)." },
      { text: "Con chó cân nặng 12 kg, con mèo cân nặng 3 kg. Con chó nặng hơn con mèo bao nhiêu kg?", textEn: "A dog weighs 12 kg, a cat weighs 3 kg. How many kg heavier is the dog than the cat?", answer: "9 kg", answerEn: "9 kg", options: ["15 kg", "9 kg", "10 kg", "4 kg"], optionsEn: ["15 kg", "9 kg", "10 kg", "4 kg"], expl: "12 - 3 = 9 (kg).", explEn: "12 - 3 = 9 (kg)." },
      { text: "Từ 7 giờ sáng đến 9 giờ sáng là mấy giờ?", textEn: "From 7 AM to 9 AM is how many hours?", answer: "2 giờ", answerEn: "2 hours", options: ["1 giờ", "2 giờ", "3 giờ", "4 giờ"], optionsEn: ["1 hour", "2 hours", "3 hours", "4 hours"], expl: "9 - 7 = 2 (giờ).", explEn: "9 - 7 = 2 (hours)." }
    ],
    3: [
      { text: "1 kg bằng bao nhiêu gam?", textEn: "How many grams is 1 kg?", answer: "1000", answerEn: "1000", options: ["100", "1000", "10", "500"], optionsEn: ["100", "1000", "10", "500"], expl: "1 kg = 1000 g.", explEn: "1 kg = 1000 g." },
      { text: "Năm nhuận có bao nhiêu ngày?", textEn: "How many days are in a leap year?", answer: "366", answerEn: "366", options: ["365", "366", "360", "350"], optionsEn: ["365", "366", "360", "350"], expl: "Năm nhuận có 366 ngày (tháng 2 có 29 ngày).", explEn: "A leap year has 366 days (February has 29 days)." },
      { text: "Nhiệt độ cơ thể người bình thường khoảng bao nhiêu?", textEn: "What is the normal human body temperature approximately?", answer: "37 độ C", answerEn: "37 degrees C", options: ["37 độ C", "100 độ C", "0 độ C", "20 độ C"], optionsEn: ["37 degrees C", "100 degrees C", "0 degrees C", "20 degrees C"], expl: "Nhiệt độ cơ thể khoảng 37 độ C.", explEn: "Body temperature is about 37 degrees C." },
      { text: "1 km bằng bao nhiêu mét?", textEn: "How many meters is 1 km?", answer: "1000", answerEn: "1000", options: ["100", "1000", "10", "10000"], optionsEn: ["100", "1000", "10", "10000"], expl: "1 km = 1000 m.", explEn: "1 km = 1000 m." },
      { text: "1 mm là đơn vị đo gì?", textEn: "What does 1 mm measure?", answer: "Độ dài", answerEn: "Length", options: ["Độ dài", "Khối lượng", "Thời gian", "Nhiệt độ"], optionsEn: ["Length", "Mass", "Time", "Temperature"], expl: "Mi-li-mét (mm) là đơn vị đo độ dài.", explEn: "Millimeter (mm) is a unit of length." },
      { text: "1000 ml bằng bao nhiêu lít?", textEn: "How many liters is 1000 ml?", answer: "1", answerEn: "1", options: ["1", "10", "100", "1000"], optionsEn: ["1", "10", "100", "1000"], expl: "1 lít = 1000 ml.", explEn: "1 liter = 1000 ml." },
      { text: "Nước sôi ở bao nhiêu độ C?", textEn: "At what temperature does water boil in degrees C?", answer: "100 độ C", answerEn: "100 degrees C", options: ["100 độ C", "0 độ C", "37 độ C", "50 độ C"], optionsEn: ["100 degrees C", "0 degrees C", "37 degrees C", "50 degrees C"], expl: "Nước sôi ở 100 độ C.", explEn: "Water boils at 100 degrees C." },
      { text: "Nước đá đang tan ở bao nhiêu độ C?", textEn: "At what temperature does ice melt in degrees C?", answer: "0 độ C", answerEn: "0 degrees C", options: ["0 độ C", "100 độ C", "37 độ C", "10 độ C"], optionsEn: ["0 degrees C", "100 degrees C", "37 degrees C", "10 degrees C"], expl: "Nước đá tan ở 0 độ C.", explEn: "Ice melts at 0 degrees C." },
      { text: "Tờ tiền có mệnh giá lớn nhất hiện nay là bao nhiêu?", textEn: "What is the largest denomination banknote currently?", answer: "500.000 đồng", answerEn: "500,000 VND", options: ["500.000 đồng", "200.000 đồng", "100.000 đồng", "1.000.000 đồng"], optionsEn: ["500,000 VND", "200,000 VND", "100,000 VND", "1,000,000 VND"], expl: "Tờ tiền lớn nhất của Việt Nam hiện nay là 500.000 đồng.", explEn: "The largest banknote in Vietnam currently is 500,000 VND." },
      { text: "1 năm có bao nhiêu tháng?", textEn: "How many months are in 1 year?", answer: "12", answerEn: "12", options: ["10", "12", "4", "365"], optionsEn: ["10", "12", "4", "365"], expl: "Một năm có 12 tháng.", explEn: "A year has 12 months." },
      { text: "Mẹ mua 1 kg thịt lợn và 500 g thịt bò. Hỏi mẹ mua tất cả bao nhiêu gam thịt?", textEn: "Mom bought 1 kg of pork and 500 g of beef. How many grams of meat did she buy in total?", answer: "1500 g", answerEn: "1500 g", options: ["1500 g", "600 g", "1050 g", "501 g"], optionsEn: ["1500 g", "600 g", "1050 g", "501 g"], expl: "1 kg = 1000 g. 1000 + 500 = 1500 (g).", explEn: "1 kg = 1000 g. 1000 + 500 = 1500 (g)." },
      { text: "Quãng đường từ nhà đến trường dài 2 km. Em đã đi được 1000 m. Hỏi em còn phải đi bao nhiêu mét nữa?", textEn: "The distance from home to school is 2 km. You have walked 1000 m. How many more meters do you have to walk?", answer: "1000 m", answerEn: "1000 m", options: ["1000 m", "2000 m", "3000 m", "1 km"], optionsEn: ["1000 m", "2000 m", "3000 m", "1 km"], expl: "2 km = 2000 m. 2000 - 1000 = 1000 (m).", explEn: "2 km = 2000 m. 2000 - 1000 = 1000 (m)." },
      { text: "Một chai nước ngọt có 1 lít rưỡi (1500 ml). Rót ra 3 cốc, mỗi cốc 200 ml. Trong chai còn lại bao nhiêu ml?", textEn: "A soda bottle has 1.5 liters (1500 ml). Pour into 3 cups, 200 ml each. How many ml are left in the bottle?", answer: "900 ml", answerEn: "900 ml", options: ["900 ml", "1300 ml", "1100 ml", "600 ml"], optionsEn: ["900 ml", "1300 ml", "1100 ml", "600 ml"], expl: "Rót ra: 3 x 200 = 600 ml. Còn lại: 1500 - 600 = 900 ml.", explEn: "Poured out: 3 x 200 = 600 ml. Left: 1500 - 600 = 900 ml." },
      { text: "Bây giờ là 8 giờ sáng. 30 phút nữa là mấy giờ?", textEn: "It is 8 AM now. What time is it in 30 minutes?", answer: "8 giờ 30 phút", answerEn: "8:30 AM", options: ["8 giờ 30 phút", "9 giờ", "7 giờ 30 phút", "8 giờ 15 phút"], optionsEn: ["8:30 AM", "9:00 AM", "7:30 AM", "8:15 AM"], expl: "8 giờ + 30 phút = 8 giờ 30 phút.", explEn: "8 hours + 30 minutes = 8 hours 30 minutes." },
      { text: "Mỗi ngày em uống 2 lít nước. Hỏi trong 1 tuần em uống bao nhiêu lít nước?", textEn: "You drink 2 liters of water every day. How many liters of water do you drink in 1 week?", answer: "14 lít", answerEn: "14 liters", options: ["10 lít", "14 lít", "7 lít", "12 lít"], optionsEn: ["10 liters", "14 liters", "7 liters", "12 liters"], expl: "1 tuần = 7 ngày. 2 x 7 = 14 (lít).", explEn: "1 week = 7 days. 2 x 7 = 14 (liters)." }
    ],
    4: [
      { text: "1 thế kỷ bằng bao nhiêu năm?", textEn: "How many years are in 1 century?", answer: "100", answerEn: "100", options: ["10", "100", "1000", "50"], optionsEn: ["10", "100", "1000", "50"], expl: "1 thế kỷ = 100 năm.", explEn: "1 century = 100 years." },
      { text: "3 tấn bằng bao nhiêu kg?", textEn: "How many kg is 3 tons?", answer: "3000", answerEn: "3000", options: ["300", "3000", "30", "30000"], optionsEn: ["300", "3000", "30", "30000"], expl: "1 tấn = 1000 kg nên 3 tấn = 3000 kg.", explEn: "1 ton = 1000 kg so 3 tons = 3000 kg." },
      { text: "1 phút 30 giây bằng bao nhiêu giây?", textEn: "How many seconds is 1 minute 30 seconds?", answer: "90", answerEn: "90", options: ["60", "90", "130", "100"], optionsEn: ["60", "90", "130", "100"], expl: "1 phút = 60 giây. 60 + 30 = 90 giây.", explEn: "1 minute = 60 seconds. 60 + 30 = 90 seconds." },
      { text: "1 tạ bằng bao nhiêu kg?", textEn: "How many kg is 1 quintal (tạ)?", answer: "100", answerEn: "100", options: ["10", "100", "1000", "1"], optionsEn: ["10", "100", "1000", "1"], expl: "1 tạ = 100 kg.", explEn: "1 quintal (tạ) = 100 kg." },
      { text: "1 yến bằng bao nhiêu kg?", textEn: "How many kg is 1 yến?", answer: "10", answerEn: "10", options: ["1", "10", "100", "1000"], optionsEn: ["1", "10", "100", "1000"], expl: "1 yến = 10 kg.", explEn: "1 yến = 10 kg." },
      { text: "Năm 2000 thuộc thế kỷ thứ mấy?", textEn: "Which century does the year 2000 belong to?", answer: "20", answerEn: "20", options: ["19", "20", "21", "2000"], optionsEn: ["19", "20", "21", "2000"], expl: "Năm 2000 là năm cuối cùng của thế kỷ 20.", explEn: "The year 2000 is the last year of the 20th century." },
      { text: "1 m² bằng bao nhiêu dm²?", textEn: "How many dm² is 1 m²?", answer: "100", answerEn: "100", options: ["10", "100", "1000", "10000"], optionsEn: ["10", "100", "1000", "10000"], expl: "1 m² = 100 dm².", explEn: "1 m² = 100 dm²." },
      { text: "1 km² bằng bao nhiêu m²?", textEn: "How many m² is 1 km²?", answer: "1.000.000", answerEn: "1,000,000", options: ["1.000", "10.000", "100.000", "1.000.000"], optionsEn: ["1,000", "10,000", "100,000", "1,000,000"], expl: "1 km² = 1.000.000 m².", explEn: "1 km² = 1,000,000 m²." },
      { text: "2 ngày rưỡi bằng bao nhiêu giờ?", textEn: "How many hours is 2 and a half days?", answer: "60", answerEn: "60", options: ["48", "60", "72", "36"], optionsEn: ["48", "60", "72", "36"], expl: "2,5 x 24 = 60 giờ.", explEn: "2.5 x 24 = 60 hours." },
      { text: "5 phút bằng bao nhiêu giây?", textEn: "How many seconds is 5 minutes?", answer: "300", answerEn: "300", options: ["50", "300", "500", "60"], optionsEn: ["50", "300", "500", "60"], expl: "5 x 60 = 300 giây.", explEn: "5 x 60 = 300 seconds." },
      { text: "Một con voi cân nặng 2 tấn, một con trâu cân nặng 5 tạ. Con voi nặng hơn con trâu bao nhiêu kg?", textEn: "An elephant weighs 2 tons, a buffalo weighs 5 quintals. How many kg heavier is the elephant than the buffalo?", answer: "1500 kg", answerEn: "1500 kg", options: ["1500 kg", "2500 kg", "150 kg", "3000 kg"], optionsEn: ["1500 kg", "2500 kg", "150 kg", "3000 kg"], expl: "2 tấn = 2000 kg. 5 tạ = 500 kg. 2000 - 500 = 1500 (kg).", explEn: "2 tons = 2000 kg. 5 quintals = 500 kg. 2000 - 500 = 1500 (kg)." },
      { text: "Một thửa ruộng hình chữ nhật có diện tích 1000 m². Hỏi diện tích đó bằng bao nhiêu héc-ta?", textEn: "A rectangular field has an area of 1000 m². What is its area in hectares?", answer: "0,1 ha", answerEn: "0.1 ha", options: ["1 ha", "0,1 ha", "10 ha", "0,01 ha"], optionsEn: ["1 ha", "0.1 ha", "10 ha", "0.01 ha"], expl: "1 ha = 10000 m². 1000 m² = 0,1 ha.", explEn: "1 ha = 10000 m². 1000 m² = 0.1 ha." }
    ],
    5: [
      { text: "Vận tốc 40 km/giờ có nghĩa là gì?", textEn: "What does a speed of 40 km/h mean?", answer: "1 giờ đi được 40km", answerEn: "Travel 40km in 1 hour", options: ["1 giờ đi được 40km", "1 phút đi được 40km", "40 giờ đi được 1km", "Đi hết 40km"], optionsEn: ["Travel 40km in 1 hour", "Travel 40km in 1 minute", "Travel 1km in 40 hours", "Travel 40km total"], expl: "Vận tốc 40 km/giờ nghĩa là trong 1 giờ đi được quãng đường 40km.", explEn: "A speed of 40 km/h means traveling a distance of 40km in 1 hour." },
      { text: "2,5 giờ bằng bao nhiêu phút?", textEn: "How many minutes is 2.5 hours?", answer: "150", answerEn: "150", options: ["120", "150", "250", "100"], optionsEn: ["120", "150", "250", "100"], expl: "2,5 x 60 = 150 phút.", explEn: "2.5 x 60 = 150 minutes." },
      { text: "1 ha (hecta) bằng bao nhiêu mét vuông?", textEn: "How many square meters is 1 ha (hectare)?", answer: "10000", answerEn: "10000", options: ["100", "1000", "10000", "100000"], optionsEn: ["100", "1000", "10000", "100000"], expl: "1 ha = 10 000 m².", explEn: "1 ha = 10,000 m²." },
      { text: "1 m³ bằng bao nhiêu dm³?", textEn: "How many dm³ is 1 m³?", answer: "1000", answerEn: "1000", options: ["10", "100", "1000", "10000"], optionsEn: ["10", "100", "1000", "10000"], expl: "1 m³ = 1000 dm³.", explEn: "1 m³ = 1000 dm³." },
      { text: "1 lít bằng bao nhiêu dm³?", textEn: "How many dm³ is 1 liter?", answer: "1", answerEn: "1", options: ["1", "10", "100", "1000"], optionsEn: ["1", "10", "100", "1000"], expl: "1 lít = 1 dm³.", explEn: "1 liter = 1 dm³." },
      { text: "25% của 100kg là bao nhiêu?", textEn: "What is 25% of 100kg?", answer: "25kg", answerEn: "25kg", options: ["25kg", "50kg", "75kg", "100kg"], optionsEn: ["25kg", "50kg", "75kg", "100kg"], expl: "100 x 25% = 25 (kg).", explEn: "100 x 25% = 25 (kg)." },
      { text: "1,5 tấn bằng bao nhiêu kg?", textEn: "How many kg is 1.5 tons?", answer: "1500", answerEn: "1500", options: ["150", "1500", "15000", "15"], optionsEn: ["150", "1500", "15000", "15"], expl: "1,5 x 1000 = 1500 (kg).", explEn: "1.5 x 1000 = 1500 (kg)." },
      { text: "3/4 giờ bằng bao nhiêu phút?", textEn: "How many minutes is 3/4 of an hour?", answer: "45", answerEn: "45", options: ["30", "45", "60", "15"], optionsEn: ["30", "45", "60", "15"], expl: "60 x 3/4 = 45 (phút).", explEn: "60 x 3/4 = 45 (minutes)." },
      { text: "1 năm rưỡi bằng bao nhiêu tháng?", textEn: "How many months is 1 and a half years?", answer: "18", answerEn: "18", options: ["12", "15", "18", "24"], optionsEn: ["12", "15", "18", "24"], expl: "1,5 x 12 = 18 (tháng).", explEn: "1.5 x 12 = 18 (months)." },
      { text: "Vận tốc âm thanh trong không khí khoảng bao nhiêu?", textEn: "What is the approximate speed of sound in air?", answer: "340 m/s", answerEn: "340 m/s", options: ["340 m/s", "300.000 km/s", "100 m/s", "1000 m/s"], optionsEn: ["340 m/s", "300,000 km/s", "100 m/s", "1000 m/s"], expl: "Vận tốc âm thanh trong không khí khoảng 340 m/s.", explEn: "The speed of sound in air is about 340 m/s." },
      { text: "Một bể nước có thể tích 2 m³. Hỏi bể đó chứa được tối đa bao nhiêu lít nước?", textEn: "A water tank has a volume of 2 m³. What is the maximum number of liters of water it can hold?", answer: "2000 lít", answerEn: "2000 liters", options: ["2000 lít", "200 lít", "20 lít", "20000 lít"], optionsEn: ["2000 liters", "200 liters", "20 liters", "20000 liters"], expl: "1 m³ = 1000 dm³ = 1000 lít. 2 m³ = 2000 lít.", explEn: "1 m³ = 1000 dm³ = 1000 liters. 2 m³ = 2000 liters." },
      { text: "Quãng đường AB dài 120km. Một ô tô đi với vận tốc 40 km/giờ. Hỏi ô tô đi hết quãng đường trong bao lâu?", textEn: "The distance AB is 120km. A car travels at a speed of 40 km/h. How long does it take the car to travel the distance?", answer: "3 giờ", answerEn: "3 hours", options: ["3 giờ", "4 giờ", "2 giờ", "5 giờ"], optionsEn: ["3 hours", "4 hours", "2 hours", "5 hours"], expl: "Thời gian = Quãng đường : Vận tốc = 120 : 40 = 3 (giờ).", explEn: "Time = Distance / Speed = 120 / 40 = 3 (hours)." }
    ]
  };

  const gradeQs = questionsByGrade[gradeId] || questionsByGrade[1];
  const q = gradeQs[index % gradeQs.length];

  const qText = language === 'en' ? q.textEn : language === 'vi-en' ? `${q.text} / ${q.textEn}` : q.text;
  const qAnswer = language === 'en' ? q.answerEn : language === 'vi-en' ? `${q.answer} / ${q.answerEn}` : q.answer;
  const qExpl = language === 'en' ? q.explEn : language === 'vi-en' ? `${q.expl} / ${q.explEn}` : q.expl;
  const qOptions = language === 'en' ? q.optionsEn : language === 'vi-en' ? q.options.map((o: string, i: number) => `${o} / ${q.optionsEn[i]}`) : q.options;

  if (type === 'matching') {
    // Pick 4 random questions from the grade to form pairs with unique answers
    const shuffledQs = [...gradeQs].sort(() => Math.random() - 0.5);
    const selectedQs = [];
    const usedAnswers = new Set<string>();
    
    for (const sq of shuffledQs) {
      const sqAnswer = language === 'en' ? sq.answerEn : language === 'vi-en' ? `${sq.answer} / ${sq.answerEn}` : sq.answer;
      if (!usedAnswers.has(sqAnswer)) {
        usedAnswers.add(sqAnswer);
        selectedQs.push(sq);
        if (selectedQs.length === 4) break;
      }
    }
    
    // Fallback if not enough unique answers
    if (selectedQs.length < 4) {
      for (const sq of shuffledQs) {
        if (selectedQs.length === 4) break;
        if (!selectedQs.includes(sq)) {
          selectedQs.push(sq);
        }
      }
    }

    const pairs = selectedQs.map(sq => {
      const sqText = language === 'en' ? sq.textEn : language === 'vi-en' ? `${sq.text} / ${sq.textEn}` : sq.text;
      const sqAnswer = language === 'en' ? sq.answerEn : language === 'vi-en' ? `${sq.answer} / ${sq.answerEn}` : sq.answer;
      return {
        left: sqText,
        right: sqAnswer
      };
    });
    
    const mText = language === 'en' ? 'Match the question with the correct answer:' :
                  language === 'vi-en' ? 'Hãy ghép câu hỏi với đáp án đúng: / Match the question with the correct answer:' :
                  'Hãy ghép câu hỏi với đáp án đúng:';
    const mExpl = language === 'en' ? 'You matched all pairs correctly!' :
                  language === 'vi-en' ? 'Bạn đã ghép đúng tất cả các cặp! / You matched all pairs correctly!' :
                  'Bạn đã ghép đúng tất cả các cặp!';
                  
    return {
      id: `meas-${index}`,
      type: 'matching',
      text: mText,
      correctAnswer: 'matching',
      explanation: mExpl,
      pairs
    };
  }

  if (type === 'fill-in-blank' || type === 'short-answer') {
    return {
      id: `meas-${index}`,
      type: type,
      text: qText,
      correctAnswer: qAnswer,
      explanation: qExpl,
      placeholder: language === 'en' ? 'Enter number or text...' : language === 'vi-en' ? 'Nhập số hoặc chữ... / Enter number or text...' : 'Nhập số hoặc chữ...'
    };
  }
  
  // Measurement mostly fits multiple choice or fill in blank. True/false is okay too.
  if (type === 'true-false') {
     const isCorrect = Math.random() > 0.5;
     const displayedAnswer = isCorrect ? qAnswer : (qOptions.find((o: string) => o !== qAnswer) || "0");
     
     const tfText = language === 'en' ? `Is the following statement TRUE or FALSE?\n\nQuestion: ${q.textEn}\nAnswer: ${displayedAnswer}` :
                    language === 'vi-en' ? `Khẳng định sau ĐÚNG hay SAI? / Is the following statement TRUE or FALSE?\n\nHỏi/Question: ${q.text} / ${q.textEn}\nĐáp án/Answer: ${displayedAnswer}` :
                    `Khẳng định sau ĐÚNG hay SAI?\n\nHỏi: ${q.text}\nĐáp án: ${displayedAnswer}`;
                    
     return {
        id: `meas-${index}`,
        type: 'true-false',
        text: tfText,
        correctAnswer: isCorrect ? 'true' : 'false',
        explanation: qExpl
     };
  }

  return {
    id: `meas-${index}`,
    type: 'multiple-choice',
    text: qText,
    options: qOptions.sort(() => Math.random() - 0.5),
    correctAnswer: qAnswer,
    explanation: qExpl
  };
}

function generateMotionQuestion(gradeId: number, levelId: string, type: QuestionType, index: number, language: string): Question {
    // Grade 5 only
    const isHard = levelId === 'hard';
    const isMedium = levelId === 'medium';
    
    // Randomize V, T, S
    const v = Math.floor(Math.random() * 40) + 15; // 15 to 54
    const t = Math.floor(Math.random() * 5) + 2; // 2 to 6
    const s = v * t;
    
    // Randomly pick question type: 0 = find S, 1 = find V, 2 = find T
    const qType = Math.floor(Math.random() * 3);
    
    let qText, qTextEn, qAnswer, qAnswerEn, qExpl, qExplEn;
    let qOptions: string[] = [];
    let qOptionsEn: string[] = [];
    
    if (qType === 0) {
        // Find S
        qText = `Một ô tô đi với vận tốc ${v} km/giờ. Sau ${t} giờ ô tô đi được bao nhiêu km?`;
        qTextEn = `A car travels at a speed of ${v} km/h. How many km does it travel in ${t} hours?`;
        qAnswer = `${s}`;
        qAnswerEn = `${s}`;
        qExpl = `Quãng đường = Vận tốc x Thời gian = ${v} x ${t} = ${s} (km).`;
        qExplEn = `Distance = Speed x Time = ${v} x ${t} = ${s} (km).`;
        qOptions = [`${s}`, `${s + 10}`, `${s - 10}`, `${s + v}`];
    } else if (qType === 1) {
        // Find V
        qText = `Một xe máy đi được quãng đường ${s}km trong ${t} giờ. Vận tốc của xe máy là bao nhiêu km/giờ?`;
        qTextEn = `A motorbike travels a distance of ${s}km in ${t} hours. What is the speed of the motorbike in km/h?`;
        qAnswer = `${v}`;
        qAnswerEn = `${v}`;
        qExpl = `Vận tốc = Quãng đường : Thời gian = ${s} : ${t} = ${v} (km/giờ).`;
        qExplEn = `Speed = Distance / Time = ${s} / ${t} = ${v} (km/h).`;
        qOptions = [`${v}`, `${v + 5}`, `${v - 5}`, `${v + 10}`];
    } else {
        // Find T
        qText = `Một người đi xe đạp quãng đường ${s}km với vận tốc ${v} km/giờ. Thời gian đi là bao nhiêu giờ?`;
        qTextEn = `A person rides a bicycle a distance of ${s}km at a speed of ${v} km/h. How many hours does the journey take?`;
        qAnswer = `${t}`;
        qAnswerEn = `${t}`;
        qExpl = `Thời gian = Quãng đường : Vận tốc = ${s} : ${v} = ${t} (giờ).`;
        qExplEn = `Time = Distance / Speed = ${s} / ${v} = ${t} (hours).`;
        qOptions = [`${t}`, `${t + 1}`, `${t - 1}`, `${t + 2}`];
    }
    
    // Shuffle options
    qOptions.sort(() => Math.random() - 0.5);
    qOptionsEn = [...qOptions]; // Numbers are the same in both languages

    const finalQText = language === 'en' ? qTextEn : language === 'vi-en' ? `${qText} / ${qTextEn}` : qText;
    const finalQAnswer = language === 'en' ? qAnswerEn : language === 'vi-en' ? `${qAnswer} / ${qAnswerEn}` : qAnswer;
    const finalQExpl = language === 'en' ? qExplEn : language === 'vi-en' ? `${qExpl} / ${qExplEn}` : qExpl;
    const finalQOptions = language === 'en' ? qOptionsEn : language === 'vi-en' ? qOptions.map((o: string, i: number) => `${o} / ${qOptionsEn[i]}`) : qOptions;

    if (type === 'matching') {
        // For matching, we generate 4 dynamic pairs with unique answers
        const pairs: { left: string, right: string }[] = [];
        const usedAnswers = new Set<string>();
        
        while (pairs.length < 4) {
            const pv = Math.floor(Math.random() * 30) + 10;
            const pt = Math.floor(Math.random() * 4) + 2;
            const ps = pv * pt;
            const pType = Math.floor(Math.random() * 3);
            
            let pLeft, pRight;
            if (pType === 0) {
                pLeft = language === 'en' ? `Distance: v=${pv}km/h, t=${pt}h` : language === 'vi-en' ? `Quãng đường: v=${pv}km/h, t=${pt}h / Distance: v=${pv}km/h, t=${pt}h` : `Quãng đường: v=${pv}km/h, t=${pt}h`;
                pRight = `${ps}`;
            } else if (pType === 1) {
                pLeft = language === 'en' ? `Speed: s=${ps}km, t=${pt}h` : language === 'vi-en' ? `Vận tốc: s=${ps}km, t=${pt}h / Speed: s=${ps}km, t=${pt}h` : `Vận tốc: s=${ps}km, t=${pt}h`;
                pRight = `${pv}`;
            } else {
                pLeft = language === 'en' ? `Time: s=${ps}km, v=${pv}km/h` : language === 'vi-en' ? `Thời gian: s=${ps}km, v=${pv}km/h / Time: s=${ps}km, v=${pv}km/h` : `Thời gian: s=${ps}km, v=${pv}km/h`;
                pRight = `${pt}`;
            }
            
            if (!usedAnswers.has(pRight)) {
                usedAnswers.add(pRight);
                pairs.push({ left: pLeft, right: pRight });
            }
        }
        
        const mText = language === 'en' ? 'Match the question with the correct answer:' :
                      language === 'vi-en' ? 'Hãy ghép câu hỏi với đáp án đúng: / Match the question with the correct answer:' :
                      'Hãy ghép câu hỏi với đáp án đúng:';
        const mExpl = language === 'en' ? 'You matched all pairs correctly!' :
                      language === 'vi-en' ? 'Bạn đã ghép đúng tất cả các cặp! / You matched all pairs correctly!' :
                      'Bạn đã ghép đúng tất cả các cặp!';
                      
        return {
            id: `motion-${index}`,
            type: 'matching',
            text: mText,
            correctAnswer: 'matching',
            explanation: mExpl,
            pairs: pairs
        };
    }

    if (type === 'fill-in-blank' || type === 'short-answer') {
        return {
            id: `motion-${index}`,
            type: type,
            text: finalQText,
            correctAnswer: finalQAnswer,
            explanation: finalQExpl,
            placeholder: language === 'en' ? 'Enter number...' : language === 'vi-en' ? 'Nhập số... / Enter number...' : 'Nhập số...'
        };
    }

    if (type === 'true-false') {
        const isCorrectStatement = Math.random() > 0.5;
        const wrongAnswer = qOptions.find(o => o !== qAnswer) || `${parseInt(qAnswer) + 5}`;
        const statementAnswer = isCorrectStatement ? qAnswer : wrongAnswer;
        const statementAnswerEn = isCorrectStatement ? qAnswerEn : (qOptionsEn[qOptions.indexOf(wrongAnswer)] || wrongAnswer);
        
        const tfText = language === 'en' ? `Is the following statement TRUE or FALSE?\n\nQuestion: ${qTextEn}\nAnswer: ${statementAnswerEn}` :
                       language === 'vi-en' ? `Khẳng định sau ĐÚNG hay SAI? / Is the following statement TRUE or FALSE?\n\nHỏi/Question: ${qText} / ${qTextEn}\nĐáp án/Answer: ${statementAnswer}` :
                       `Khẳng định sau ĐÚNG hay SAI?\n\nHỏi: ${qText}\nĐáp án: ${statementAnswer}`;
                       
        return {
            id: `motion-${index}`,
            type: 'true-false',
            text: tfText,
            correctAnswer: isCorrectStatement ? 'true' : 'false',
            explanation: finalQExpl
        };
    }
    
    return {
        id: `motion-${index}`,
        type: 'multiple-choice',
        text: finalQText,
        options: finalQOptions,
        correctAnswer: finalQAnswer,
        explanation: finalQExpl
    };
}

