import * as pdfjsLib from 'pdfjs-dist';

// Set worker source
pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.4.168/pdf.worker.min.mjs`;

export async function extractTextFromPdf(file: File): Promise<string> {
  const arrayBuffer = await file.arrayBuffer();
  const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
  const textParts: string[] = [];

  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const content = await page.getTextContent();
    const pageText = content.items
      .map((item: any) => item.str)
      .join(' ');
    textParts.push(pageText);
  }

  return textParts.join('\n');
}

export function extractNameFromText(text: string): string {
  // Try to get the first non-empty line as the candidate name
  const lines = text.split('\n').map(l => l.trim()).filter(Boolean);
  if (lines.length > 0) {
    // Take first line, limit to reasonable name length
    const firstLine = lines[0].substring(0, 60);
    // If it looks like a name (mostly letters and spaces), use it
    if (/^[A-Za-z\s.\-']+$/.test(firstLine) && firstLine.length < 40) {
      return firstLine;
    }
  }
  return 'Unknown Candidate';
}

export function extractSkills(text: string, skillKeywords: string[]): string[] {
  const lowerText = text.toLowerCase();
  return skillKeywords.filter(skill => lowerText.includes(skill.toLowerCase()));
}

export const COMMON_SKILLS = [
  'JavaScript', 'TypeScript', 'Python', 'Java', 'C++', 'C#', 'Go', 'Rust', 'Ruby', 'PHP',
  'React', 'Angular', 'Vue', 'Node.js', 'Express', 'Django', 'Flask', 'Spring',
  'HTML', 'CSS', 'Tailwind', 'Bootstrap', 'SASS',
  'SQL', 'PostgreSQL', 'MySQL', 'MongoDB', 'Redis', 'Firebase',
  'AWS', 'Azure', 'GCP', 'Docker', 'Kubernetes', 'CI/CD',
  'Git', 'REST', 'GraphQL', 'API', 'Microservices',
  'Machine Learning', 'Deep Learning', 'NLP', 'Computer Vision', 'TensorFlow', 'PyTorch',
  'Agile', 'Scrum', 'Jira', 'Figma', 'Photoshop',
  'Linux', 'Bash', 'DevOps', 'Terraform',
  'Data Analysis', 'Data Science', 'Pandas', 'NumPy', 'Tableau', 'Power BI',
  'Communication', 'Leadership', 'Problem Solving', 'Team Management',
];
