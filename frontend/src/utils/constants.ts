/**
 * Application constants
 */

// Worker URL - use environment variable or fallback for development
export const WORKER_URL = import.meta.env.VITE_WORKER_URL || "http://localhost:8787";

export const SESSION_ID = crypto.randomUUID();

export const PYODIDE_CDN_URL = "https://cdn.jsdelivr.net/pyodide/v0.25.0/full/pyodide.js";

export const DEFAULT_PYTHON_CODE = `# Write your solution here

def solution(input_data):
    """
    TODO: Implement your solution
    """
    # Your code here
    pass


# Test cases (from the problem)
# Run this code to test your solution
if __name__ == "__main__":
    # Example 1
    test1 = None  # Replace with actual test case
    result1 = solution(test1)
    print(f"Test 1: {result1}")
    
    # Example 2
    test2 = None  # Replace with actual test case
    result2 = solution(test2)
    print(f"Test 2: {result2}")
`;

export const PHASES = {
  LOADING: 'loading',
  DISCUSSION: 'discussion',
  CODING: 'coding',
  FEEDBACK: 'feedback',
} as const;

export const DIFFICULTY_COLORS = {
  Easy: 'var(--success)',
  Medium: 'var(--accent)',
  Hard: 'var(--danger)',
} as const;
