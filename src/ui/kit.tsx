import { useEffect, useRef, type ReactNode } from "react";

export const Icon = ({ n, fill, duo }: { n: string; fill?: boolean; duo?: boolean }) => <i className={`${duo ? "ph-duotone" : fill ? "ph-fill" : "ph-bold"} ph-${n}`} aria-hidden="true" />;
export const Logo = ({ size = 34 }: { size?: number }) => <img src="./favicon.svg" width={size} height={size} alt="" />;
export function Dialog({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => { ref.current?.showModal(); }, []);
  return <dialog ref={ref} aria-label={title} onCancel={(e) => { e.preventDefault(); onClose(); }} onMouseDown={(e) => { if (e.target === ref.current) onClose(); }}><div className="dialog"><h2>{title}</h2>{children}</div></dialog>;
}
