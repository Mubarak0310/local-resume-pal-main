import { Candidate } from '@/lib/resume-store';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Trash2, ChevronDown, ChevronUp } from 'lucide-react';
import { useState } from 'react';
import { cn } from '@/lib/utils';

interface CandidateCardProps {
  candidate: Candidate;
  rank: number;
  onRemove: (id: string) => void;
}

function scoreColor(score: number) {
  if (score >= 70) return 'text-emerald-600';
  if (score >= 40) return 'text-amber-500';
  return 'text-destructive';
}

function scoreBgClass(score: number) {
  if (score >= 70) return 'bg-emerald-500';
  if (score >= 40) return 'bg-amber-500';
  return 'bg-destructive';
}

function rankBadge(rank: number) {
  if (rank === 1) return 'bg-amber-400/20 text-amber-600 ring-1 ring-amber-400/30';
  if (rank === 2) return 'bg-muted text-muted-foreground ring-1 ring-border';
  if (rank === 3) return 'bg-orange-400/15 text-orange-600 ring-1 ring-orange-400/25';
  return 'bg-muted text-muted-foreground';
}

export function CandidateCard({ candidate, rank, onRemove }: CandidateCardProps) {
  const [expanded, setExpanded] = useState(false);

  return (
    <Card className="group card-shadow hover:card-shadow-hover transition-all duration-300">
      <CardContent className="p-5">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-4 flex-1 min-w-0">
            {/* Rank badge */}
            <div className={cn(
              'w-10 h-10 rounded-xl flex items-center justify-center shrink-0 font-bold text-base transition-transform group-hover:scale-105',
              rankBadge(rank)
            )}>
              {rank}
            </div>

            <div className="flex-1 min-w-0">
              <h3 className="font-bold text-foreground text-lg truncate">{candidate.name}</h3>
              <p className="text-xs text-muted-foreground truncate font-medium mt-0.5" style={{ fontFamily: "'JetBrains Mono', monospace" }}>
                {candidate.fileName}
              </p>
              <div className="flex flex-wrap gap-1.5 mt-2.5">
                {candidate.skills.slice(0, 8).map(skill => (
                  <Badge key={skill} variant="secondary" className="text-xs font-medium px-2 py-0.5">
                    {skill}
                  </Badge>
                ))}
                {candidate.skills.length > 8 && (
                  <Badge variant="outline" className="text-xs font-medium px-2 py-0.5">
                    +{candidate.skills.length - 8}
                  </Badge>
                )}
              </div>
            </div>
          </div>

          {/* Score */}
          <div className="flex flex-col items-end gap-2 shrink-0">
            <div className="text-right">
              <span className={cn('text-3xl font-extrabold tabular-nums', scoreColor(candidate.matchScore))}>
                {candidate.matchScore}
              </span>
              <span className={cn('text-lg font-bold', scoreColor(candidate.matchScore))}>%</span>
              <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold">match</p>
            </div>
            {/* Score bar */}
            <div className="w-24 h-2 bg-muted rounded-full overflow-hidden">
              <div
                className={cn('h-full rounded-full transition-all duration-500', scoreBgClass(candidate.matchScore))}
                style={{ width: `${candidate.matchScore}%` }}
              />
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between mt-4 pt-3 border-t border-border/60">
          <div className="flex items-center gap-1.5">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setExpanded(!expanded)}
              className="text-muted-foreground text-xs h-8"
            >
              {expanded ? <ChevronUp className="w-3.5 h-3.5 mr-1" /> : <ChevronDown className="w-3.5 h-3.5 mr-1" />}
              {expanded ? 'Hide' : 'Preview'}
            </Button>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onRemove(candidate.id)}
            className="text-muted-foreground hover:text-destructive opacity-0 group-hover:opacity-100 transition-opacity h-8"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </Button>
        </div>

        {expanded && (
          <div className="mt-3 p-4 bg-muted/60 rounded-xl max-h-48 overflow-y-auto">
            <p className="text-xs text-muted-foreground whitespace-pre-wrap leading-relaxed" style={{ fontFamily: "'JetBrains Mono', monospace" }}>
              {candidate.resumeText.substring(0, 1000)}
              {candidate.resumeText.length > 1000 && '...'}
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
