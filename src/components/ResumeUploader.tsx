import { useCallback, useState } from 'react';
import { Upload, FileText } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ResumeUploaderProps {
  onFilesSelected: (files: File[]) => void;
  isProcessing: boolean;
}

export function ResumeUploader({ onFilesSelected, isProcessing }: ResumeUploaderProps) {
  const [isDragging, setIsDragging] = useState(false);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      const files = Array.from(e.dataTransfer.files).filter(
        f => f.type === 'application/pdf'
      );
      if (files.length) onFilesSelected(files);
    },
    [onFilesSelected]
  );

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length) onFilesSelected(files);
    e.target.value = '';
  };

  return (
    <div
      onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={handleDrop}
      className={cn(
        'relative border-2 border-dashed rounded-2xl p-12 text-center transition-all duration-300 cursor-pointer group',
        'hover:border-primary/50 hover:bg-primary/5',
        isDragging ? 'border-primary bg-primary/10 scale-[1.01] shadow-lg shadow-primary/10' : 'border-border',
        isProcessing && 'pointer-events-none opacity-60'
      )}
      onClick={() => document.getElementById('resume-file-input')?.click()}
    >
      <input
        id="resume-file-input"
        type="file"
        accept=".pdf"
        multiple
        className="hidden"
        onChange={handleFileInput}
      />
      <div className="flex flex-col items-center gap-4">
        <div className={cn(
          'w-16 h-16 rounded-2xl flex items-center justify-center transition-all duration-300',
          isDragging ? 'bg-primary/20 scale-110' : 'bg-primary/10 group-hover:bg-primary/15 group-hover:scale-105'
        )}>
          {isProcessing ? (
            <FileText className="w-7 h-7 text-primary animate-pulse" />
          ) : (
            <Upload className="w-7 h-7 text-primary" />
          )}
        </div>
        <div>
          <p className="text-lg font-bold text-foreground">
            {isProcessing ? 'Processing resumes...' : 'Drop PDF resumes here'}
          </p>
          <p className="text-sm text-muted-foreground mt-1">
            or click to browse · PDF files only · Multiple files supported
          </p>
        </div>
      </div>
    </div>
  );
}
