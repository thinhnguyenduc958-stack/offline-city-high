import type { DistrictData, DistrictId } from '../types/city';

export const DISTRICTS: DistrictData[] = [
  {
    id: 'business',
    name: 'Khu Doanh Nghiệp',
    shortName: 'Doanh nghiệp',
    description: 'Trung tâm tài chính, trụ sở tập đoàn và các tòa nhà văn phòng điều hành cao cấp.',
    color: '#2563eb',
    groundTint: '#dce3ec',
    center: [-16, 0, -36],
    cameraPosition: [-16, 46, 16],
  },
  {
    id: 'technology',
    name: 'Khu Công Nghệ',
    shortName: 'Công nghệ',
    description: 'Tổ hợp nghiên cứu AI, văn phòng kỹ thuật phần mềm và trung tâm dữ liệu đám mây.',
    color: '#0891b2',
    groundTint: '#d8e7eb',
    center: [36, 0, -18],
    cameraPosition: [74, 42, 24],
  },
  {
    id: 'commercial',
    name: 'Khu Thương Mại',
    shortName: 'Thương mại',
    description: 'Trung tâm mua sắm sôi động, phố ẩm thực nhà hàng và các quán cà phê sân vườn.',
    color: '#d97706',
    groundTint: '#ebe4d8',
    center: [-36, 0, 18],
    cameraPosition: [-76, 40, 56],
  },
  {
    id: 'residential',
    name: 'Khu Dân Cư',
    shortName: 'Dân cư',
    description: 'Các cụm chung cư hiện đại với ban công xanh, không gian sống yên tĩnh và tiện ích cộng đồng.',
    color: '#059669',
    groundTint: '#dde8dc',
    center: [16, 0, 36],
    cameraPosition: [44, 42, 82],
  },
  {
    id: 'recreation',
    name: 'Khu Giải Trí',
    shortName: 'Giải trí',
    description: 'Công viên trung tâm rộng lớn với hồ nước, lối dạo bộ rợp bóng cây và sân thể thao.',
    color: '#16a34a',
    groundTint: '#9ac48b',
    center: [0, 0, 0],
    cameraPosition: [32, 30, 36],
  },
];

export const DISTRICT_MAP: Record<DistrictId, DistrictData> = DISTRICTS.reduce(
  (acc, district) => {
    acc[district.id] = district;
    return acc;
  },
  {} as Record<DistrictId, DistrictData>,
);
