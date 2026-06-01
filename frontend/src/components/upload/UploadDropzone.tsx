import { useRef, useState } from 'react';
import { CloudUpload, FileText, Loader2 } from 'lucide-react';

import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { cn } from '@/utils/cn';
import { formatBytes } from '@/utils/format';

interface UploadDropzoneProps {
  onFileSelected: (file: File) => Promise<void> | void;
}

export function UploadDropzone({ onFileSelected }: UploadDropzoneProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);

  const handleFiles = async (file: File | null | undefined) => {
    if (!file) return;
    if (file.type !== 'application/pdf') {
      throw new Error('Only PDF files are supported.');
    }

    setIsUploading(true);
    try {
      await onFileSelected(file);
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <Card
      className={cn(
        'border-dashed p-4 transition-all duration-200',
        isDragging ? 'border-accent-400/50 bg-accent-400/10' : 'border-white/12 bg-white/[0.04]',
      )}
      onDragOver={(event) => {
        event.preventDefault();
        setIsDragging(true);
      }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={async (event) => {
        event.preventDefault();
        setIsDragging(false);
        await handleFiles(event.dataTransfer.files?.[0]);
      }}
    >
      <div className="flex items-start gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-accent-400/10 text-accent-300">
          {isUploading ? <Loader2 className="h-5 w-5 animate-spin" /> : <CloudUpload className="h-5 w-5" />}
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-white">Upload PDF</p>
          <p className="mt-1 text-sm leading-6 text-slate-400">
            Drag and drop a document here or choose a file. The app validates the file type and sends it to the ingestion pipeline.
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <Button variant="primary" size="sm" onClick={() => inputRef.current?.click()} iconLeft={<FileText className="h-4 w-4" />}>
              Choose PDF
            </Button>
            <span className="text-xs text-slate-500">PDF only • up to your backend limits</span>
          </div>
        </div>
      </div>
      <input
        ref={inputRef}
        type="file"
        accept="application/pdf"
        className="hidden"
        onChange={async (event) => {
          try {
            await handleFiles(event.target.files?.[0]);
          } finally {
            event.target.value = '';
          }
        }}
      />
    </Card>
  );
}