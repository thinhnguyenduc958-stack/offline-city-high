import type { GameSettings } from '../types/gameTypes';

export const DEFAULT_SETTINGS: GameSettings = {
  qualityPreset: 'medium',
  shadowQuality: 'medium',
  resolutionScale: 1,
  antialiasing: true,
  showFps: false,

  masterVolume: 0.7,
  musicVolume: 0.35,
  sfxVolume: 0.65,
  environmentVolume: 0.45,

  horizontalSensitivity: 1.0,
  verticalSensitivity: 1.0,
  invertY: false,
  showControlHints: true,

  cameraMode: 'third',
  cameraDistance: 8.2,
  subtitlesEnabled: true,
  tutorialsEnabled: true,
  hudVisible: true,
};

export const TUTORIAL_TIPS = [
  { id: 'tut-move', text: 'Dùng WASD để di chuyển, Shift chạy nhanh, Space nhảy.' },
  { id: 'tut-phone', text: 'Nhấn TAB để mở Điện thoại thông minh (Bản đồ, Ngân hàng, Sự nghiệp).' },
  { id: 'tut-menus', text: 'Phím I: Túi đồ · J: Nhật ký nhiệm vụ · K: Kỹ năng · M: Bản đồ thế giới.' },
  { id: 'tut-vehicle', text: 'Mua xe tại Showroom rồi nhấn F để lên/xuống xe lái quanh thành phố!' },
];
