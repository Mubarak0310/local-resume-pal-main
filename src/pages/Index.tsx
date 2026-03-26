import { useState, useEffect, useCallback } from 'react';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ResumeUploader } from '@/components/ResumeUploader';
import { CandidateCard } from '@/components/CandidateCard';
import { extractTextFromPdf, extractNameFromText, extractSkills, COMMON_SKILLS } from '@/lib/pdf-parser';
import { computeMatchScore } from '@/lib/tfidf-matcher';
import { Candidate, loadCandidates, saveCandidates, removeCandidateById, clearAllCandidates } from '@/lib/resume-store';
import { toast } from '@/hooks/use-toast';
import { FileSearch, Trash2, Users, RefreshCw } from 'lucide-react';

const Index = () => {
  const [jobDescription, setJobDescription] = useState('');
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);

  useEffect(() => {
    setCandidates(loadCandidates());
  }, []);

  const handleFilesSelected = useCallback(async (files: File[]) => {
    if (!jobDescription.trim()) {
      toast({ title: 'Enter a job description first', description: 'We need a JD to match resumes against.', variant: 'destructive' });
      return;
    }

    setIsProcessing(true);
    const newCandidates: Candidate[] = [];

    for (const file of files) {
      try {
        const text = await extractTextFromPdf(file);
        const name = extractNameFromText(text);
        const skills = extractSkills(text, COMMON_SKILLS);
        const matchScore = computeMatchScore(text, jobDescription);

        newCandidates.push({
          id: crypto.randomUUID(),
          name,
          fileName: file.name,
          resumeText: text,
          skills,
          matchScore,
          uploadedAt: new Date().toISOString(),
        });
      } catch (err) {
        console.error('Failed to parse', file.name, err);
        toast({ title: `Failed to parse ${file.name}`, variant: 'destructive' });
      }
    }

    setCandidates(prev => {
      const updated = [...prev, ...newCandidates].sort((a, b) => b.matchScore - a.matchScore);
      saveCandidates(updated);
      return updated;
    });

    setIsProcessing(false);
    if (newCandidates.length) {
      toast({ title: `${newCandidates.length} resume(s) processed & ranked` });
    }
  }, [jobDescription]);

  const handleRemove = (id: string) => {
    setCandidates(removeCandidateById(id));
  };

  const handleClearAll = () => {
    setCandidates(clearAllCandidates());
    toast({ title: 'All candidates cleared' });
  };

  const handleRerank = () => {
    if (!jobDescription.trim()) return;
    setCandidates(prev => {
      const reranked = prev.map(c => ({
        ...c,
        matchScore: computeMatchScore(c.resumeText, jobDescription),
      })).sort((a, b) => b.matchScore - a.matchScore);
      saveCandidates(reranked);
      return reranked;
    });
    toast({ title: 'Candidates re-ranked with updated JD' });
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-border bg-card/80 backdrop-blur-xl">
        <div className="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center shadow-lg shadow-primary/25">
              <FileSearch className="w-5 h-5 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-xl font-extrabold tracking-tight gradient-text">Resume Matcher</h1>
              <p className="text-xs text-muted-foreground font-medium">TF-IDF powered · 100% in-browser</p>
            </div>
          </div>
          <span className="text-xs font-medium text-muted-foreground">100% in-browser</span>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-8 space-y-6">
        {/* Job Description */}
        <Card className="card-shadow overflow-hidden">
          <CardHeader className="pb-3 bg-gradient-to-r from-primary/5 to-transparent">
            <CardTitle className="text-base font-bold flex items-center gap-2">
              <span className="w-1.5 h-5 rounded-full bg-primary" />
              Job Description
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 pt-0">
            <Textarea
              placeholder="Paste the job description here. Resumes will be scored against this text using TF-IDF cosine similarity..."
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
              className="min-h-[140px] resize-y border-border/60 bg-background/50 focus:bg-card transition-colors"
            />
            {candidates.length > 0 && jobDescription.trim() && (
              <Button onClick={handleRerank} variant="outline" size="sm" className="gap-1.5">
                <RefreshCw className="w-3.5 h-3.5" />
                Re-rank with updated JD
              </Button>
            )}
          </CardContent>
        </Card>

        {/* Upload */}
        <ResumeUploader onFilesSelected={handleFilesSelected} isProcessing={isProcessing} />

        {/* Results */}
        {candidates.length > 0 && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-accent/10 flex items-center justify-center">
                  <Users className="w-4 h-4 text-accent" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-foreground">
                    {candidates.length} Candidate{candidates.length !== 1 && 's'} Ranked
                  </h2>
                  <p className="text-xs text-muted-foreground">Sorted by match score</p>
                </div>
              </div>
              <Button variant="ghost" size="sm" onClick={handleClearAll} className="text-muted-foreground hover:text-destructive gap-1.5">
                <Trash2 className="w-3.5 h-3.5" /> Clear all
              </Button>
            </div>

            <div className="space-y-3">
              {candidates.map((c, i) => (
                <CandidateCard key={c.id} candidate={c} rank={i + 1} onRemove={handleRemove} />
              ))}
            </div>
          </div>
        )}

        {/* Empty state */}
        {candidates.length === 0 && (
          <div className="text-center py-16">
            <div className="w-16 h-16 mx-auto rounded-2xl bg-muted flex items-center justify-center mb-4">
              <Users className="w-7 h-7 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-semibold text-foreground">No candidates yet</h3>
            <p className="text-sm text-muted-foreground mt-1 max-w-md mx-auto">
              Paste a job description above, then upload PDF resumes to see them ranked automatically.
            </p>
          </div>
        )}
      </main>
    </div>
  );
};

export default Index;
