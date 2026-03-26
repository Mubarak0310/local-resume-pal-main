export interface Candidate {
  id: string;
  name: string;
  fileName: string;
  resumeText: string;
  skills: string[];
  matchScore: number;
  uploadedAt: string;
}

const STORAGE_KEY = 'resume-matcher-data';

export function loadCandidates(): Candidate[] {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

export function saveCandidates(candidates: Candidate[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(candidates));
}

export function addCandidate(candidate: Candidate): Candidate[] {
  const candidates = loadCandidates();
  candidates.push(candidate);
  saveCandidates(candidates);
  return candidates;
}

export function removeCandidateById(id: string): Candidate[] {
  const candidates = loadCandidates().filter(c => c.id !== id);
  saveCandidates(candidates);
  return candidates;
}

export function clearAllCandidates(): Candidate[] {
  saveCandidates([]);
  return [];
}
