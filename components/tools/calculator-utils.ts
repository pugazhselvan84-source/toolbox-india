type CalculatorToken = string;

const MAX_TOKENS = 256;

function tokenize(expression: string): CalculatorToken[] {
  const tokens: CalculatorToken[] = [];
  let cursor = 0;

  while (cursor < expression.length) {
    const rest = expression.slice(cursor);
    if (/^\s/.test(rest)) {
      cursor += 1;
      continue;
    }

    const number = /^(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?/i.exec(rest);
    if (number) {
      tokens.push(number[0]);
      cursor += number[0].length;
    } else if (/^sqrt\b/i.test(rest)) {
      tokens.push("sqrt");
      cursor += 4;
    } else {
      const character = rest[0];
      const token =
        character === "×"
          ? "*"
          : character === "÷"
            ? "/"
            : character === "√"
              ? "sqrt"
              : character;
      if (!"()+-*/^%".includes(token) && token !== "sqrt") {
        throw new Error(`Unsupported character: “${character}”.`);
      }
      tokens.push(token);
      cursor += 1;
    }

    if (tokens.length > MAX_TOKENS) {
      throw new Error("This expression is too long to calculate.");
    }
  }

  if (tokens.length === 0) {
    throw new Error("Enter an expression to calculate.");
  }
  return tokens;
}

export function evaluateCalculatorExpression(expression: string): number {
  const tokens = tokenize(expression);
  let position = 0;

  const peek = () => tokens[position];
  const take = (token: string) => {
    if (peek() !== token) return false;
    position += 1;
    return true;
  };
  const requireToken = (token: string) => {
    if (!take(token)) {
      throw new Error(`Expected “${token}” in the expression.`);
    }
  };
  const finite = (value: number) => {
    if (!Number.isFinite(value)) {
      throw new Error("The result is outside the supported numeric range.");
    }
    return value;
  };

  function parsePrimary(): number {
    const token = peek();
    if (token === undefined) {
      throw new Error("The expression is incomplete.");
    }

    if (take("(")) {
      const value = parseExpression();
      requireToken(")");
      return value;
    }

    if (take("sqrt")) {
      requireToken("(");
      const value = parseExpression();
      requireToken(")");
      if (value < 0) {
        throw new Error("Cannot calculate the square root of a negative number.");
      }
      return finite(Math.sqrt(value));
    }

    if (/^(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i.test(token)) {
      position += 1;
      return finite(Number(token));
    }

    throw new Error(`Unexpected token “${token}”.`);
  }

  function parsePostfix(): number {
    let value = parsePrimary();
    while (take("%")) value = finite(value / 100);
    return value;
  }

  function parsePower(): number {
    const base = parsePostfix();
    if (!take("^")) return base;
    return finite(base ** parseUnary());
  }

  function parseUnary(): number {
    if (take("+")) return parseUnary();
    if (take("-")) return finite(-parseUnary());
    return parsePower();
  }

  function parseTerm(): number {
    let value = parseUnary();
    while (peek() === "*" || peek() === "/") {
      const operator = tokens[position];
      position += 1;
      const right = parseUnary();
      if (operator === "/" && right === 0) {
        throw new Error("Cannot divide by zero.");
      }
      value = finite(operator === "*" ? value * right : value / right);
    }
    return value;
  }

  function parseExpression(): number {
    let value = parseTerm();
    while (peek() === "+" || peek() === "-") {
      const operator = tokens[position];
      position += 1;
      const right = parseTerm();
      value = finite(operator === "+" ? value + right : value - right);
    }
    return value;
  }

  const result = parseExpression();
  if (position !== tokens.length) {
    throw new Error(`Unexpected token “${peek()}”.`);
  }
  return result;
}
