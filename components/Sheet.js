"use client";

// 화면 위에 뜨는 창. PC에서는 가운데 창, 휴대폰에서는 아래에서 올라오는 시트로 보여요.
// 카드(3D 회전) 안에서 열어도 깨지지 않게 body 바로 아래에 그려요(createPortal).
import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";

let openCount = 0; // 지금 열려 있는 창 개수

export default function Sheet({ open, onClose, title, children, wide = false }) {
  const closeRef = useRef(onClose);
  useEffect(() => {
    closeRef.current = onClose;
  });

  useEffect(() => {
    if (!open) return;
    // 창 위에 창이 또 열릴 수 있어서, 몇 겹째인지 세어 둬요 (Esc는 맨 위 창만 닫기)
    const level = (openCount += 1);
    const onKey = (e) => e.key === "Escape" && level === openCount && closeRef.current();
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden"; // 뒤 화면 스크롤 막기
    return () => {
      window.removeEventListener("keydown", onKey);
      openCount -= 1;
      if (openCount === 0) document.body.style.overflow = "";
    };
  }, [open]);

  if (!open || typeof document === "undefined") return null;

  return createPortal(
    <div className="sheet-backdrop" onClick={onClose}>
      <div
        className={`sheet ${wide ? "sheet-wide" : ""}`}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sheet-head">
          <h2>{title}</h2>
          <button className="icon-btn" onClick={onClose} aria-label="닫기">
            ✕
          </button>
        </div>
        <div className="sheet-body">{children}</div>
      </div>
    </div>,
    document.body
  );
}

// "정말 할까요?" 확인 창
export function ConfirmSheet({ open, title, message, confirmLabel = "확인", danger = false, onConfirm, onClose }) {
  return (
    <Sheet open={open} onClose={onClose} title={title}>
      <p className="sheet-text">{message}</p>
      <div className="row-end">
        <button className="btn ghost" onClick={onClose}>
          취소
        </button>
        <button
          className={`btn ${danger ? "danger" : "primary"}`}
          onClick={() => {
            onConfirm();
            onClose();
          }}
        >
          {confirmLabel}
        </button>
      </div>
    </Sheet>
  );
}
