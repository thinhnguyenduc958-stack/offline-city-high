import { ArrowLeft, Check, Sparkles } from 'lucide-react';
import {
  ACCESSORY_OPTIONS,
  FACE_PRESET_OPTIONS,
  GENDER_OPTIONS,
  HAIR_COLORS,
  HAIRSTYLE_OPTIONS,
  OUTFIT_VISUALS,
  SKIN_TONES,
} from '../data/appearanceData';
import type { OutfitId } from '../types/gameTypes';
import { useGameStore } from '../../store/gameStore';

const OUTFIT_KEYS = Object.keys(OUTFIT_VISUALS) as OutfitId[];

export function CharacterCreatorModal() {
  const appearance = useGameStore((s) => s.appearance);
  const setAppearance = useGameStore((s) => s.setAppearance);
  const startNewGame = useGameStore((s) => s.startNewGame);
  const returnToMainMenu = useGameStore((s) => s.returnToMainMenu);

  return (
    <div
      data-testid="character-creator"
      className="pointer-events-none absolute inset-0 z-20 flex items-center justify-end p-4 md:p-8"
    >
      {/* Left badge showing live 3D preview instruction */}
      <div className="pointer-events-none absolute left-6 top-6 rounded-xl border border-white/15 bg-slate-950/85 px-4 py-2.5 shadow-xl">
        <div className="flex items-center gap-2 text-xs font-bold text-amber-300">
          <Sparkles className="h-3.5 w-3.5" />
          Tạo nhân vật 3D trực tiếp
        </div>
        <div className="mt-0.5 text-[11px] text-slate-300">
          Mọi thay đổi hiển thị ngay trên nhân vật của bạn
        </div>
      </div>

      {/* Right customization drawer */}
      <div className="pointer-events-auto flex max-h-[92vh] w-full max-w-[400px] flex-col overflow-hidden rounded-2xl border border-white/15 bg-slate-950/94 shadow-2xl">
        <div className="flex items-center justify-between border-b border-white/10 px-4 py-2.5">
          <h2 className="text-base font-extrabold text-white">Tùy chỉnh nhân vật</h2>
          <button
            type="button"
            onClick={returnToMainMenu}
            className="flex cursor-pointer items-center gap-1 rounded-lg bg-slate-900 px-2.5 py-1 text-xs font-medium text-slate-300 hover:bg-slate-800 hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Quay lại
          </button>
        </div>

        <div className="flex-1 space-y-2.5 overflow-y-auto px-4 py-2.5 text-xs">
          {/* Name */}
          <div>
            <label className="mb-1 block font-semibold text-slate-200">Tên nhân vật</label>
            <input
              type="text"
              maxLength={24}
              value={appearance.name}
              onChange={(e) => setAppearance({ name: e.target.value })}
              placeholder="Nhập tên..."
              className="w-full rounded-xl border border-white/15 bg-slate-900 px-3 py-1.5 text-sm text-white outline-none focus:border-amber-400"
            />
          </div>

          {/* Gender */}
          <div>
            <div className="mb-1.5 font-semibold text-slate-200">Phong cách thể hiện</div>
            <div className="grid grid-cols-3 gap-1.5">
              {GENDER_OPTIONS.map((g) => (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => setAppearance({ gender: g.id })}
                  className={`cursor-pointer rounded-lg border py-1.5 font-semibold transition ${
                    appearance.gender === g.id
                      ? 'border-amber-400 bg-amber-400/20 text-amber-200'
                      : 'border-white/10 bg-slate-900 text-slate-300 hover:border-white/30'
                  }`}
                >
                  {g.label}
                </button>
              ))}
            </div>
          </div>

          {/* Hairstyle */}
          <div>
            <div className="mb-1.5 font-semibold text-slate-200">Kiểu tóc</div>
            <div className="grid grid-cols-2 gap-1.5">
              {HAIRSTYLE_OPTIONS.map((h) => (
                <button
                  key={h.id}
                  type="button"
                  onClick={() => setAppearance({ hairstyle: h.id })}
                  className={`cursor-pointer rounded-lg border py-1.5 font-semibold transition ${
                    appearance.hairstyle === h.id
                      ? 'border-sky-400 bg-sky-400/20 text-sky-200'
                      : 'border-white/10 bg-slate-900 text-slate-300 hover:border-white/30'
                  }`}
                >
                  {h.label}
                </button>
              ))}
            </div>
          </div>

          {/* Hair Color */}
          <div>
            <div className="mb-1.5 font-semibold text-slate-200">Màu tóc</div>
            <div className="flex flex-wrap gap-2">
              {HAIR_COLORS.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  title={c.label}
                  onClick={() => setAppearance({ hairColor: c.hex })}
                  className={`h-7 w-7 cursor-pointer rounded-full border-2 transition ${
                    appearance.hairColor === c.hex ? 'scale-110 border-amber-400' : 'border-white/25'
                  }`}
                  style={{ backgroundColor: c.hex }}
                />
              ))}
            </div>
          </div>

          {/* Skin Tone */}
          <div>
            <div className="mb-1.5 font-semibold text-slate-200">Tông da</div>
            <div className="flex flex-wrap gap-2">
              {SKIN_TONES.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  title={s.label}
                  onClick={() => setAppearance({ skinTone: s.hex })}
                  className={`h-7 w-7 cursor-pointer rounded-full border-2 transition ${
                    appearance.skinTone === s.hex ? 'scale-110 border-amber-400' : 'border-white/25'
                  }`}
                  style={{ backgroundColor: s.hex }}
                />
              ))}
            </div>
          </div>

          {/* Face Preset */}
          <div>
            <div className="mb-1.5 font-semibold text-slate-200">Nét mặt</div>
            <div className="grid grid-cols-3 gap-1.5">
              {FACE_PRESET_OPTIONS.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setAppearance({ facePreset: f.id })}
                  className={`cursor-pointer rounded-lg border py-1.5 font-semibold transition ${
                    appearance.facePreset === f.id
                      ? 'border-sky-400 bg-sky-400/20 text-sky-200'
                      : 'border-white/10 bg-slate-900 text-slate-300 hover:border-white/30'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          {/* Outfits */}
          <div>
            <div className="mb-1.5 font-semibold text-slate-200">Trang phục khởi đầu</div>
            <div className="grid grid-cols-2 gap-1.5">
              {OUTFIT_KEYS.map((id) => {
                const o = OUTFIT_VISUALS[id];
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setAppearance({ outfitId: id })}
                    className={`flex cursor-pointer items-center gap-2 rounded-lg border px-2.5 py-1.5 text-left transition ${
                      appearance.outfitId === id
                        ? 'border-amber-400 bg-amber-400/15 text-white'
                        : 'border-white/10 bg-slate-900 text-slate-300 hover:border-white/30'
                    }`}
                  >
                    <span
                      className="h-3.5 w-3.5 shrink-0 rounded-full border border-white/30"
                      style={{ backgroundColor: o.jacket }}
                    />
                    <span className="truncate text-[11px] font-medium">{o.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Accessory */}
          <div>
            <div className="mb-1.5 font-semibold text-slate-200">Phụ kiện</div>
            <div className="grid grid-cols-2 gap-1.5">
              {ACCESSORY_OPTIONS.map((a) => (
                <button
                  key={a.id}
                  type="button"
                  onClick={() => setAppearance({ accessory: a.id })}
                  className={`cursor-pointer rounded-lg border px-2 py-1.5 font-medium transition ${
                    appearance.accessory === a.id
                      ? 'border-emerald-400 bg-emerald-400/20 text-emerald-200'
                      : 'border-white/10 bg-slate-900 text-slate-300 hover:border-white/30'
                  }`}
                >
                  {a.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="border-t border-white/10 p-4">
          <button
            type="button"
            data-testid="confirm-character-button"
            onClick={() => startNewGame(appearance)}
            className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-amber-400 py-2.5 text-sm font-bold text-slate-950 shadow-lg transition hover:bg-amber-300"
          >
            <Check className="h-4 w-4" />
            Vào thành phố Skyline
          </button>
        </div>
      </div>
    </div>
  );
}
