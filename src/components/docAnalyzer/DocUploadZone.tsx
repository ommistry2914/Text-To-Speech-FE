import React, { useRef, useState } from "react";
import {
  UploadCloud,
  Loader2,
  FileUp,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { formatBytes, type UploadStage } from "@/types/document.types";

interface DocUploadZoneProps {
  stage: UploadStage;
  uploadPercent: number;
  indexingProgress: { indexed: number; total: number } | null;
  onFileSelected: (file: File) => void;
}

export const MAX_DOC_FILE_SIZE_MB = 2;
export const MAX_DOC_FILE_SIZE_BYTES = MAX_DOC_FILE_SIZE_MB * 1024 * 1024;

const ACCEPTED_EXTENSIONS = [".pdf", ".docx", ".txt", ".md", ".csv", ".json"];
const ACCEPTED_MIME_TYPES = new Set([
  "application/pdf",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "text/plain",
  "text/markdown",
  "text/csv",
  "application/json",
]);

function validateFile(file: File): string | null {
  if (file.size <= 0) {
    return "The selected file is empty. Please choose a valid document.";
  }

  const lowerName = file.name.toLowerCase();
  const hasValidExtension = ACCEPTED_EXTENSIONS.some((ext) =>
    lowerName.endsWith(ext)
  );
  const normalizedMime = (file.type || "").toLowerCase().split(";")[0].trim();
  const hasValidMime = normalizedMime
    ? ACCEPTED_MIME_TYPES.has(normalizedMime)
    : false;

  if (!hasValidExtension && !hasValidMime) {
    return "Unsupported file type. Allowed formats: PDF, DOCX, TXT, MD, CSV, JSON.";
  }

  if (file.size > MAX_DOC_FILE_SIZE_BYTES) {
    return `File "${file.name}" is ${formatBytes(file.size)}. Maximum allowed size is ${MAX_DOC_FILE_SIZE_MB} MB.`;
  }

  return null;
}

export const DocUploadZone: React.FC<DocUploadZoneProps> = ({
  stage,
  uploadPercent,
  indexingProgress,
  onFileSelected,
}) => {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);

  const isBusy = stage !== "idle";

  const handleFiles = (files: FileList | null) => {
    if (!files || files.length === 0 || isBusy) return;

    if (files.length > 1) {
      const msg = "Please upload one document at a time.";
      setValidationError(msg);
      toast.error(msg);
      return;
    }

    const file = files[0];
    const error = validateFile(file);
    if (error) {
      setValidationError(error);
      toast.error(error);
      return;
    }

    setValidationError(null);
    onFileSelected(file);
  };

  const getStageLabel = () => {
    switch (stage) {
      case "preparing":
        return "Preparing secure cloud upload...";
      case "uploading":
        return `Uploading document (${uploadPercent}%)`;
      case "processing":
        return "Extracting text & creating semantic chunks...";
      case "indexing":
        return indexingProgress && indexingProgress.total > 0
          ? `Indexing AI vectors (${indexingProgress.indexed}/${indexingProgress.total})...`
          : "Generating AI embeddings & insights...";
      default:
        return "";
    }
  };

  const progressBarPercent = () => {
    if (stage === "preparing") return 10;
    if (stage === "uploading") return Math.max(12, Math.round(uploadPercent * 0.45));
    if (stage === "processing") return 60;
    if (stage === "indexing") {
      if (indexingProgress && indexingProgress.total > 0) {
        return Math.min(
          98,
          65 + Math.round((indexingProgress.indexed / indexingProgress.total) * 33)
        );
      }
      return 78;
    }
    return 0;
  };

  return (
    <div className="space-y-2">
      <div
        onDragOver={(e) => {
          e.preventDefault();
          if (!isBusy) setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragging(false);
          handleFiles(e.dataTransfer.files);
        }}
        onClick={() => !isBusy && inputRef.current?.click()}
        className={cn(
          "relative rounded-xl border-2 border-dashed p-4 transition-all cursor-pointer select-none",
          isDragging
            ? "border-blue-500 bg-blue-500/10"
            : validationError
            ? "border-red-500/60 bg-red-500/5 hover:border-red-500"
            : "border-border bg-background/50 hover:border-blue-500/50 hover:bg-accent/40",
          isBusy && "cursor-wait opacity-90"
        )}
      >
        <input
          ref={inputRef}
          type="file"
          accept={ACCEPTED_EXTENSIONS.join(",")}
          className="hidden"
          disabled={isBusy}
          onChange={(e) => {
            handleFiles(e.target.files);
            e.target.value = "";
          }}
        />

        {!isBusy ? (
          <div className="flex flex-col items-center text-center gap-1.5 py-1.5">
            <div className="w-10 h-10 rounded-lg bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-500">
              <UploadCloud className="w-5 h-5" />
            </div>
            <p className="text-sm font-semibold text-foreground">
              Drop document or click to upload
            </p>
            <p className="text-xs text-muted-foreground">
              PDF, DOCX, TXT, MD, CSV, JSON (Max {MAX_DOC_FILE_SIZE_MB} MB)
            </p>
          </div>
        ) : (
          <div className="space-y-2 py-1">
            <div className="flex items-center gap-2 text-xs sm:text-sm font-medium text-foreground">
              {stage === "indexing" &&
              indexingProgress &&
              indexingProgress.indexed >= indexingProgress.total &&
              indexingProgress.total > 0 ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
              ) : (
                <Loader2 className="w-4 h-4 text-blue-500 animate-spin shrink-0" />
              )}
              <span className="truncate">{getStageLabel()}</span>
            </div>
            <div className="w-full h-1.5 rounded-full bg-muted overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-blue-500 to-purple-500 transition-all duration-300"
                style={{ width: `${progressBarPercent()}%` }}
              />
            </div>
            <p className="text-xs text-muted-foreground flex items-center gap-1">
              <FileUp className="w-3.5 h-3.5" />
              Secure chunked upload &amp; serverless indexing
            </p>
          </div>
        )}
      </div>

      {validationError && stage === "idle" && (
        <div className="flex items-start gap-1.5 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-600 dark:text-red-400">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{validationError}</span>
        </div>
      )}
    </div>
  );
};
