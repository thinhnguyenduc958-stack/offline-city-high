import { useState } from 'react';
import { Gamepad2, Monitor, SlidersHorizontal, Volume2, X } from 'lucide-react';
import type { QualityPreset } from '../types/gameTypes';
import { useGameStore } from '../../store/gameStore';

type SettingsTab = 'graphics' | 'audio' | 'controls' | 'gameplay';

export function SettingsModal() {
  const settings = useGameStore((s) => s.settings);
  const updateSettings = useGameStore((s) => s.updateSettings);
  const applyQualityPreset = useGameStore((s) => s.applyQualityPreset);
  const closeSettings = useGameStore((s) => s.closeSettings);

  const [tab, setTab] = useState<SettingsTab>('graphics');

  return (
    <div
      data-testid="settings-modal"
      className="absolute inset-0 z-40 flex items-center justify-center bg-slate-950/75 p-4"
    >
      <div className="w-full max-w-md rounded-2xl border border-white/15 bg-slate-950/95 p-5 shadow-2xl">
        <div className="flex items-center justify-between border-b border-white/10 pb-3">
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="h-4 w-4 text-sky-300" />
            <h2 className="text-base font-bold text-white">Cài đặt trò chơi</h2>
          </div>
          <button
            type="button"
            onClick={closeSettings}
            className="cursor-pointer rounded-lg p-1 text-slate-400 transition hover:bg-slate-800 hover:text-white"
            aria-label="Đóng cài đặt"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Category Tabs */}
        <div className="mt-3 grid grid-cols-4 gap-1 rounded-xl bg-slate-900 p-1 text-[11px] font-semibold">
          {(
            [
              ['graphics', 'Đồ họa', Monitor],
              ['audio', 'Âm thanh', Volume2],
              ['controls', 'Điều khiển', Gamepad2],
              ['gameplay', 'Lối chơi', SlidersHorizontal],
            ] as const
          ).map(([id, label, Icon]) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`flex cursor-pointer items-center justify-center gap-1 rounded-lg py-1.5 transition ${
                tab === id ? 'bg-amber-400 text-slate-950' : 'text-slate-300 hover:text-white'
              }`}
            >
              <Icon className="h-3 w-3" />
              {label}
            </button>
          ))}
        </div>

        <div className="mt-4 min-h-[220px] space-y-4 text-xs">
          {tab === 'graphics' && (
            <>
              <div>
                <div className="mb-1.5 font-semibold text-slate-200">Mức chất lượng đồ họa</div>
                <div className="grid grid-cols-3 gap-2">
                  {(['low', 'medium', 'high'] as QualityPreset[]).map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => applyQualityPreset(p)}
                      className={`cursor-pointer rounded-xl border py-2 font-semibold transition ${
                        settings.qualityPreset === p
                          ? 'border-amber-400 bg-amber-400/20 text-amber-200'
                          : 'border-white/15 bg-slate-900 text-slate-300'
                      }`}
                    >
                      {p === 'low' ? 'Thấp' : p === 'medium' ? 'Trung bình' : 'Cao'}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="mb-1 flex justify-between">
                  <span className="font-medium text-slate-200">Độ sắc nét (Scale)</span>
                  <span className="font-bold tabular-nums text-sky-300">
                    {Math.round(settings.resolutionScale * 100)}%
                  </span>
                </div>
                <input
                  type="range"
                  min={0.75}
                  max={1.5}
                  step={0.05}
                  value={settings.resolutionScale}
                  onChange={(e) => updateSettings({ resolutionScale: Number(e.target.value) })}
                  className="h-2 w-full cursor-pointer accent-amber-400"
                />
              </div>

              <div className="flex items-center justify-between rounded-xl bg-slate-900 px-3 py-2">
                <span className="font-medium text-slate-200">Hiển thị FPS</span>
                <input
                  type="checkbox"
                  checked={settings.showFps}
                  onChange={(e) => updateSettings({ showFps: e.target.checked })}
                  className="h-4 w-4 cursor-pointer accent-amber-400"
                />
              </div>
              <div className="flex items-center justify-between rounded-xl bg-slate-900 px-3 py-2">
                <span className="font-medium text-slate-200">Khử răng cưa (AA)</span>
                <input
                  type="checkbox"
                  checked={settings.antialiasing}
                  onChange={(e) => updateSettings({ antialiasing: e.target.checked })}
                  className="h-4 w-4 cursor-pointer accent-amber-400"
                />
              </div>
            </>
          )}

          {tab === 'audio' && (
            <>
              {(
                [
                  ['masterVolume', 'Âm lượng tổng'],
                  ['musicVolume', 'Nhạc nền'],
                  ['sfxVolume', 'Hiệu ứng âm thanh (SFX)'],
                  ['environmentVolume', 'Âm thanh môi trường / thời tiết'],
                ] as const
              ).map(([key, label]) => (
                <div key={key}>
                  <div className="mb-1 flex justify-between">
                    <span className="font-medium text-slate-200">{label}</span>
                    <span className="font-bold tabular-nums text-sky-300">
                      {Math.round(settings[key] * 100)}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.05}
                    value={settings[key]}
                    onChange={(e) => updateSettings({ [key]: Number(e.target.value) })}
                    className="h-2 w-full cursor-pointer accent-amber-400"
                  />
                </div>
              ))}
            </>
          )}

          {tab === 'controls' && (
            <>
              <div>
                <div className="mb-1 flex justify-between">
                  <span className="font-medium text-slate-200">Độ nhạy camera ngang</span>
                  <span className="font-bold tabular-nums text-sky-300">
                    {settings.horizontalSensitivity.toFixed(1)}x
                  </span>
                </div>
                <input
                  type="range"
                  min={0.3}
                  max={2.5}
                  step={0.1}
                  value={settings.horizontalSensitivity}
                  onChange={(e) => updateSettings({ horizontalSensitivity: Number(e.target.value) })}
                  className="h-2 w-full cursor-pointer accent-amber-400"
                />
              </div>
              <div>
                <div className="mb-1 flex justify-between">
                  <span className="font-medium text-slate-200">Độ nhạy camera dọc</span>
                  <span className="font-bold tabular-nums text-sky-300">
                    {settings.verticalSensitivity.toFixed(1)}x
                  </span>
                </div>
                <input
                  type="range"
                  min={0.3}
                  max={2.5}
                  step={0.1}
                  value={settings.verticalSensitivity}
                  onChange={(e) => updateSettings({ verticalSensitivity: Number(e.target.value) })}
                  className="h-2 w-full cursor-pointer accent-amber-400"
                />
              </div>
              <div className="flex items-center justify-between rounded-xl bg-slate-900 px-3 py-2">
                <span className="font-medium text-slate-200">Đảo ngược trục dọc (Invert Y)</span>
                <input
                  type="checkbox"
                  checked={settings.invertY}
                  onChange={(e) => updateSettings({ invertY: e.target.checked })}
                  className="h-4 w-4 cursor-pointer accent-amber-400"
                />
              </div>
              <div className="flex items-center justify-between rounded-xl bg-slate-900 px-3 py-2">
                <span className="font-medium text-slate-200">Hiển thị gợi ý phím</span>
                <input
                  type="checkbox"
                  checked={settings.showControlHints}
                  onChange={(e) => updateSettings({ showControlHints: e.target.checked })}
                  className="h-4 w-4 cursor-pointer accent-amber-400"
                />
              </div>
            </>
          )}

          {tab === 'gameplay' && (
            <>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => updateSettings({ cameraMode: 'third' })}
                  className={`cursor-pointer rounded-xl border py-2 font-semibold transition ${
                    settings.cameraMode === 'third'
                      ? 'border-amber-400 bg-amber-400/20 text-amber-200'
                      : 'border-white/15 bg-slate-900 text-slate-300'
                  }`}
                >
                  Góc nhìn thứ 3
                </button>
                <button
                  type="button"
                  onClick={() => updateSettings({ cameraMode: 'first' })}
                  className={`cursor-pointer rounded-xl border py-2 font-semibold transition ${
                    settings.cameraMode === 'first'
                      ? 'border-amber-400 bg-amber-400/20 text-amber-200'
                      : 'border-white/15 bg-slate-900 text-slate-300'
                  }`}
                >
                  Góc nhìn thứ 1
                </button>
              </div>
              <div>
                <div className="mb-1 flex justify-between">
                  <span className="font-medium text-slate-200">Khoảng cách camera mặc định</span>
                  <span className="font-bold tabular-nums text-sky-300">
                    {settings.cameraDistance.toFixed(1)}m
                  </span>
                </div>
                <input
                  type="range"
                  min={5}
                  max={16}
                  step={0.5}
                  value={settings.cameraDistance}
                  onChange={(e) => updateSettings({ cameraDistance: Number(e.target.value) })}
                  className="h-2 w-full cursor-pointer accent-amber-400"
                />
              </div>
              <div className="flex items-center justify-between rounded-xl bg-slate-900 px-3 py-2">
                <span className="font-medium text-slate-200">Hướng dẫn tân thủ</span>
                <input
                  type="checkbox"
                  checked={settings.tutorialsEnabled}
                  onChange={(e) => updateSettings({ tutorialsEnabled: e.target.checked })}
                  className="h-4 w-4 cursor-pointer accent-amber-400"
                />
              </div>
              <div className="flex items-center justify-between rounded-xl bg-slate-900 px-3 py-2">
                <span className="font-medium text-slate-200">Hiển thị giao diện HUD</span>
                <input
                  type="checkbox"
                  checked={settings.hudVisible}
                  onChange={(e) => updateSettings({ hudVisible: e.target.checked })}
                  className="h-4 w-4 cursor-pointer accent-amber-400"
                />
              </div>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={closeSettings}
          className="mt-5 w-full cursor-pointer rounded-xl bg-sky-500 py-2.5 text-sm font-bold text-slate-950 transition hover:bg-sky-400"
        >
          Áp dụng &amp; Đóng
        </button>
      </div>
    </div>
  );
}
