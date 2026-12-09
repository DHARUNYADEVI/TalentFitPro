// frontend/src/data/questionBank.js
// Exports used by src/pages/Practice.jsx:
//   QUESTIONS, TEST_SIZE, SECONDS_PER_QUESTION

// How many questions one practice test contains.
export const TEST_SIZE = 10;

// Time allowed per question, in seconds.
export const SECONDS_PER_QUESTION = 120;

// Each question: id, category, difficulty ("easy" | "medium" | "hard"),
// text (the question), and keywords (terms a strong answer should mention).
export const QUESTIONS = [
  // Behavioral
  { id: "b1", category: "Behavioral", difficulty: "easy",
    text: "Tell me about yourself and why you are interested in this role.",
    keywords: ["background", "skills", "interest", "goal"] },
  { id: "b2", category: "Behavioral", difficulty: "easy",
    text: "Describe a time you worked in a team to finish a project. What was your role?",
    keywords: ["team", "role", "communication", "result"] },
  { id: "b3", category: "Behavioral", difficulty: "medium",
    text: "Tell me about a time you had a disagreement with a teammate. How did you handle it?",
    keywords: ["conflict", "listen", "compromise", "outcome"] },
  { id: "b4", category: "Behavioral", difficulty: "medium",
    text: "Describe a time you had to learn something new under a tight deadline.",
    keywords: ["deadline", "learn", "plan", "delivered"] },
  { id: "b5", category: "Behavioral", difficulty: "hard",
    text: "Tell me about a project that failed. What did you learn from it?",
    keywords: ["failure", "cause", "learned", "improved"] },

  // Technical fundamentals
  { id: "t1", category: "Technical", difficulty: "easy",
    text: "What is the difference between a list and a tuple in Python?",
    keywords: ["mutable", "immutable", "performance", "use case"] },
  { id: "t2", category: "Technical", difficulty: "easy",
    text: "Explain what a REST API is and name the common HTTP methods.",
    keywords: ["stateless", "GET", "POST", "PUT", "DELETE"] },
  { id: "t3", category: "Technical", difficulty: "medium",
    text: "What is the difference between SQL and NoSQL databases, and when would you choose each?",
    keywords: ["schema", "relational", "scalability", "joins"] },
  { id: "t4", category: "Technical", difficulty: "medium",
    text: "Explain how React state and props differ, and when you would lift state up.",
    keywords: ["state", "props", "parent", "re-render"] },
  { id: "t5", category: "Technical", difficulty: "hard",
    text: "How would you design a URL shortener? Cover storage, ID generation, and scaling.",
    keywords: ["hash", "database", "cache", "collision", "scale"] },

  // Data structures and algorithms
  { id: "d1", category: "DSA", difficulty: "easy",
    text: "What is the time complexity of searching in a sorted array using binary search, and why?",
    keywords: ["O(log n)", "halve", "sorted", "midpoint"] },
  { id: "d2", category: "DSA", difficulty: "medium",
    text: "When would you use a hash map instead of an array? Give an example.",
    keywords: ["lookup", "O(1)", "key", "collision"] },
  { id: "d3", category: "DSA", difficulty: "hard",
    text: "Explain how you would detect a cycle in a linked list.",
    keywords: ["two pointers", "slow", "fast", "O(n)"] },

  // Machine learning and NLP
  { id: "m1", category: "ML", difficulty: "easy",
    text: "What is overfitting, and how can you reduce it?",
    keywords: ["training", "validation", "regularization", "more data"] },
  { id: "m2", category: "ML", difficulty: "medium",
    text: "Explain precision and recall, and when you would prioritize one over the other.",
    keywords: ["false positive", "false negative", "trade-off", "F1"] },
  { id: "m3", category: "ML", difficulty: "hard",
    text: "How does retrieval-augmented generation (RAG) reduce hallucinations in language models?",
    keywords: ["retrieval", "context", "embeddings", "grounded"] },
];