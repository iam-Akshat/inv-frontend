use wasm_bindgen::prelude::*;

#[wasm_bindgen]
pub fn calculate(expression: &str) -> Result<f64, JsValue> {
    let expr = expression.replace(" ", "");
    parse_expression(&expr)
}

// Parse a full expression
fn parse_expression(expr: &str) -> Result<f64, JsValue> {
    let mut result = 0.0;
    let mut current_num = String::new();
    let mut current_op = '+';
    let mut paren_depth = 0;
    let mut paren_start = 0;
    
    for (i, c) in expr.chars().enumerate() {
        match c {
            '(' => {
                if paren_depth == 0 {
                    paren_start = i;
                }
                paren_depth += 1;
            }
            ')' => {
                paren_depth -= 1;
                if paren_depth == 0 {
                    // Process the parenthesized expression
                    let inner_expr = &expr[paren_start + 1..i];
                    let inner_result = parse_expression(inner_expr)?;
                    
                    // Apply the result to our running calculation
                    result = apply_operation(result, inner_result, current_op)?;
                    current_op = '+'; // Reset operator after parentheses
                }
            }
            '0'..='9' | '.' => {
                if paren_depth == 0 {
                    current_num.push(c);
                }
            }
            '+' | '-' | '*' | '/' => {
                if paren_depth == 0 {
                    if !current_num.is_empty() {
                        let num = current_num.parse::<f64>()
                            .map_err(|_| JsValue::from_str("Invalid number format"))?;
                        result = apply_operation(result, num, current_op)?;
                        current_num.clear();
                    }
                    current_op = c;
                }
            }
            _ => {
                if paren_depth == 0 {
                    return Err(JsValue::from_str("Invalid character in expression"));
                }
            }
        }
    }

    // Process the last number if any
    if !current_num.is_empty() {
        let num = current_num.parse::<f64>()
            .map_err(|_| JsValue::from_str("Invalid number format"))?;
        result = apply_operation(result, num, current_op)?;
    }

    if paren_depth != 0 {
        return Err(JsValue::from_str("Mismatched parentheses"));
    }

    Ok(result)
}

fn apply_operation(left: f64, right: f64, op: char) -> Result<f64, JsValue> {
    match op {
        '+' => Ok(left + right),
        '-' => Ok(left - right),
        '*' => Ok(left * right),
        '/' => {
            if right == 0.0 {
                Err(JsValue::from_str("Division by zero"))
            } else {
                Ok(left / right)
            }
        }
        _ => Err(JsValue::from_str("Invalid operator")),
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_basic_operations() {
        assert_eq!(calculate("2 + 2"), Ok(4.0));
        assert_eq!(calculate("3 * 4"), Ok(12.0));
        assert_eq!(calculate("10 / 2"), Ok(5.0));
        assert_eq!(calculate("7 - 3"), Ok(4.0));
    }

    #[test]
    fn test_parentheses() {
        assert_eq!(calculate("(5 + 7) / 2"), Ok(6.0));
        assert_eq!(calculate("2 * (3 + 4)"), Ok(14.0));
        assert_eq!(calculate("(10 - 5) * (2 + 3)"), Ok(25.0));
        assert_eq!(calculate("((2 + 3) * 4) / 2"), Ok(10.0));
    }

    #[test]
    fn test_error_cases() {
        assert!(calculate("(2 + 3").is_err()); // Mismatched parentheses
        assert!(calculate("2 + )").is_err()); // Mismatched parentheses
        assert!(calculate("2 / 0").is_err()); // Division by zero
        assert!(calculate("2 * (3 / 0)").is_err()); // Division by zero in parentheses
    }
}
