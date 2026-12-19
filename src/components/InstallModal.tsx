import { useEffect } from "react";
import { Download } from "lucide-react";

interface InstallModalProps {
  open: boolean;
  onClose: () => void;
}

export function InstallModal({ open, onClose }: InstallModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="mm-modal-backdrop open"
      role="dialog"
      aria-modal="true"
      aria-labelledby="installHubTitle"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="mm-modal-sheet" dir="rtl">
        <div className="mm-modal-handle" aria-hidden="true" />
        <div className="mm-modal-icon" aria-hidden="true">
          <Download size={26} color="#1f5a45" />
        </div>
        <h3 id="installHubTitle">تثبيت Mersel Math كتطبيق</h3>
        <p>
          أضف المنصّة إلى الشاشة الرئيسية لتعمل بملء الشاشة وبسرعة عالية حتى عند
          انقطاع الإنترنت.
        </p>
        <div className="mm-modal-steps">
          <div>
            <strong>على iPhone / iPad (Safari):</strong> اضغط زر المشاركة{" "}
            <strong>⬆</strong> ثم اختر{" "}
            <strong>«إضافة إلى الشاشة الرئيسية»</strong>.
          </div>
          <div>
            <strong>على Android (Chrome):</strong> افتح القائمة{" "}
            <strong>⋮</strong> ثم اضغط <strong>«تثبيت التطبيق»</strong>.
          </div>
        </div>
        <button
          type="button"
          className="mm-btn mm-btn-primary"
          onClick={onClose}
          style={{ width: "100%" }}
        >
          حسناً، فهمت
        </button>
      </div>
    </div>
  );
}
