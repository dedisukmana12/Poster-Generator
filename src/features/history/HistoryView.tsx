import { useState } from 'react';
import { RotateCcw, Trash2, Sparkles } from 'lucide-react';
import type {
  GenerationHistoryItem,
  ModelCapabilityInfo,
} from '../../types/inspira';
import {
  formatIndonesianDate,
  getModelShortName,
} from '../../utils/posterLogic';

interface HistoryViewProps {
  history: GenerationHistoryItem[];
  availableModels: ModelCapabilityInfo[];
  onReuseFromHistory: (item: GenerationHistoryItem) => void;
  onClearHistory: () => void;
  onGoToCreate: () => void;
}

export function HistoryView({
  history,
  availableModels,
  onReuseFromHistory,
  onClearHistory,
  onGoToCreate,
}: HistoryViewProps) {
  const [confirmClear, setConfirmClear] = useState(false);

  return (
    <div className="space-y-6 pb-12">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <h1 className="font-editorial text-3xl font-semibold text-[#0B162C]">
            Riwayat Generasi
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Catatan seluruh percobaan pembuatan poster Anda di peramban ini, lengkap dengan pengaturan yang dapat dipakai kembali.
          </p>
        </div>

        {history.length > 0 && (
          <div className="flex items-center gap-2 shrink-0">
            {confirmClear ? (
              <>
                <span className="text-xs text-red-700 font-medium">
                  Hapus semua riwayat?
                </span>
                <button
                  type="button"
                  onClick={() => {
                    onClearHistory();
                    setConfirmClear(false);
                  }}
                  className="px-3 py-1.5 rounded-lg bg-red-700 text-white text-xs font-medium"
                >
                  Ya, Kosongkan
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClear(false)}
                  className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs text-slate-700"
                >
                  Batal
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmClear(true)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 hover:border-red-300 hover:text-red-700 text-xs font-medium text-slate-600 whitespace-nowrap"
              >
                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Bersihkan Riwayat</span>
              </button>
            )}
          </div>
        )}
      </div>

      {history.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200/80 p-10 text-center space-y-4">
          <div className="space-y-1 max-w-md mx-auto">
            <h2 className="font-editorial text-2xl font-semibold text-[#0B162C]">
              Belum ada riwayat generasi
            </h2>
            <p className="text-sm text-slate-600">
              Setiap kali Anda menghasilkan poster, waktu proses, model AI, rasio aspek, dan status hasilnya akan terekam di sini.
            </p>
          </div>
          <button
            type="button"
            onClick={onGoToCreate}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#0B162C] hover:bg-[#15284B] text-white text-sm font-medium"
          >
            <Sparkles className="w-4 h-4 text-[#D8B464]" aria-hidden="true" />
            <span>Buat Poster Pertama</span>
          </button>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-slate-200/80 overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 text-xs font-semibold text-slate-500 bg-[#F8F9FC]">
                <th className="py-3 px-4">Waktu</th>
                <th className="py-3 px-4">Tema & Judul</th>
                <th className="py-3 px-4">Gaya & Format</th>
                <th className="py-3 px-4">Model AI</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {history.map((item) => (
                <tr key={item.id} className="hover:bg-[#F8F9FC]/70">
                  <td className="py-3.5 px-4 text-xs font-mono tabular-nums text-slate-500 whitespace-nowrap">
                    {formatIndonesianDate(item.createdAt)}
                  </td>
                  <td className="py-3.5 px-4 max-w-xs">
                    <p className="font-medium text-[#0B162C] truncate">
                      {item.theme}
                    </p>
                    <p className="text-xs text-slate-500 truncate mt-0.5">
                      {item.headline}
                    </p>
                    {item.errorMessage && (
                      <p className="text-xs text-red-700 mt-1 line-clamp-2">
                        {item.errorMessage}
                      </p>
                    )}
                  </td>
                  <td className="py-3.5 px-4 text-xs text-slate-600 whitespace-nowrap">
                    {item.visualStyle} ·{' '}
                    <span className="font-mono tabular-nums">
                      {item.aspectRatio}
                    </span>
                    {item.resolution ? ` · ${item.resolution}` : ''}
                  </td>
                  <td className="py-3.5 px-4 text-xs text-slate-600 whitespace-nowrap">
                    {getModelShortName(item.imageModel, availableModels)}
                  </td>
                  <td className="py-3.5 px-4 text-xs whitespace-nowrap">
                    <span
                      className={`font-medium ${
                        item.status === 'success'
                          ? 'text-emerald-700'
                          : 'text-red-700'
                      }`}
                    >
                      {item.status === 'success' ? 'Berhasil' : 'Gagal'}
                    </span>
                    <span className="text-slate-400 font-mono tabular-nums ml-1.5">
                      {(item.durationMs / 1000).toFixed(1)}d
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-right whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => onReuseFromHistory(item)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 hover:border-[#0B162C] text-xs font-medium text-[#0B162C]"
                    >
                      <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Pakai Pengaturan</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
