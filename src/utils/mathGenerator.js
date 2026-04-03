export const generateMathProblem = () => {
  const operations = ['+', '-', 'x', '÷'];
  const op = operations[Math.floor(Math.random() * operations.length)];
  
  let num1, num2, answer;
  
  switch (op) {
    case '+':
      num1 = Math.floor(Math.random() * 20) + 1;
      num2 = Math.floor(Math.random() * 20) + 1;
      answer = num1 + num2;
      break;
    case '-':
      num1 = Math.floor(Math.random() * 20) + 10; // Ensure num1 is larger
      num2 = Math.floor(Math.random() * (num1 - 1)) + 1;
      answer = num1 - num2;
      break;
    case 'x':
      num1 = Math.floor(Math.random() * 10) + 1;
      num2 = Math.floor(Math.random() * 10) + 1;
      answer = num1 * num2;
      break;
    case '÷':
      num2 = Math.floor(Math.random() * 9) + 2; // Divisor 2-10
      answer = Math.floor(Math.random() * 10) + 1; // Answer 1-10
      num1 = num2 * answer; // Ensure clean division
      break;
  }

  return { question: `${num1} ${op} ${num2}`, answer: answer };
};
