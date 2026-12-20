import type { DialogueNode, QuestDefinitionV2, WorldEvent } from '../types/gameTypes';

export function createInitialQuestsV2(): QuestDefinitionV2[] {
  return [
    {
      id: 'quest-welcome',
      title: 'Chào mừng đến thành phố mới',
      description:
        'Làm quen với thành phố Skyline và đến trình diện tại quầy lễ tân Trụ Sở Chính Tập Đoàn.',
      category: 'main',
      status: 'active',
      prerequisites: [],
      rewardMoney: 500,
      rewardXp: 100,
      rewardItemId: 'quest-access-card',
      rewardReputation: 15,
      rewardClaimed: false,
      objectives: [
        { id: 'explore_city', label: 'Khám phá thành phố', completed: false },
        { id: 'find_hq', label: 'Tìm trụ sở chính tập đoàn', completed: false },
        { id: 'approach_reception', label: 'Đến gần quầy lễ tân', completed: false },
        { id: 'talk_receptionist', label: 'Trò chuyện với nhân viên lễ tân', completed: false },
        { id: 'claim_reward', label: 'Nhận phần thưởng nhiệm vụ đầu tiên', completed: false },
      ],
    },
    {
      id: 'quest-career-start',
      title: 'Khởi đầu sự nghiệp Skyline',
      description:
        'Mở điện thoại (TAB) → Sự nghiệp để ứng tuyển công việc đầu tiên và hoàn thành 1 ca làm việc.',
      category: 'main',
      status: 'locked',
      prerequisites: ['quest-welcome'],
      rewardMoney: 650,
      rewardXp: 140,
      rewardReputation: 20,
      rewardClaimed: false,
      objectives: [
        { id: 'get_job', label: 'Ứng tuyển và trúng tuyển 1 công việc', completed: false },
        { id: 'complete_shift', label: 'Hoàn thành ca làm việc đầu tiên', completed: false },
        { id: 'deposit_bank', label: 'Gửi tiền vào ngân hàng qua điện thoại', completed: false, optional: true },
      ],
    },
    {
      id: 'quest-ai-visit',
      title: 'Tham quan Viện Nghiên Cứu AI',
      description: 'Di chuyển sang Khu Công Nghệ và trò chuyện với Tiến sĩ Linh.',
      category: 'side',
      status: 'active',
      prerequisites: [],
      rewardMoney: 380,
      rewardXp: 90,
      rewardReputation: 10,
      rewardClaimed: false,
      objectives: [
        { id: 'talk_linh', label: 'Trò chuyện với Tiến sĩ Linh', completed: false },
      ],
    },
    {
      id: 'quest-coffee-break',
      title: 'Giờ nghỉ cà phê Grand Plaza',
      description: 'Ghé Khu Thương Mại trò chuyện với Pha chế Nam để làm quen cư dân.',
      category: 'side',
      status: 'active',
      prerequisites: [],
      rewardMoney: 260,
      rewardXp: 65,
      rewardItemId: 'food-espresso',
      rewardReputation: 8,
      rewardClaimed: false,
      objectives: [
        { id: 'talk_nam', label: 'Trò chuyện với Pha chế Nam', completed: false },
      ],
    },
    {
      id: 'quest-daily-explore',
      title: 'Hoạt động ngày: Dạo bước thành phố',
      description: 'Di chuyển khám phá ít nhất 3 phân khu và dùng 1 vật phẩm hồi năng lượng.',
      category: 'daily',
      status: 'active',
      prerequisites: [],
      rewardMoney: 220,
      rewardXp: 55,
      canRetry: true,
      rewardClaimed: false,
      objectives: [
        { id: 'visit_3_districts', label: 'Tham quan 3 phân khu (xem bản đồ M)', completed: false },
        { id: 'use_consumable', label: 'Sử dụng 1 vật phẩm tiêu hao trong Túi đồ (I)', completed: false },
      ],
    },
  ];
}

