import { ITEM_MAP } from '../data/itemsData';
import type { EquippedItems, SkillTreeState } from '../types/gameTypes';

export interface GameplayModifiers {
  salaryMultiplier: number;
  xpMultiplier: number;
  shopDiscountMultiplier: number;
  sprintBonus: number;
  vehicleSpeedMultiplier: number;
  fuelEfficiencyMultiplier: number;
  needsDrainMultiplier: number;
}

/**
 * Computes real gameplay modifiers from the 5 skill categories and equipped gear.
 */
export function computeGameplayModifiers(
  skills: SkillTreeState,
  equipped: EquippedItems,
): GameplayModifiers {
  const outfitBonus = equipped.outfit ? ITEM_MAP[equipped.outfit]?.effect : undefined;
  const accBonus = equipped.accessory ? ITEM_MAP[equipped.accessory]?.effect : undefined;

  const gearSalaryBonus = (outfitBonus?.salaryBonus ?? 0) + (accBonus?.salaryBonus ?? 0);
  const gearSpeedBonus = (outfitBonus?.speedBonus ?? 0) + (accBonus?.speedBonus ?? 0);

  return {
    salaryMultiplier: 1 + skills.business * 0.08 + gearSalaryBonus,
    xpMultiplier: 1 + skills.technology * 0.1,
    shopDiscountMultiplier: Math.max(0.65, 1 - skills.communication * 0.06),
    sprintBonus: gearSpeedBonus + skills.lifestyle * 0.25,
    vehicleSpeedMultiplier: 1 + skills.driving * 0.1,
    fuelEfficiencyMultiplier: Math.max(0.55, 1 - skills.driving * 0.08),
    needsDrainMultiplier: Math.max(0.45, 1 - skills.lifestyle * 0.12),
  };
}

export function getNpcScheduleHint(npcDistrict: string, hour: number): string {
  if (hour >= 22 || hour < 6) return `Đang nghỉ ngơi gần ${npcDistrict}`;
  if (hour >= 8 && hour < 17) return `Đang làm việc tại ${npcDistrict}`;
  if (hour >= 17 && hour < 20) return 'Đang dạo chơi sau giờ làm';
  return 'Đang di chuyển trên phố';
}
