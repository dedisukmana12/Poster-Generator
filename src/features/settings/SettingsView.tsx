import { useState } from 'react';
import { ShieldCheck, Trash2, Check } from 'lucide-react';
import {
  ASPECT_RATIO_OPTIONS,
  type AspectRatioOption,
  type ImageModelId,
  type ImageResolutionOption,
  type ServerCapabilities,
  type UserSettings,
} from '../../types/inspira';

interface SettingsViewProps {
  settings: UserSettings;
  capabilities: ServerCapabilities | null;
  posterCount: number;
  historyCount: number;
  hasActivePhoto: boolean;
  onUpdateSettings: (next: UserSettings) => void;
  onClearUploadedPhoto: () => void;
  onClearAllCollection: () => void;
  onClearAllHistory: () => void;
}

export function SettingsView({
  settings,
  capabilities,
  posterCount,
  historyCount,
  hasActivePhoto,
  onUpdateSettings,
  onClearUploadedPhoto,
  onClearAllCollection,
  onClearAllHistory,
}: SettingsViewProps) {
  const [confirmClearCollection, setConfirmClearCollection] = useState(false);

  const models = capabilities?.imageModels ?? [];
  const selectedModel = models.find((m) => m.id === settings.defaultImageModel);
  const supportedResolutions = selectedModel?.supportedResolutions ?? ['1K'];

  return (
    <div className="space-y-8 pb-14 max-w-4xl">
      <div className="border-b border-slate-200 pb-4">
        <h1 className="font-editorial text-3xl font-semibold text-[#0B162C]">
          Pengaturan Studio
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Atur preferensi model AI, format poster bawaan, mode lanjutan, dan kendali privasi data lokal Anda.
        </p>
      </div>

      {/* Model Configuration */}
      <section className="bg-white rounded-xl border border-slate-200/80 p-6 space-y-5">
        <div>
          <h2 className="font-editorial text-2xl font-semibold text-[#0B162C]">
            Pilihan Model Generasi Gambar
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Model yang dipilih akan selalu dihormati tanpa pernah diganti secara diam-diam saat proses generasi berlangsung.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
          {models.map((model) => {
            const isSelected = settings.defaultImageModel === model.id;
            return (
              <button
                key={model.id}
                type="button"
                onClick={() => {
                  const nextRes = model.supportedResolutions.includes(
                    settings.defaultResolution,
                  )
                    ? settings.defaultResolution
                    : model.supportedResolutions[0] || '1K';
                  onUpdateSettings({
                    ...settings,
                    defaultImageModel: model.id as ImageModelId,
                    defaultResolution: nextRes,
                  });
                }}
                aria-pressed={isSelected}
                className={`text-left p-4 rounded-xl border transition-colors flex flex-col justify-between gap-3 cursor-pointer ${
                  isSelected
                    ? 'border-[#0B162C] bg-[#0B162C] text-white'
                    : 'border-slate-200 bg-white hover:border-[#C59B43] text-[#0B162C]'
                }`}
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`text-[11px] font-medium ${
                        isSelected ? 'text-[#D8B464]' : 'text-[#9A7424]'
                      }`}
                    >
                      {model.roleLabel}
                    </span>
                    {isSelected && (
                      <Check
                        className="w-4 h-4 text-[#D8B464] shrink-0"
                        aria-hidden="true"
                      />
                    )}
                  </div>
                  <p className="text-sm font-semibold">{model.displayName}</p>
                  <p
                    className={`text-xs leading-relaxed ${
                      isSelected ? 'text-slate-300' : 'text-slate-600'
                    }`}
                  >
                    {model.description}
                  </p>
                </div>
                <p
                  className={`text-[11px] font-mono ${
                    isSelected ? 'text-slate-400' : 'text-slate-500'
                  }`}
                >
                  {model.id} · Resolusi: {model.supportedResolutions.join(', ')}
                </p>
              </button>
            );
          })}
        </div>

        <p className="text-xs text-slate-500 pt-2 border-t border-slate-100">
          Model analisis tema & penulisan konten:{' '}
          <span className="font-mono text-[#0B162C]">
            {capabilities?.textModel || 'gemini-4-hydrogen'}
          </span>{' '}
          (diproses sepenuhnya di server).
        </p>
      </section>

      {/* Default Format & Workflow Preferences */}
      <section className="bg-white rounded-xl border border-slate-200/80 p-6 space-y-5">
        <h2 className="font-editorial text-2xl font-semibold text-[#0B162C]">
          Preferensi Bawaan Studio
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div className="space-y-1.5">
            <label
              htmlFor="settings-default-ratio"
              className="block text-xs font-semibold text-[#0B162C]"
            >
              Rasio Aspek Bawaan
            </label>
            <select
              id="settings-default-ratio"
              value={settings.defaultAspectRatio}
              onChange={(e) =>
                onUpdateSettings({
                  ...settings,
                  defaultAspectRatio: e.target.value as AspectRatioOption,
                })
              }
              className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 bg-white text-[#0B162C]"
            >
              {ASPECT_RATIO_OPTIONS.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.label} — {r.orientation}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="settings-default-res"
              className="block text-xs font-semibold text-[#0B162C]"
            >
              Resolusi Keluaran Bawaan
            </label>
            <select
              id="settings-default-res"
              value={
                supportedResolutions.includes(settings.defaultResolution)
                  ? settings.defaultResolution
                  : supportedResolutions[0] || '1K'
              }
              disabled={!selectedModel?.supportsImageSizeParam}
              onChange={(e) =>
                onUpdateSettings({
                  ...settings,
                  defaultResolution: e.target.value as ImageResolutionOption,
                })
              }
              className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 bg-white text-[#0B162C] disabled:bg-slate-50 disabled:text-slate-400"
            >
              {supportedResolutions.map((res) => (
                <option key={res} value={res}>
                  {res}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="space-y-3 pt-2 border-t border-slate-100">
          <label className="flex items-start gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={settings.autoSaveToCollection}
              onChange={(e) =>
                onUpdateSettings({
                  ...settings,
                  autoSaveToCollection: e.target.checked,
                })
              }
              className="mt-1 w-4 h-4 rounded accent-[#0B162C]"
            />
            <span className="text-sm text-slate-700">
              <strong className="text-[#0B162C] block">
                Simpan otomatis ke Koleksi Saya
              </strong>
              <span className="text-xs text-slate-500">
                Setiap poster yang berhasil dibuat langsung disimpan ke penyimpanan lokal peramban Anda.
              </span>
            </span>
          </label>

          <label className="flex items-start gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={settings.enableAdvancedPromptMode}
              onChange={(e) =>
                onUpdateSettings({
                  ...settings,
                  enableAdvancedPromptMode: e.target.checked,
                })
              }
              className="mt-1 w-4 h-4 rounded accent-[#0B162C]"
            />
            <span className="text-sm text-slate-700">
              <strong className="text-[#0B162C] block">
                Buka Mode Lanjutan Prompt secara bawaan
              </strong>
              <span className="text-xs text-slate-500">
                Menampilkan panel inspeksi dan penyuntingan prompt dinamis langsung pada halaman Buat Poster.
              </span>
            </span>
          </label>
        </div>
      </section>

      {/* Privacy & Local Data Governance */}
      <section className="bg-white rounded-xl border border-slate-200/80 p-6 space-y-5">
        <div className="flex items-start gap-3">
          <ShieldCheck
            className="w-5 h-5 text-[#0B162C] shrink-0 mt-0.5"
            aria-hidden="true"
          />
          <div className="space-y-1">
            <h2 className="font-editorial text-2xl font-semibold text-[#0B162C]">
              Privasi Foto & Penyimpanan Lokal
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              INSPIRA AI tidak mewajibkan pembuatan akun dan tidak mengunggah foto pribadi Anda ke penyimpanan publik. Koleksi poster disimpan hanya di peramban ini (IndexedDB) dan tidak disinkronkan ke cloud.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-slate-100">
          <div className="p-4 rounded-xl bg-[#F8F9FC] border border-slate-200/70 flex flex-col justify-between gap-3">
            <div>
              <p className="text-xs font-semibold text-[#0B162C]">
                Foto Sesi Aktif
              </p>
              <p className="text-xs text-slate-500 mt-0.5">
                {hasActivePhoto
                  ? '1 foto pribadi sedang dimuat di memori sesi.'
                  : 'Tidak ada foto pribadi yang dimuat.'}
              </p>
            </div>
            <button
              type="button"
              disabled={!hasActivePhoto}
              onClick={onClearUploadedPhoto}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 hover:border-red-300 hover:text-red-700 disabled:opacity-45 text-xs font-medium text-slate-700"
            >
              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Hapus Foto Sesi</span>
            </button>
          </div>

          <div className="p-4 rounded-xl bg-[#F8F9FC] border border-slate-200/70 flex flex-col justify-between gap-3">
            <div>
              <p className="text-xs font-semibold text-[#0B162C]">
                Koleksi Lokal (<span className="font-mono tabular-nums">{posterCount}</span>)
              </p>
              <p className="text-xs text-slate-500 mt-0.5">
                Menghapus seluruh poster tersimpan dari peramban ini.
              </p>
            </div>
            {confirmClearCollection ? (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onClearAllCollection();
                    setConfirmClearCollection(false);
                  }}
                  className="flex-1 py-1.5 rounded-lg bg-red-700 text-white text-xs font-medium"
                >
                  Hapus Semua
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClearCollection(false)}
                  className="px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs text-slate-600"
                >
                  Batal
                </button>
              </div>
            ) : (
              <button
                type="button"
                disabled={posterCount === 0}
                onClick={() => setConfirmClearCollection(true)}
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 hover:border-red-300 hover:text-red-700 disabled:opacity-45 text-xs font-medium text-slate-700"
              >
                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Kosongkan Koleksi</span>
              </button>
            )}
          </div>

          <div className="p-4 rounded-xl bg-[#F8F9FC] border border-slate-200/70 flex flex-col justify-between gap-3">
            <div>
              <p className="text-xs font-semibold text-[#0B162C]">
                Riwayat (<span className="font-mono tabular-nums">{historyCount}</span>)
              </p>
              <p className="text-xs text-slate-500 mt-0.5">
                Menghapus catatan aktivitas generasi dari peramban ini.
              </p>
            </div>
            <button
              type="button"
              disabled={historyCount === 0}
              onClick={onClearAllHistory}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 hover:border-red-300 hover:text-red-700 disabled:opacity-45 text-xs font-medium text-slate-700"
            >
              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Hapus Riwayat</span>
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