export function createInitialWorldEvents(): WorldEvent[] {
  return [
    {
      id: 'evt-tech-expo',
      title: 'Triển lãm AI Nova',
      description: 'Khu Công Nghệ đang mở cửa trình diễn công nghệ đô thị thông minh. Ghé thăm để nhận thưởng!',
      districtId: 'technology',
      rewardMoney: 300,
      rewardXp: 70,
      expiresAtMinute: 22 * 60,
      completed: false,
    },
    {
      id: 'evt-park-run',
      title: 'Ngày hội thể thao Công Viên',
      description: 'Chạy bộ hoặc dạo chơi quanh Công Viên Trung Tâm để nhận tiền thưởng cộng đồng.',
      districtId: 'recreation',
      rewardMoney: 240,
      rewardXp: 60,
      expiresAtMinute: 20 * 60,
      completed: false,
    },
  ];
}

/**
 * Rich branching dialogue trees for key NPCs.
 */
export function buildDialogueTree(
  npcId: string,
  npcName: string,
  greeting: string,
  options: { canClaimWelcome: boolean; welcomeClaimed: boolean },
): Record<string, DialogueNode> {
  if (npcId === 'npc-receptionist') {
    return {
      root: {
        id: 'root',
        speaker: npcName,
        text: options.canClaimWelcome
          ? 'Chào mừng bạn đến với Trụ Sở Chính Tập Đoàn Skyline! Tôi là Mai Anh. Bạn đã tìm đến đúng nơi để bắt đầu hành trình mới tại thành phố.'
          : options.welcomeClaimed
            ? 'Rất vui được gặp lại bạn! Sự nghiệp tại Skyline đang tiến triển thế nào rồi?'
            : greeting,
        choices: options.canClaimWelcome
          ? [
              {
                id: 'claim',
                label: 'Nhận thẻ ra vào & phần thưởng (+500 · +100 XP)',
                nextNodeId: 'rewarded',
                friendshipDelta: 12,
                professionalDelta: 18,
                reputationDelta: 10,
                completeQuestObjective: { questId: 'quest-welcome', objectiveId: 'talk_receptionist' },
                claimQuestReward: 'quest-welcome',
              },
              {
                id: 'ask-city',
                label: 'Hỏi thêm về các cơ hội nghề nghiệp trong thành phố',
                nextNodeId: 'career-info',
                friendshipDelta: 6,
                professionalDelta: 8,
              },
            ]
          : [
              {
                id: 'ask-career',
                label: 'Cho tôi xin lời khuyên thăng tiến sự nghiệp',
                nextNodeId: 'career-info',
                friendshipDelta: 5,
                professionalDelta: 6,
              },
              {
                id: 'friendly-chat',
                label: 'Chúc chị một ngày làm việc vui vẻ!',
                nextNodeId: null,
                friendshipDelta: 8,
                toast: 'Mai Anh rất vui vẻ! (+8 Thân thiện)',
              },
            ],
      },
      'career-info': {
        id: 'career-info',
        speaker: npcName,
        text: 'Bạn có thể mở điện thoại bằng phím TAB → chọn Sự nghiệp để ứng tuyển, làm ca và gửi lương vào Ngân hàng. Khi có vốn, hãy mua xe hoặc thuê căn hộ gần Công Viên!',
        choices: options.canClaimWelcome
          ? [
              {
                id: 'claim-after-info',
                label: 'Cảm ơn chị! Nhận phần thưởng đầu tiên (+500 · +100 XP)',
                nextNodeId: 'rewarded',
                friendshipDelta: 10,
                professionalDelta: 15,
                claimQuestReward: 'quest-welcome',
              },
            ]
          : [
              {
                id: 'bye',
                label: 'Cảm ơn chị rất nhiều!',
                nextNodeId: null,
              },
            ],
      },
      rewarded: {
        id: 'rewarded',
        speaker: npcName,
        text: 'Tuyệt vời! Tôi đã cấp Thẻ Ra Vào Tập Đoàn và chuyển phần thưởng khởi nghiệp cho bạn. Hãy mở Điện thoại (TAB) để theo dõi nhiệm vụ tiếp theo!',
        choices: [{ id: 'done', label: 'Bắt đầu hành trình mới!', nextNodeId: null }],
      },
    };
  }

  if (npcId === 'npc-ai-researcher') {
    return {
      root: {
        id: 'root',
        speaker: npcName,
        text: 'Chào bạn! Viện Nghiên Cứu AI Nova luôn tìm kiếm nhân tài mới cho hệ thống đô thị thông minh Skyline.',
        choices: [
          {
            id: 'ai-quest',
            label: 'Tìm hiểu về dự án AI đô thị thông minh',
            nextNodeId: 'ai-detail',
            friendshipDelta: 10,
            professionalDelta: 14,
            completeQuestObjective: { questId: 'quest-ai-visit', objectiveId: 'talk_linh' },
            claimQuestReward: 'quest-ai-visit',
          },
          {
            id: 'ai-casual',
            label: 'Hôm nay phòng lab có gì mới không?',
            nextNodeId: null,
            friendshipDelta: 6,
            toast: 'Tiến sĩ Linh chia sẻ nhiều mẹo công nghệ (+6 Thân thiện)',
          },
        ],
      },
      'ai-detail': {
        id: 'ai-detail',
        speaker: npcName,
        text: 'Chúng tôi đang tối ưu hệ thống giao thông và thời tiết tự động. Cảm ơn bạn đã ghé thăm, đây là khoản hỗ trợ trải nghiệm từ Viện AI!',
        choices: [{ id: 'close', label: 'Cảm ơn Tiến sĩ!', nextNodeId: null }],
      },
    };
  }

  if (npcId === 'npc-barista') {
    return {
      root: {
        id: 'root',
        speaker: npcName,
        text: 'Chào mừng tới Cà Phê Vườn Nắng! Bạn muốn trò chuyện hay tìm hiểu về Khu Thương Mại Grand Plaza?',
        choices: [
          {
            id: 'coffee-quest',
            label: 'Trò chuyện cùng Pha chế Nam về cuộc sống tại đây',
            nextNodeId: 'coffee-story',
            friendshipDelta: 14,
            completeQuestObjective: { questId: 'quest-coffee-break', objectiveId: 'talk_nam' },
            claimQuestReward: 'quest-coffee-break',
          },
          {
            id: 'coffee-bye',
            label: 'Hẹn gặp lại bạn sau nhé!',
            nextNodeId: null,
            friendshipDelta: 4,
          },
        ],
      },
      'coffee-story': {
        id: 'coffee-story',
        speaker: npcName,
        text: 'Cư dân ở đây rất thân thiện. Mình tặng bạn 1 ly Espresso để nạp lại năng lượng tiếp tục khám phá nhé!',
        choices: [{ id: 'close', label: 'Cảm ơn Nam rất nhiều!', nextNodeId: null }],
      },
    };
  }

  return {
    root: {
      id: 'root',
      speaker: npcName,
      text: greeting,
      choices: [
        {
          id: 'friendly',
          label: 'Rất vui được làm quen!',
          nextNodeId: 'reply',
          friendshipDelta: 10,
          reputationDelta: 2,
        },
        {
          id: 'work',
          label: 'Chia sẻ kinh nghiệm làm việc tại đây nhé',
          nextNodeId: 'reply',
          professionalDelta: 10,
          reputationDelta: 3,
        },
        {
          id: 'bye',
          label: 'Tạm biệt!',
          nextNodeId: null,
        },
      ],
    },
    reply: {
      id: 'reply',
      speaker: npcName,
      text: 'Cảm ơn bạn đã dành thời gian trò chuyện! Chúc bạn gặt hái thật nhiều thành công tại Skyline.',
      choices: [{ id: 'ok', label: 'Hẹn gặp lại!', nextNodeId: null }],
    },
  };
}
