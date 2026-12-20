import type { DistrictId } from '../types/city';

export interface NPCDefinition {
  id: string;
  name: string;
  role: string;
  districtId: DistrictId;
  shirtColor: string;
  pantsColor: string;
  hairColor: string;
  skinColor: string;
  isQuestGiver?: boolean;
  waypoints: Array<[number, number]>;
  speed: number;
  waitSeconds: number;
  greetings: string[];
}

export const NPCS: NPCDefinition[] = [
  {
    id: 'npc-receptionist',
    name: 'Lễ tân Mai Anh',
    role: 'Nhân viên lễ tân HQ',
    districtId: 'business',
    shirtColor: '#2563eb',
    pantsColor: '#1e293b',
    hairColor: '#231f20',
    skinColor: '#f2c9ac',
    isQuestGiver: true,
    waypoints: [[7.2, -24.5]],
    speed: 0,
    waitSeconds: 99,
    greetings: [
      'Chào mừng bạn đến với Trụ Sở Chính Tập Đoàn Skyline! Tôi là Mai Anh, phụ trách lễ tân khu doanh nghiệp.',
      'Chúc bạn một ngày làm việc đầy năng lượng tại thành phố mới!',
    ],
  },
  {
    id: 'npc-security',
    name: 'Bảo vệ Hùng',
    role: 'An ninh tòa nhà',
    districtId: 'business',
    shirtColor: '#334155',
    pantsColor: '#0f172a',
    hairColor: '#1e1e1e',
    skinColor: '#e5b899',
    waypoints: [
      [-6.5, -23.5],
      [2.5, -23.5],
    ],
    speed: 1.8,
    waitSeconds: 3.5,
    greetings: [
      'Khu doanh nghiệp luôn mở cửa cho cư dân mới. Bạn có thể đến Nhà Tiếp Đón bên phải để gặp lễ tân.',
    ],
  },
  {
    id: 'npc-exec',
    name: 'Anh Đức',
    role: 'Chuyên viên tài chính',
    districtId: 'business',
    shirtColor: '#1d4ed8',
    pantsColor: '#334155',
    hairColor: '#2c221b',
    skinColor: '#ecc0a0',
    waypoints: [
      [-34, -23.5],
      [-23, -23.5],
      [-23, -32],
    ],
    speed: 2.3,
    waitSeconds: 2.5,
    greetings: [
      'Buổi sáng ở Khu Doanh Nghiệp rất nhộn nhịp. Nếu muốn bắt đầu sự nghiệp, hãy tìm lễ tân ở trụ sở chính nhé.',
    ],
  },
  {
    id: 'npc-ai-researcher',
    name: 'Tiến sĩ Linh',
    role: 'Nhà nghiên cứu AI',
    districtId: 'technology',
    shirtColor: '#0891b2',
    pantsColor: '#1f2937',
    hairColor: '#1f1a17',
    skinColor: '#f3cfb4',
    waypoints: [
      [28, -23.5],
      [42, -23.5],
    ],
    speed: 2.1,
    waitSeconds: 4.0,
    greetings: [
      'Chào bạn! Viện Nghiên Cứu AI Nova đang thử nghiệm hệ thống mô phỏng đô thị thông minh mới.',
    ],
  },
  {
    id: 'npc-engineer',
    name: 'Kỹ sư Minh',
    role: 'Kỹ sư phần mềm',
    districtId: 'technology',
    shirtColor: '#0f766e',
    pantsColor: '#334155',
    hairColor: '#29211d',
    skinColor: '#e8bc9c',
    waypoints: [
      [23.5, -10],
      [23.5, 10],
    ],
    speed: 2.5,
    waitSeconds: 2.0,
    greetings: [
      'Trung tâm dữ liệu CloudCore nằm ngay phía sau tòa Quantum. Cả khu công nghệ hoạt động liên tục suốt ngày đêm.',
    ],
  },
  {
    id: 'npc-barista',
    name: 'Pha chế Nam',
    role: 'Nhân viên quán cà phê',
    districtId: 'commercial',
    shirtColor: '#b45309',
    pantsColor: '#292524',
    hairColor: '#231c18',
    skinColor: '#e6b896',
    waypoints: [
      [-29.5, 29.5],
      [-34.5, 29.5],
    ],
    speed: 1.6,
    waitSeconds: 4.5,
    greetings: [
      'Quán Cà Phê Vườn Nắng luôn sẵn sàng phục vụ ly cà phê đậm đà cho buổi sáng khám phá của bạn.',
    ],
  },
  {
    id: 'npc-shopper',
    name: 'Chị Lan',
    role: 'Quản lý bán lẻ',
    districtId: 'commercial',
    shirtColor: '#d97706',
    pantsColor: '#374151',
    hairColor: '#2c1f18',
    skinColor: '#f1c7aa',
    waypoints: [
      [-43, 12.2],
      [-28, 12.2],
    ],
    speed: 2.2,
    waitSeconds: 3.0,
    greetings: [
      'Trung Tâm Thương Mại Grand Plaza là nơi mua sắm lớn nhất thành phố. Dạo một vòng quanh đây rất thú vị!',
    ],
  },
  {
    id: 'npc-showroom-sales',
    name: 'Nhân viên showroom',
    role: 'Tư vấn bán hàng ô tô',
    districtId: 'commercial',
    shirtColor: '#0284c7',
    pantsColor: '#0f172a',
    hairColor: '#1f1a17',
    skinColor: '#f1c7aa',
    waypoints: [[-38.5, 21.8]],
    speed: 0,
    waitSeconds: 99,
    greetings: [
      'Chào mừng bạn đến với Auto Showroom! Bạn đang tìm kiếm mẫu xe nào?',
    ],
  },
  {
    id: 'npc-resident',
    name: 'Bạn Trang',
    role: 'Cư dân công viên',
    districtId: 'residential',
    shirtColor: '#059669',
    pantsColor: '#334155',
    hairColor: '#1f1916',
    skinColor: '#f4d0b6',
    waypoints: [
      [-10.5, 23.5],
      [10.5, 23.5],
    ],
    speed: 2.2,
    waitSeconds: 2.5,
    greetings: [
      'Khu dân cư ở đây rất yên tĩnh và ngay sát công viên trung tâm, đi bộ mỗi sáng thật dễ chịu.',
    ],
  },
  {
    id: 'npc-coach',
    name: 'Huấn luyện viên Quân',
    role: 'Điều phối thể thao',
    districtId: 'recreation',
    shirtColor: '#15803d',
    pantsColor: '#1e293b',
    hairColor: '#1c1917',
    skinColor: '#e2b28f',
    waypoints: [
      [-1.5, 11.2],
      [8.5, 12.2],
    ],
    speed: 2.6,
    waitSeconds: 2.0,
    greetings: [
      'Chào bạn! Nhớ dành thời gian tập thể thao ở công viên để giữ năng lượng và sức khỏe thật tốt nhé.',
    ],
  },
  {
    id: 'npc-walker',
    name: 'Chú Khoa',
    role: 'Cư dân dạo công viên',
    districtId: 'recreation',
    shirtColor: '#475569',
    pantsColor: '#1e293b',
    hairColor: '#6b7280',
    skinColor: '#e8bea0',
    waypoints: [
      [11.2, -10.2],
      [11.2, 2.2],
      [1.8, -10.2],
    ],
    speed: 1.5,
    waitSeconds: 4.0,
    greetings: [
      'Hồ nước và Đình Hồ Trung Tâm là góc thư giãn tuyệt nhất của toàn thành phố này.',
    ],
  },
];
