export type QuestObjectiveId =
  | 'explore_city'
  | 'find_hq'
  | 'approach_reception'
  | 'talk_receptionist'
  | 'claim_reward';

export interface QuestObjective {
  id: QuestObjectiveId;
  label: string;
  completed: boolean;
}

export interface QuestData {
  id: string;
  title: string;
  description: string;
  rewardMoney: number;
  rewardXp: number;
  objectives: QuestObjective[];
  completed: boolean;
  rewardClaimed: boolean;
}

export function createInitialQuest(): QuestData {
  return {
    id: 'quest-welcome',
    title: 'Chào mừng đến thành phố mới',
    description:
      'Làm quen với thành phố Skyline và đến trình diện tại quầy lễ tân Trụ Sở Chính Tập Đoàn.',
    rewardMoney: 500,
    rewardXp: 100,
    completed: false,
    rewardClaimed: false,
    objectives: [
      { id: 'explore_city', label: 'Khám phá thành phố', completed: false },
      { id: 'find_hq', label: 'Tìm trụ sở chính tập đoàn', completed: false },
      { id: 'approach_reception', label: 'Đến gần quầy lễ tân', completed: false },
      { id: 'talk_receptionist', label: 'Trò chuyện với nhân viên lễ tân', completed: false },
      { id: 'claim_reward', label: 'Nhận phần thưởng nhiệm vụ đầu tiên', completed: false },
    ],
  };
}

export const QUEST_LOCATIONS = {
  hqPlaza: [-2, 0, -31] as [number, number, number],
  hqPlazaRadius: 8.8,
  receptionDesk: [7.2, 0, -24.5] as [number, number, number],
  receptionRadius: 5.4,
  exploreDistanceMeters: 8,
} as const;
