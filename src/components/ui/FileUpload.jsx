import React, { useRef, useState } from "react";
import { UploadCloud, File, X, AlertCircle } from "lucide-react";
import { cn } from "./cn";

export const FileUpload = React.forwardRef(
  (
    {
      value,
      onChange,
      accept = "image/*,.pdf",
      maxSizeMb = 5,
      helper = "PNG, JPG, WebP, or PDF up to 5MB",
      className,
      disabled = false,
      error,
      ...props
    },
    ref
  ) => {
    const inputRef = useRef(null);
    const [isDragging, setIsDragging] = useState(false);
    const [localError, setLocalError] = useState(null);

    const validateAndSet = (file) => {
      setLocalError(null);
      if (!file) return;
      if (file.size > maxSizeMb * 1024 * 1024) {
        setLocalError(`File size exceeds ${maxSizeMb}MB maximum limit.`);
        return;
      }
      onChange?.(file);
    };

    const handleFileChange = (e) => {
      const file = e.target.files?.[0];
      validateAndSet(file);
    };

    const handleDrop = (e) => {
      e.preventDefault();
      setIsDragging(false);
      if (disabled) return;
      const file = e.dataTransfer.files?.[0];
      validateAndSet(file);
    };

    const handleKeyDown = (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        if (!disabled) inputRef.current?.click();
      }
    };

    const displayError = error || localError;

    return (
      <div className={cn("w-full", className)}>
        <input
          ref={(node) => {
            inputRef.current = node;
            if (typeof ref === "function") ref(node);
            else if (ref) ref.current = node;
          }}
          type="file"
          accept={accept}
          onChange={handleFileChange}
          disabled={disabled}
          className="hidden"
          {...props}
        />

        {value ? (
          <div className="p-3 bg-slate-900 border border-slate-800 rounded-xl flex items-center justify-between shadow-sm">
            <div className="flex items-center gap-2.5 text-xs text-slate-200 truncate">
              <div className="w-8 h-8 rounded-lg bg-brand-500/10 border border-brand-500/20 flex items-center justify-center text-brand-400 shrink-0">
                <File className="w-4 h-4" />
              </div>
              <div className="flex flex-col truncate">
                <span className="font-medium text-slate-200 truncate">
                  {typeof value === "string" ? value.split("/").pop() : value.name}
                </span>
                {value.size && (
                  <span className="text-[10px] text-slate-500 font-mono">
                    {(value.size / (1024 * 1024)).toFixed(2)} MB
                  </span>
                )}
              </div>
            </div>
            {!disabled && (
              <button
                type="button"
                onClick={() => {
                  onChange?.(null);
                  if (inputRef.current) inputRef.current.value = "";
                }}
                className="p-1.5 text-slate-400 hover:text-rose-400 hover:bg-slate-800 rounded-lg transition-colors"
                aria-label="Remove uploaded file"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        ) : (
          <div
            tabIndex={disabled ? -1 : 0}
            onClick={() => !disabled && inputRef.current?.click()}
            onKeyDown={handleKeyDown}
            onDragOver={(e) => {
              e.preventDefault();
              if (!disabled) setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            className={cn(
              "border-2 border-dashed rounded-xl p-6 flex flex-col items-center justify-center text-center cursor-pointer transition-all outline-none focus-visible:ring-2 focus-visible:ring-brand-500/50 select-none",
              isDragging
                ? "border-brand-500 bg-brand-500/10"
                : "border-slate-800 hover:border-slate-700 bg-slate-900/40 hover:bg-slate-900/80",
              disabled && "opacity-50 cursor-not-allowed",
              displayError && "border-rose-500/60 bg-rose-500/5"
            )}
          >
            <div className="w-10 h-10 rounded-full bg-slate-800/80 border border-slate-700/80 flex items-center justify-center text-slate-400 mb-2">
              <UploadCloud className="w-5 h-5" />
            </div>
            <p className="text-xs font-semibold text-slate-200">
              Click or drag file to upload
            </p>
            <span className="text-[11px] text-slate-500 mt-1">{helper}</span>
          </div>
        )}

        {displayError && (
          <div className="flex items-center gap-1.5 mt-1.5 text-[11px] text-rose-400 font-medium">
            <AlertCircle className="w-3.5 h-3.5 shrink-0" />
            <span>{displayError}</span>
          </div>
        )}
      </div>
    );
  }
);

FileUpload.displayName = "FileUpload";
export default FileUpload;
