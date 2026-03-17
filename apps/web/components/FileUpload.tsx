"use client";

import { useState, useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { Upload, CheckCircle, XCircle, Loader2 } from "lucide-react";
import clsx from "clsx";

interface FileUploadProps {
  onUploadComplete: (document: {
    id: string;
    name: string;
    file_type: string;
    created_at: string;
  }) => void;
}

type UploadStatus = "idle" | "uploading" | "success" | "error";

export default function FileUpload({ onUploadComplete }: FileUploadProps) {
  const [status, setStatus] = useState<UploadStatus>("idle");
  const [errorMessage, setErrorMessage] = useState("");
  const [fileName, setFileName] = useState("");

  const onDrop = useCallback(
    async (acceptedFiles: File[]) => {
      if (acceptedFiles.length === 0) return;

      const file = acceptedFiles[0];
      setFileName(file.name);
      setStatus("uploading");
      setErrorMessage("");

      try {
        const formData = new FormData();
        formData.append("file", file);

        const res = await fetch("/api/upload", {
          method: "POST",
          body: formData,
        });

        if (!res.ok) {
          const body = await res.json().catch(() => ({}));
          throw new Error(body.error || `Upload failed (${res.status})`);
        }

        const data = await res.json();
        setStatus("success");
        onUploadComplete(data);

        setTimeout(() => setStatus("idle"), 3000);
      } catch (err: unknown) {
        const message =
          err instanceof Error ? err.message : "Something went wrong";
        setErrorMessage(message);
        setStatus("error");
        setTimeout(() => setStatus("idle"), 5000);
      }
    },
    [onUploadComplete]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      "application/pdf": [".pdf"],
      "text/csv": [".csv"],
      "text/plain": [".txt"],
      "application/json": [".json"],
    },
    multiple: false,
    disabled: status === "uploading",
  });

  return (
    <div
      {...getRootProps()}
      className={clsx(
        "relative flex flex-col items-center justify-center rounded-xl border-2 border-dashed p-12 transition-all duration-200 cursor-pointer",
        "min-h-[260px]",
        isDragActive
          ? "border-cyan-400 bg-cyan-950/30"
          : status === "success"
            ? "border-emerald-500/60 bg-emerald-950/20"
            : status === "error"
              ? "border-red-500/60 bg-red-950/20"
              : "border-gray-700 bg-gray-900/50 hover:border-cyan-600 hover:bg-gray-900/80"
      )}
    >
      <input {...getInputProps()} />

      {status === "uploading" && (
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="h-12 w-12 animate-spin text-cyan-400" />
          <p className="text-sm font-medium text-gray-300">
            Uploading &amp; processing{" "}
            <span className="text-cyan-400">{fileName}</span>...
          </p>
          <div className="mt-2 h-1.5 w-48 overflow-hidden rounded-full bg-gray-800">
            <div className="h-full animate-pulse rounded-full bg-gradient-to-r from-cyan-500 to-teal-500" />
          </div>
        </div>
      )}

      {status === "success" && (
        <div className="flex flex-col items-center gap-3">
          <CheckCircle className="h-12 w-12 text-emerald-400" />
          <p className="text-sm font-medium text-emerald-300">
            <span className="text-white">{fileName}</span> uploaded
            successfully!
          </p>
        </div>
      )}

      {status === "error" && (
        <div className="flex flex-col items-center gap-3">
          <XCircle className="h-12 w-12 text-red-400" />
          <p className="text-sm font-medium text-red-300">{errorMessage}</p>
          <p className="text-xs text-gray-500">Click or drop to try again</p>
        </div>
      )}

      {status === "idle" && (
        <div className="flex flex-col items-center gap-4">
          <div
            className={clsx(
              "rounded-2xl p-4 transition-colors",
              isDragActive ? "bg-cyan-900/40" : "bg-gray-800"
            )}
          >
            <Upload
              className={clsx(
                "h-10 w-10 transition-colors",
                isDragActive ? "text-cyan-300" : "text-gray-400"
              )}
            />
          </div>
          <div className="text-center">
            <p className="text-sm font-medium text-gray-200">
              {isDragActive
                ? "Drop your file here..."
                : "Drag & drop a file, or click to browse"}
            </p>
            <p className="mt-1.5 text-xs text-gray-500">
              Supported formats: PDF, CSV, TXT, JSON
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
