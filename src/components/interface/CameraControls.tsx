import { Eye, RotateCcw, ZoomIn, ZoomOut } from 'lucide-react';
import { useCityStore } from '../../store/cityStore';

export function CameraControls() {
  const isOverviewMode = useCityStore((s) => s.isOverviewMode);
  const toggleOverviewMode = useCityStore((s) => s.toggleOverviewMode);
  const resetCamera = useCityStore((s) => s.resetCamera);
  const requestZoom = useCityStore((s) => s.requestZoom);

  return (
    <div
      className="pointer-events-auto absolute bottom-3 left-1/2 z-20 flex max-w-[calc(100vw-24px)] -translate-x-1/2 items-center gap-1 rounded-xl border border-slate-900/10 bg-white/95 p-1.5 shadow-md sm:bottom-4"
      role="toolbar"
      aria-label="Điều khiển góc nhìn"
    >
      <button
        type="button"
        onClick={() => requestZoom('in')}
        className="flex items-center gap-1.5 whitespace-nowrap rounded-lg px-2.5 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 hover:text-slate-950 focus-visible:outline-2 focus-visible:outline-blue-600"
        aria-label="Phóng to góc nhìn"
        title="Phóng to"
      >
        <ZoomIn className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span className="hidden sm:inline">Phóng to</span>
      </button>

      <button
        type="button"
        onClick={() => requestZoom('out')}
        className="flex items-center gap-1.5 whitespace-nowrap rounded-lg px-2.5 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 hover:text-slate-950 focus-visible:outline-2 focus-visible:outline-blue-600"
        aria-label="Thu nhỏ góc nhìn"
        title="Thu nhỏ"
      >
        <ZoomOut className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span className="hidden sm:inline">Thu nhỏ</span>
      </button>

      <span className="mx-0.5 h-5 w-px bg-slate-200" aria-hidden="true" />

      <button
        type="button"
        onClick={resetCamera}
        className="flex items-center gap-1.5 whitespace-nowrap rounded-lg px-2.5 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 hover:text-slate-950 focus-visible:outline-2 focus-visible:outline-blue-600"
        aria-label="Đặt lại góc nhìn ban đầu"
        title="Đặt lại góc nhìn"
      >
        <RotateCcw className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span className="hidden sm:inline">Đặt lại</span>
      </button>

      <button
        type="button"
        onClick={toggleOverviewMode}
        aria-pressed={isOverviewMode}
        className={`flex items-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-2 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-blue-600 ${
          isOverviewMode
            ? 'bg-slate-900 text-white hover:bg-slate-800'
            : 'text-slate-800 hover:bg-slate-100'
        }`}
        aria-label="Chuyển đổi góc nhìn tổng quan thành phố"
      >
        <Eye className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span>Tổng quan</span>
      </button>
    </div>
  );
}
