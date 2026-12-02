import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { AlertTriangle, Check, X } from 'lucide-react';

type ConfirmOptions = {
  title: string;
  text: string;
  confirmText?: string;
  cancelText?: string;
  tone?: 'warning' | 'danger' | 'info';
};
type PendingConfirm = ConfirmOptions & { resolve: (value: boolean) => void };
type SweetAlertContextValue = { confirm: (options: ConfirmOptions) => Promise<boolean> };

const SweetAlertContext = createContext<SweetAlertContextValue | null>(null);

export const useSweetAlert = () => {
  const context = useContext(SweetAlertContext);
  if (!context) throw new Error('useSweetAlert must be used inside SweetAlertProvider');
  return context;
};

export const SweetAlertProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [queue, setQueue] = useState<PendingConfirm[]>([]);
  const pending = queue[0] || null;

  const confirm = useCallback((options: ConfirmOptions) => new Promise<boolean>((resolve) => {
    setQueue((current) => [...current, { ...options, resolve }]);
  }), []);

  const close = (accepted: boolean) => {
    if (!pending) return;
    pending.resolve(accepted);
    setQueue((current) => current.slice(1));
  };

  useEffect(() => {
    if (!pending) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') close(false);
      if (event.key === 'Enter') close(true);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [pending]);

  return (
    <SweetAlertContext.Provider value={{ confirm }}>
      {children}
      {pending && (
        <div className="sweetalert-backdrop" role="presentation" onMouseDown={(event) => {
          if (event.target === event.currentTarget) close(false);
        }}>
          <section className="sweetalert-panel" role="alertdialog" aria-modal="true" aria-labelledby="sweetalert-title" aria-describedby="sweetalert-description">
            <button type="button" className="sweetalert-close" aria-label="關閉視窗" onClick={() => close(false)}><X size={19} /></button>
            <div className={`sweetalert-icon sweetalert-icon-${pending.tone || 'warning'}`}>
              <AlertTriangle size={34} strokeWidth={2.4} />
            </div>
            <h2 id="sweetalert-title" className="sweetalert-title">{pending.title}</h2>
            <p id="sweetalert-description" className="sweetalert-description">{pending.text}</p>
            <div className="sweetalert-actions">
              <button type="button" className="sweetalert-cancel" onClick={() => close(false)}>{pending.cancelText || '再想一下'}</button>
              <button type="button" className="sweetalert-confirm" onClick={() => close(true)}><Check size={17} strokeWidth={3} />{pending.confirmText || '確定'}</button>
            </div>
          </section>
        </div>
      )}
    </SweetAlertContext.Provider>
  );
};
