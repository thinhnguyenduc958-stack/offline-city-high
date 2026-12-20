import type {
  AccessoryId,
  CharacterAppearance,
  FacePresetId,
  GenderPresentation,
  HairstyleId,
  OutfitId,
} from '../types/gameTypes';

export interface OutfitVisual {
  id: OutfitId;
  name: string;
  jacket: string;
  shirt: string;
  pants: string;
  shoes: string;
  backpack?: string;
}

export const OUTFIT_VISUALS: Record<OutfitId, OutfitVisual> = {
  casual_navy: {
    id: 'casual_navy',
    name: 'Thường ngày xanh hải quân',
    jacket: '#1e3a5f',
    shirt: '#f1f5f9',
    pants: '#283548',
    shoes: '#1e293b',
    backpack: '#334155',
  },
  exec_charcoal: {
    id: 'exec_charcoal',
    name: 'Vest doanh nhân xám than',
    jacket: '#1f2937',
    shirt: '#ffffff',
    pants: '#111827',
    shoes: '#1c1917',
    backpack: '#27272a',
  },
  tech_teal: {
    id: 'tech_teal',
    name: 'Công nghệ xanh ngọc',
    jacket: '#0f766e',
    shirt: '#ecfeff',
    pants: '#334155',
    shoes: '#0f172a',
    backpack: '#1e293b',
  },
  creative_amber: {
    id: 'creative_amber',
    name: 'Sáng tạo vàng hổ phách',
    jacket: '#b45309',
    shirt: '#fffbeb',
    pants: '#292524',
    shoes: '#451a03',
    backpack: '#44403c',
  },
  sport_emerald: {
    id: 'sport_emerald',
    name: 'Thể thao xanh lục bảo',
    jacket: '#047857',
    shirt: '#f0fdf4',
    pants: '#1e293b',
    shoes: '#064e3b',
    backpack: '#0f172a',
  },
  street_burgundy: {
    id: 'street_burgundy',
    name: 'Dạo phố đỏ rượu vang',
    jacket: '#881337',
    shirt: '#f8fafc',
    pants: '#1f2937',
    shoes: '#18181b',
    backpack: '#3f3f46',
  },
};

export const DEFAULT_APPEARANCE: CharacterAppearance = {
  name: 'Người chơi',
  gender: 'male',
  hairstyle: 'short',
  hairColor: '#1f1b18',
  skinTone: '#f0c4a4',
  facePreset: 'classic',
  outfitId: 'casual_navy',
  accessory: 'backpack',
};

export const GENDER_OPTIONS: Array<{ id: GenderPresentation; label: string }> = [
  { id: 'male', label: 'Nam' },
  { id: 'female', label: 'Nữ' },
  { id: 'neutral', label: 'Trung tính' },
];

export const HAIRSTYLE_OPTIONS: Array<{ id: HairstyleId; label: string }> = [
  { id: 'short', label: 'Ngắn gọn' },
  { id: 'quiff', label: 'Vuốt dựng' },
  { id: 'bob', label: 'Tóc ngắn ngang' },
  { id: 'ponytail', label: 'Đuôi ngựa' },
];

export const FACE_PRESET_OPTIONS: Array<{ id: FacePresetId; label: string }> = [
  { id: 'classic', label: 'Cổ điển' },
  { id: 'friendly', label: 'Thân thiện' },
  { id: 'sharp', label: 'Sắc sảo' },
];

export const HAIR_COLORS = [
  { id: 'black', hex: '#1f1b18', label: 'Đen' },
  { id: 'espresso', hex: '#3d281c', label: 'Nâu đậm' },
  { id: 'chestnut', hex: '#6c4128', label: 'Nâu hạt dẻ' },
  { id: 'blonde', hex: '#c89e5c', label: 'Vàng nâu' },
  { id: 'silver', hex: '#94a3b8', label: 'Xám bạc' },
  { id: 'burgundy', hex: '#6d2538', label: 'Đỏ trầm' },
];

export const SKIN_TONES = [
  { id: 'fair', hex: '#f7d8c2', label: 'Sáng' },
  { id: 'warm', hex: '#f0c4a4', label: 'Ấm' },
  { id: 'tan', hex: '#d9a47f', label: 'Rám nắng' },
  { id: 'bronze', hex: '#b87f57', label: 'Đồng' },
  { id: 'deep', hex: '#8b593c', label: 'Nâu trầm' },
];

export const ACCESSORY_OPTIONS: Array<{ id: AccessoryId; label: string }> = [
  { id: 'none', label: 'Không có' },
  { id: 'backpack', label: 'Balo công sở' },
  { id: 'glasses', label: 'Kính thời trang' },
  { id: 'cap', label: 'Mũ lưỡi trai' },
  { id: 'headphones', label: 'Tai nghe' },
  { id: 'watch', label: 'Đồng hồ cao cấp' },
];
