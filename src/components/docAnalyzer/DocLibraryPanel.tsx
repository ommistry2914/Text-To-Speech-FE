import React from "react";
import {
  FileText,
  Search,
  Trash2,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  Loader2,
  HardDrive,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { formatBytes, type DocItem } from "@/types/document.types";

interface DocLibraryPanelProps {
  documents: DocItem[];
  selectedDocId: string | null;
  search: string;
  totalBytes: number;
  isLoading: boolean;
  deletingId: string | null;
  retryingId: string | null;
  onSearchChange: (value: string) => void;
  onSelectDoc: (docId: string) => void;
  onDeleteDoc: (docId: string) => void;
  onRetryDoc: (docId: string) => void;
}

export const DocLibraryPanel: React.FC<DocLibraryPanelProps> = ({
  documents,
  selectedDocId,
  search,
  totalBytes,
  isLoading,
  deletingId,
  retryingId,
  onSearchChange,
  onSelectDoc,
  onDeleteDoc,
  onRetryDoc,
}) => {
  return (
    <div className="flex flex-col h-full min-h-0 space-y-3">
      {/* Search + Storage summary */}
      <div className="space-y-2">
        <div className="relative">
          <Search className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
          <Input
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search documents..."
            className="pl-9 h-9 text-sm rounded-lg"
          />
        </div>
        <div className="flex items-center justify-between text-xs text-muted-foreground px-1">
          <span>
            {documents.length} document{documents.length === 1 ? "" : "s"}
          </span>
          <span className="inline-flex items-center gap-1">
            <HardDrive className="w-3.5 h-3.5" />
            {formatBytes(totalBytes)} stored
          </span>
        </div>
      </div>

      {/* Document List */}
      <div className="flex-1 overflow-y-auto space-y-2 pr-1">
        {isLoading ? (
          <div className="flex items-center justify-center py-10 text-muted-foreground text-sm gap-2">
            <Loader2 className="w-4 h-4 animate-spin" />
            Loading library...
          </div>
        ) : documents.length === 0 ? (
          <div className="text-center py-8 px-4 rounded-xl border border-dashed border-border text-sm text-muted-foreground">
            No documents yet. Upload a PDF, DOCX, or text file above to begin.
          </div>
        ) : (
          documents.map((doc) => {
            const isSelected = doc._id === selectedDocId;
            const isReady = doc.status === "ready";
            const isFailed = doc.status === "failed";
            const isProcessing =
              doc.status === "processing" ||
              doc.status === "indexing" ||
              doc.status === "uploading";

            return (
              <div
                key={doc._id}
                onClick={() => onSelectDoc(doc._id)}
                className={cn(
                  "group relative rounded-xl border p-3 cursor-pointer transition-all",
                  isSelected
                    ? "bg-blue-500/10 border-blue-500/40 shadow-sm"
                    : "bg-card/60 border-border hover:bg-accent/50"
                )}
              >
                <div className="flex items-start gap-2.5">
                  <div
                    className={cn(
                      "w-9 h-9 rounded-lg flex items-center justify-center shrink-0 border",
                      isSelected
                        ? "bg-blue-500/15 border-blue-500/30 text-blue-500"
                        : "bg-muted/60 border-border text-muted-foreground"
                    )}
                  >
                    <FileText className="w-4 h-4" />
                  </div>

                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-foreground truncate pr-12">
                      {doc.originalName}
                    </p>
                    <div className="flex items-center gap-1.5 mt-1 text-xs text-muted-foreground flex-wrap">
                      <span>{formatBytes(doc.fileSize)}</span>
                      {doc.pageCount > 0 && (
                        <>
                          <span>•</span>
                          <span>
                            {doc.pageCount} {doc.pageCount === 1 ? "pg" : "pgs"}
                          </span>
                        </>
                      )}
                      <span>•</span>
                      {isReady && (
                        <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-medium">
                          <CheckCircle2 className="w-3 h-3" />
                          Ready
                        </span>
                      )}
                      {isFailed && (
                        <span className="inline-flex items-center gap-1 text-red-500 font-medium">
                          <AlertCircle className="w-3 h-3" />
                          Failed
                        </span>
                      )}
                      {isProcessing && (
                        <span className="inline-flex items-center gap-1 text-blue-500 font-medium">
                          <Loader2 className="w-3 h-3 animate-spin" />
                          {doc.status === "indexing" && doc.chunkCount > 0
                            ? `${doc.indexedChunks}/${doc.chunkCount}`
                            : doc.status}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Action buttons — visible on mobile/touch, hover-revealed on desktop */}
                <div
                  className="absolute top-2.5 right-2 flex items-center gap-1 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity"
                  onClick={(e) => e.stopPropagation()}
                >
                  {(isFailed || doc.status === "indexing") && (
                    <Button
                      size="icon"
                      variant="ghost"
                      className="h-7 w-7 text-blue-500 hover:text-blue-600 hover:bg-blue-500/10"
                      title="Resume / Retry processing"
                      disabled={retryingId === doc._id}
                      onClick={() => onRetryDoc(doc._id)}
                    >
                      <RefreshCw
                        className={cn(
                          "w-3.5 h-3.5",
                          retryingId === doc._id && "animate-spin"
                        )}
                      />
                    </Button>
                  )}
                  <Button
                    size="icon"
                    variant="ghost"
                    className="h-7 w-7 text-muted-foreground hover:text-red-500 hover:bg-red-500/10"
                    title="Delete document"
                    disabled={deletingId === doc._id}
                    onClick={() => onDeleteDoc(doc._id)}
                  >
                    {deletingId === doc._id ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Trash2 className="w-3.5 h-3.5" />
                    )}
                  </Button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
