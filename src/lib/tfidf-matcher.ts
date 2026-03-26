// TF-IDF + Cosine Similarity implementation in TypeScript
// Mirrors scikit-learn's TfidfVectorizer logic

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter(t => t.length > 1);
}

function computeTF(tokens: string[]): Map<string, number> {
  const tf = new Map<string, number>();
  for (const token of tokens) {
    tf.set(token, (tf.get(token) || 0) + 1);
  }
  // Normalize by total tokens
  const total = tokens.length;
  for (const [key, val] of tf) {
    tf.set(key, val / total);
  }
  return tf;
}

function computeIDF(documents: string[][]): Map<string, number> {
  const idf = new Map<string, number>();
  const n = documents.length;

  for (const doc of documents) {
    const unique = new Set(doc);
    for (const token of unique) {
      idf.set(token, (idf.get(token) || 0) + 1);
    }
  }

  for (const [key, val] of idf) {
    idf.set(key, Math.log((n + 1) / (val + 1)) + 1); // smooth IDF
  }

  return idf;
}

function computeTFIDF(tf: Map<string, number>, idf: Map<string, number>): Map<string, number> {
  const tfidf = new Map<string, number>();
  for (const [term, tfVal] of tf) {
    const idfVal = idf.get(term) || Math.log(2) + 1;
    tfidf.set(term, tfVal * idfVal);
  }
  return tfidf;
}

function cosineSimilarity(a: Map<string, number>, b: Map<string, number>): number {
  let dotProduct = 0;
  let normA = 0;
  let normB = 0;

  const allTerms = new Set([...a.keys(), ...b.keys()]);

  for (const term of allTerms) {
    const aVal = a.get(term) || 0;
    const bVal = b.get(term) || 0;
    dotProduct += aVal * bVal;
    normA += aVal * aVal;
    normB += bVal * bVal;
  }

  if (normA === 0 || normB === 0) return 0;
  return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
}

export function computeMatchScore(resumeText: string, jobDescription: string): number {
  const resumeTokens = tokenize(resumeText);
  const jdTokens = tokenize(jobDescription);

  const documents = [resumeTokens, jdTokens];
  const idf = computeIDF(documents);

  const resumeTF = computeTF(resumeTokens);
  const jdTF = computeTF(jdTokens);

  const resumeTFIDF = computeTFIDF(resumeTF, idf);
  const jdTFIDF = computeTFIDF(jdTF, idf);

  const similarity = cosineSimilarity(resumeTFIDF, jdTFIDF);
  return Math.round(similarity * 100);
}
