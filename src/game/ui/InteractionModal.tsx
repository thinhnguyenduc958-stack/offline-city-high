import { useEffect, useState } from 'react';
import { Building2, Car, Home, Map, MessageSquare, ShoppingBag, X } from 'lucide-react';
import { BUILDINGS } from '../../data/buildings';
import { NPCS } from '../../data/npcData';
import { buildDialogueTree } from '../data/questsDialogueData';
import { useCityStore } from '../../store/cityStore';
import { useGameStore } from '../../store/gameStore';

export function InteractionModal() {
  const activeModal = useGameStore((s) => s.activeModal);
  const modalTarget = useGameStore((s) => s.modalTarget);
  const quests = useGameStore((s) => s.quests);
  const relationships = useGameStore((s) => s.relationships);
  const closeModal = useGameStore((s) => s.closeModal);
  const openModal = useGameStore((s) => s.openModal);
  const applyDialogueChoice = useGameStore((s) => s.applyDialogueChoice);
  const setViewMode = useGameStore((s) => s.setViewMode);

  const [nodeId, setNodeId] = useState('root');

  useEffect(() => {
    setNodeId('root');
  }, [modalTarget?.id, activeModal]);

  if (!modalTarget) return null;

  if (activeModal === 'npc_dialog') {
    const npc = NPCS.find((n) => n.id === modalTarget.npcId);
    if (!npc) return null;

    if (npc.id === 'npc-showroom-sales') {
      return (
        <div
          data-testid="showroom-npc-dialog"
          className="pointer-events-auto absolute bottom-12 left-1/2 z-30 w-[92vw] max-w-xl -translate-x-1/2 rounded-2xl border border-sky-400/50 bg-slate-950/95 p-4 shadow-2xl"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-sky-500/20 text-sky-300">
                <Car className="h-4 w-4" />
              </div>
              <div>
                <div className="text-sm font-bold text-white">Nhân viên showroom</div>
                <div className="text-[10px] font-medium text-sky-300">AUTO SHOWROOM · Tư vấn bán hàng</div>
              </div>
            </div>
            <button
              type="button"
              onClick={closeModal}
              className="cursor-pointer rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
              aria-label="Đóng hội thoại"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <p className="mt-3 text-sm leading-relaxed text-slate-100">
            Chào mừng bạn đến với Auto Showroom! Bạn đang tìm kiếm mẫu xe nào?
          </p>

          <div className="mt-3.5 grid grid-cols-1 gap-1.5 sm:grid-cols-2">
            <button
              type="button"
              data-testid="showroom-opt-list"
              onClick={() => openModal('dealership')}
              className="cursor-pointer rounded-xl border border-amber-400 bg-amber-400 px-3.5 py-2 text-left text-xs font-bold text-slate-950 hover:bg-amber-300"
            >
              Xem danh sách xe
            </button>
            <button
              type="button"
              onClick={() => openModal('dealership')}
              className="cursor-pointer rounded-xl border border-white/15 bg-slate-900 px-3.5 py-2 text-left text-xs font-semibold text-slate-100 hover:border-sky-400/60 hover:bg-slate-800"
            >
              Tìm hiểu thông tin xe
            </button>
            <button
              type="button"
              onClick={() => openModal('dealership')}
              className="cursor-pointer rounded-xl border border-white/15 bg-slate-900 px-3.5 py-2 text-left text-xs font-semibold text-slate-100 hover:border-sky-400/60 hover:bg-slate-800"
            >
              Hỏi về giá
            </button>
            <button
              type="button"
              onClick={closeModal}
              className="cursor-pointer rounded-xl border border-white/10 bg-slate-900/70 px-3.5 py-2 text-left text-xs font-semibold text-slate-300 hover:bg-slate-800 hover:text-white"
            >
              Đóng giao diện
            </button>
          </div>
        </div>
      );
    }

    const welcome = quests.find((q) => q.id === 'quest-welcome');
    const canClaimWelcome = Boolean(npc.isQuestGiver && welcome && !welcome.rewardClaimed);
    const tree = buildDialogueTree(npc.id, npc.name, npc.greetings[0], {
      canClaimWelcome,
      welcomeClaimed: Boolean(welcome?.rewardClaimed),
    });
    const node = tree[nodeId] ?? tree.root;
    const rel = relationships[npc.id];

    return (
      <div
        data-testid="npc-dialog"
        className="pointer-events-auto absolute bottom-12 left-1/2 z-30 w-[92vw] max-w-xl -translate-x-1/2 rounded-2xl border border-sky-400/40 bg-slate-950/94 p-4 shadow-2xl"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-sky-500/20 text-sky-300">
              <MessageSquare className="h-4 w-4" />
            </div>
            <div>
              <div className="text-sm font-bold text-white">{npc.name}</div>
              <div className="flex items-center gap-2 text-[10px] font-medium text-sky-300">
                <span>{npc.role}</span>
                <span>·</span>
                <span className="text-emerald-300">Thân thiện {rel?.friendship ?? 5}</span>
                <span>·</span>
                <span className="text-amber-300">Công việc {rel?.professional ?? 5}</span>
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={closeModal}
            className="cursor-pointer rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
            aria-label="Đóng hội thoại"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="mt-3 text-sm leading-relaxed text-slate-100">{node.text}</p>

        <div className="mt-3.5 flex flex-col gap-1.5">
          {node.choices.map((choice) => (
            <button
              key={choice.id}
              type="button"
              data-testid={choice.claimQuestReward === 'quest-welcome' ? 'claim-reward-button' : undefined}
              onClick={() => {
                applyDialogueChoice(npc.id, choice);
                if (choice.nextNodeId) {
                  setNodeId(choice.nextNodeId);
                } else {
                  closeModal();
                }
              }}
              className={`cursor-pointer rounded-xl border px-3.5 py-2 text-left text-xs font-semibold transition ${
                choice.claimQuestReward
                  ? 'border-amber-400 bg-amber-400 text-slate-950 hover:bg-amber-300'
                  : 'border-white/15 bg-slate-900 text-slate-100 hover:border-sky-400/60 hover:bg-slate-800'
              }`}
            >
              {choice.label}
            </button>
          ))}
        </div>
      </div>
    );
  }

  if (activeModal === 'building_interact') {
    const building = BUILDINGS.find((b) => b.id === modalTarget.buildingId);
    if (!building) return null;

    const isDealership = building.id === 'auto_dealership_01';
    const isShop = building.districtId === 'commercial' && !isDealership;
    const isRes = building.districtId === 'residential';
    const isBiz = building.districtId === 'business';
    const isTech = building.districtId === 'technology';

    return (
      <div
        data-testid="building-interact-dialog"
        className="pointer-events-auto absolute bottom-12 left-1/2 z-30 w-[92vw] max-w-md -translate-x-1/2 rounded-2xl border border-white/15 bg-slate-950/94 p-4 shadow-2xl"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-emerald-500/20 text-emerald-300">
              {isDealership ? <Car className="h-4 w-4 text-sky-300" /> : <Building2 className="h-4 w-4" />}
            </div>
            <div>
              <div className="text-sm font-bold text-white">{building.name}</div>
              <div className="text-[11px] font-medium text-slate-300">{building.type}</div>
            </div>
          </div>
          <button
            type="button"
            onClick={closeModal}
            className="cursor-pointer rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="mt-3 text-xs leading-relaxed text-slate-200">{building.description}</p>

        <div className="mt-4 flex flex-wrap items-center justify-end gap-2">
          {isDealership && (
            <button
              type="button"
              onClick={() => openModal('dealership')}
              className="flex cursor-pointer items-center gap-1.5 rounded-xl bg-amber-400 px-3.5 py-2 text-xs font-bold text-slate-950"
            >
              <Car className="h-3.5 w-3.5" />
              Mở Showroom Xe
            </button>
          )}
          {isShop && (
            <button
              type="button"
              onClick={() => openModal('shop')}
              className="flex cursor-pointer items-center gap-1.5 rounded-xl bg-amber-400 px-3.5 py-2 text-xs font-bold text-slate-950"
            >
              <ShoppingBag className="h-3.5 w-3.5" />
              Mua sắm
            </button>
          )}
          {(isRes || isBiz) && (
            <button
              type="button"
              onClick={() => openModal('property')}
              className="flex cursor-pointer items-center gap-1.5 rounded-xl bg-emerald-500 px-3.5 py-2 text-xs font-bold text-slate-950"
            >
              <Home className="h-3.5 w-3.5" />
              Bất động sản
            </button>
          )}
          {isTech && (
            <button
              type="button"
              onClick={() => openModal('dealership')}
              className="flex cursor-pointer items-center gap-1.5 rounded-xl bg-cyan-500 px-3.5 py-2 text-xs font-bold text-slate-950"
            >
              <Car className="h-3.5 w-3.5" />
              Showroom Xe
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              useCityStore.getState().selectBuilding(building.id, true);
              setViewMode('map');
            }}
            className="flex cursor-pointer items-center gap-1.5 rounded-xl bg-sky-500 px-3.5 py-2 text-xs font-bold text-slate-950"
          >
            <Map className="h-3.5 w-3.5" />
            Xem 3D
          </button>
        </div>
      </div>
    );
  }

  return null;
}
