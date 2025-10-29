"use client";

import { useState } from "react";

interface UploadButtonProps {
  onFileSelect: (url: string) => void;
}

export default function UploadButton({ onFileSelect }: UploadButtonProps) {
  // const [isDragging, setIsDragging] = useState(false);
  const [dragCounter, setDragCounter] = useState(0);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];

    if (file) {
      const fileURL = URL.createObjectURL(file);
      onFileSelect(fileURL);
    }
  };

  const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
    // setIsDragging(false);
    setDragCounter(0);

    const file = event.dataTransfer.files?.[0];
    if (file && file.type === "application/pdf") {
      const fileURL = URL.createObjectURL(file);
      onFileSelect(fileURL);
    }
  };

  const handleDragOver = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
  };

  const handleDragEnter = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    // setIsDragging(true);
    setDragCounter((prev) => prev + 1);
  };

  const handleDragLeave = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    // setIsDragging(false);
    setDragCounter((prev) => prev - 1);
  };

  return (
    <div
      onDrop={handleDrop}
      onDragOver={handleDragOver}
      onDragEnter={handleDragEnter}
      onDragLeave={handleDragLeave}
      className={`border-2 border-dashed rounded-lg p-6 text-center transition-colors cursor-pointer ${
        dragCounter > 0
          ? "border-blue-600 bg-blue-50 dark:bg-blue-900/20"
          : "border-gray-300 hover:border-gray-400"
      }`}
    >
      <p className="mb-2 text-sm dark:text-gray-300">
        Drag and drop a PDF here, or
      </p>
      <label className="cursor-pointer text-blue-600 hover:text-blue-700 font-medium">
        Choose File
        <input
          type="file"
          accept="application/pdf"
          onChange={handleFileChange}
          className="hidden"
        />
      </label>
    </div>
  );
}
