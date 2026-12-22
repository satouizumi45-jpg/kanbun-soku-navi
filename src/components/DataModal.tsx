import React, { useRef, useState } from 'react';
import {
  AlertTriangle,
  Check,
  Copy,
  Download,
  RotateCcw,
  Upload,
  X,
} from 'lucide-react';

interface DataModalProps {
  isOpen: boolean;
  onClose: () => void;
  exportJson: () => string;
  importJson: (raw: string) => { ok: boolean; error?: string };
  resetAllData: () => void;
}

export const DataModal: React.FC<DataModalProps> = ({
  isOpen,
  onClose,
  exportJson,
  importJson,
  resetAllData,
}) => {
  const [importText, setImportText] = useState('');
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);
  const [confirmingReset, setConfirmingReset] = useState(false);
  const [copied, setCopied] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  if (!isOpen) return null;

  const handleDownload = () => {
    const json = exportJson();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const dateStamp = new Date().toISOString().slice(0, 10);
    a.href = url;
    a.download = `kanbun-soku-navi-backup-${dateStamp}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setFeedback({
      type: 'success',
      message: 'バックアップJSONファイルをダウンロードしました。',
    });
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(exportJson());
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
      setFeedback({
        type: 'success',
        message: 'バックアップJSONをクリップボードにコピーしました。',
      });
    } catch {
      setFeedback({
        type: 'error',
        message: 'クリップボードへのコピーに失敗しました。ダウンロードをご利用ください。',
      });
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = typeof reader.result === 'string' ? reader.result : '';
      const res = importJson(text);
      if (res.ok) {
        setFeedback({ type: 'success', message: 'ファイルから学習データを復元しました！' });
        setImportText('');
      } else {
        setFeedback({ type: 'error', message: res.error ?? '復元に失敗しました。' });
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handlePasteImport = () => {
    if (!importText.trim()) {
      setFeedback({ type: 'error', message: '復元するJSONテキストを貼り付けてください。' });
      return;
    }
    const res = importJson(importText);
    if (res.ok) {
      setFeedback({ type: 'success', message: '学習データを復元しました！' });
      setImportText('');
    } else {
      setFeedback({ type: 'error', message: res.error ?? '復元に失敗しました。' });
    }
  };

  const handleResetConfirm = () => {
    resetAllData();
    setConfirmingReset(false);
    setFeedback({ type: 'success', message: 'すべての学習履歴と習得データを初期化しました。' });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1C2536]/55 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="data-modal-title"
    >
      <div className="washi-card w-full max-w-lg rounded-2xl p-5 sm:p-6 max-h-[90dvh] overflow-y-auto">
        <div className="flex items-center justify-between border-b border-[#E6DFD3] pb-3.5">
          <div>
            <h2 id="data-modal-title" className="text-lg font-bold text-[#1C2536]">
              学習データのバックアップ・復元
            </h2>
            <p className="text-xs text-[#526075] mt-0.5">
              ブラウザの localStorage に自動保存されています
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="閉じる"
            className="rounded-lg p-1.5 text-[#526075] hover:bg-[#F3EFE7] hover:text-[#1C2536] cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {feedback && (
          <div
            className={`mt-4 rounded-xl px-3.5 py-2.5 text-xs font-semibold ${
              feedback.type === 'success'
                ? 'bg-[#2E7D5B]/10 text-[#2E7D5B] border border-[#2E7D5B]/25'
                : 'bg-[#C53D2F]/10 text-[#C53D2F] border border-[#C53D2F]/25'
            }`}
          >
            {feedback.message}
          </div>
        )}

        {/* Export Section */}
        <section className="mt-5">
          <h3 className="text-sm font-bold text-[#1C2536]">1. バックアップ書き出し（JSON）</h3>
          <p className="mt-1 text-xs text-[#526075]">
            機種変更や別ブラウザへの移行時に、進捗・要復習・模試履歴をそのまま引き継げます。
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <button
              id="export-json-download-btn"
              type="button"
              onClick={handleDownload}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#1C2536] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#2A374F] cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" />
              JSONをダウンロード
            </button>
            <button
              id="export-json-copy-btn"
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#E6DFD3] bg-[#FAF8F4] px-3.5 py-2 text-xs font-bold text-[#1C2536] transition hover:bg-[#F3EFE7] cursor-pointer"
            >
              {copied ? <Check className="h-3.5 w-3.5 text-[#2E7D5B]" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? 'コピー済' : 'JSONをコピー'}
            </button>
          </div>
        </section>

        {/* Import Section */}
        <section className="mt-6 border-t border-[#E6DFD3] pt-5">
          <h3 className="text-sm font-bold text-[#1C2536]">2. バックアップから復元（インポート）</h3>
          <div className="mt-2.5 flex items-center gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              onChange={handleFileUpload}
              className="hidden"
            />
            <button
              id="import-json-file-btn"
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#1C2536]/20 bg-white px-3.5 py-2 text-xs font-bold text-[#1C2536] transition hover:bg-[#FAF8F4] cursor-pointer"
            >
              <Upload className="h-3.5 w-3.5" />
              JSONファイルを選択
            </button>
          </div>
          <textarea
            value={importText}
            onChange={(e) => setImportText(e.target.value)}
            rows={3}
            placeholder="またはバックアップJSONをここに貼り付けて復元..."
            className="mt-2.5 w-full rounded-xl border border-[#E6DFD3] bg-[#FAF8F4] p-2.5 font-mono text-xs text-[#1C2536] placeholder:text-[#8A94A6] focus:border-[#1C2536] focus:outline-none"
          />
          <button
            id="import-json-paste-btn"
            type="button"
            onClick={handlePasteImport}
            className="mt-2 inline-flex items-center gap-1.5 rounded-xl bg-[#2E7D5B] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#25674B] cursor-pointer"
          >
            貼り付けたJSONから復元
          </button>
        </section>

        {/* Reset Section (No window.confirm!) */}
        <section className="mt-6 border-t border-[#E6DFD3] pt-5">
          <h3 className="text-sm font-bold text-[#C53D2F]">3. 学習データのリセット</h3>
          {!confirmingReset ? (
            <div className="mt-2 flex items-center justify-between gap-3">
              <p className="text-xs text-[#526075]">
                習得状況・要復習リスト・模試履歴をすべて初期状態に戻します。
              </p>
              <button
                id="request-reset-data-btn"
                type="button"
                onClick={() => setConfirmingReset(true)}
                className="shrink-0 inline-flex items-center gap-1.5 rounded-xl border border-[#C53D2F]/35 bg-[#C53D2F]/5 px-3.5 py-2 text-xs font-bold text-[#C53D2F] transition hover:bg-[#C53D2F]/12 cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                初期化する
              </button>
            </div>
          ) : (
            <div className="mt-2.5 rounded-xl border border-[#C53D2F]/40 bg-[#C53D2F]/6 p-3.5">
              <div className="flex items-start gap-2 text-xs font-semibold text-[#C53D2F]">
                <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>
                  本当にすべての進捗・模試履歴を削除しますか？この操作は元に戻せません（先にJSONバックアップ推奨）。
                </span>
              </div>
              <div className="mt-3 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmingReset(false)}
                  className="rounded-lg border border-[#E6DFD3] bg-white px-3 py-1.5 text-xs font-bold text-[#1C2536] hover:bg-[#FAF8F4] cursor-pointer"
                >
                  キャンセル
                </button>
                <button
                  id="confirm-reset-data-btn"
                  type="button"
                  onClick={handleResetConfirm}
                  className="rounded-lg bg-[#C53D2F] px-3.5 py-1.5 text-xs font-bold text-white hover:bg-[#A53024] cursor-pointer"
                >
                  完全にリセットする
                </button>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
