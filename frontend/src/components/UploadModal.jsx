import { useEffect } from "react";
import { X } from "lucide-react";
import UploadBox from "./UploadBox";

export default function UploadModal({ onDone, onClose }) {
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-xl bg-gray-900 border border-gray-800 rounded-2xl p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          aria-label="Close"
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-200"
        >
          <X size={18} />
        </button>
        <UploadBox onDone={onDone} embedded />
      </div>
    </div>
  );
}