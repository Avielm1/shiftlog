'use client';

import { useRef, useState } from 'react';
import { Camera, X } from 'lucide-react';

interface PhotoCaptureProps {
  onCapture: (base64: string | null) => void;
  preview: string | null;
}

export function PhotoCapture({ onCapture, preview }: PhotoCaptureProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [expanded, setExpanded] = useState(false);

  function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const MAX = 800;
        let { width, height } = img;
        if (width > MAX || height > MAX) {
          if (width > height) { height = Math.round((height * MAX) / width); width = MAX; }
          else { width = Math.round((width * MAX) / height); height = MAX; }
        }
        canvas.width = width;
        canvas.height = height;
        canvas.getContext('2d')?.drawImage(img, 0, 0, width, height);
        onCapture(canvas.toDataURL('image/jpeg', 0.8));
      };
      img.src = ev.target?.result as string;
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  }

  return (
    <div className="flex items-center gap-2">
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        capture="environment"
        onChange={handleFile}
        className="hidden"
      />
      {preview ? (
        <div className="relative">
          <img
            src={preview}
            alt="Attachment"
            className="w-12 h-12 object-cover rounded-lg border border-white/10 cursor-pointer"
            onClick={() => setExpanded(true)}
          />
          <button
            type="button"
            onClick={() => onCapture(null)}
            className="absolute -top-1.5 -right-1.5 bg-red-500 rounded-full w-4 h-4 flex items-center justify-center"
          >
            <X className="w-2.5 h-2.5 text-white" />
          </button>
          {expanded && (
            <div
              className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center p-4"
              onClick={() => setExpanded(false)}
            >
              <img src={preview} alt="Full size" className="max-w-full max-h-full rounded-xl" />
            </div>
          )}
        </div>
      ) : (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="p-3 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-gray-400 hover:text-gray-200 transition"
          title="Add photo"
        >
          <Camera className="w-5 h-5" />
        </button>
      )}
    </div>
  );
}
