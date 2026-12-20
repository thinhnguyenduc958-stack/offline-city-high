import { useState } from 'react';
import {
  ArrowLeft,
  Backpack,
  Briefcase,
  Car,
  CheckCircle2,
  Landmark,
  MapPin,
  MessageSquare,
  Send,
  Settings,
  Target,
  Users,
  X,
} from 'lucide-react';
import { DISTRICTS } from '../../data/districts';
import { NPCS } from '../../data/npcData';
import {
  JOB_ROLES,
  SHOWROOM_DELIVERY_POS,
  SHOWROOM_ENTRANCE_POS,
  VEHICLE_CATEGORY_LABELS,
  VEHICLES_CATALOG,
} from '../data/worldCatalogData';
import { getNpcScheduleHint } from '../systems/ProgressionSystem';
import type { JobRole, SmartphoneApp } from '../types/gameTypes';
import { useCityStore } from '../../store/cityStore';
import { useGameStore } from '../../store/gameStore';
import { formatGameTime, formatNumberVi } from '../../utils/cityLogic';
import { VehiclePreview3D } from './VehiclePreview3D';

export function SmartphoneModal() {
  const app = useGameStore((s) => s.smartphoneApp);
  const setApp = useGameStore((s) => s.setSmartphoneApp);
  const closeModal = useGameStore((s) => s.closeModal);
  const openModal = useGameStore((s) => s.openModal);

  const playerStats = useGameStore((s) => s.playerStats);
  const bankBalance = useGameStore((s) => s.bankBalance);
  const transactions = useGameStore((s) => s.transactions);
  const depositMoney = useGameStore((s) => s.depositMoney);
  const withdrawMoney = useGameStore((s) => s.withdrawMoney);

  const relationships = useGameStore((s) => s.relationships);
  const messages = useGameStore((s) => s.messages);
  const sendMessage = useGameStore((s) => s.sendMessage);

  const career = useGameStore((s) => s.career);
  const applyForJob = useGameStore((s) => s.applyForJob);
  const completeWorkShift = useGameStore((s) => s.completeWorkShift);
  const requestPromotion = useGameStore((s) => s.requestPromotion);

  const quests = useGameStore((s) => s.quests);
  const inventory = useGameStore((s) => s.inventory);
  const ownedVehicles = useGameStore((s) => s.ownedVehicles);
  const activeVehicleId = useGameStore((s) => s.activeVehicleId);
  const pendingDeliveryVehicleId = useGameStore((s) => s.pendingDeliveryVehicleId);
  const inShowroomInterior = useGameStore((s) => s.inShowroomInterior);
  const selectActiveVehicle = useGameStore((s) => s.selectActiveVehicle);
  const summonVehicle = useGameStore((s) => s.summonVehicle);
  const deliverVehicleToLot = useGameStore((s) => s.deliverVehicleToLot);
  const payImpoundFee = useGameStore((s) => s.payImpoundFee);
  const clearStolenFlag = useGameStore((s) => s.clearStolenFlag);
  const setWaypoint = useGameStore((s) => s.setWaypoint);
  const gameTimeMinutes = useCityStore((s) => s.gameTimeMinutes);
  const hour = Math.floor((((gameTimeMinutes % 1440) + 1440) % 1440) / 60);

  const [selectedContact, setSelectedContact] = useState(NPCS[0].id);
  const [draftMsg, setDraftMsg] = useState('');
  const [interviewRole, setInterviewRole] = useState<JobRole | null>(null);
  const [bankAmount, setBankAmount] = useState(500);

  const unreadCount = messages.filter((m) => !m.read).length;
  const activeJob = JOB_ROLES.find((j) => j.id === career.currentJobId);

  const appGrid: Array<{ id: SmartphoneApp; label: string; icon: React.ComponentType<{ className?: string }>; bg: string; badge?: number }> = [
    { id: 'map', label: 'Bản đồ', icon: MapPin, bg: 'bg-emerald-500/20 text-emerald-300' },
    { id: 'contacts', label: 'Danh bạ', icon: Users, bg: 'bg-sky-500/20 text-sky-300' },
    { id: 'messages', label: 'Tin nhắn', icon: MessageSquare, bg: 'bg-blue-500/20 text-blue-300', badge: unreadCount },
    { id: 'bank', label: 'Ngân hàng', icon: Landmark, bg: 'bg-amber-500/20 text-amber-300' },
    { id: 'career', label: 'Sự nghiệp', icon: Briefcase, bg: 'bg-indigo-500/20 text-indigo-300' },
    { id: 'garage', label: 'Gara', icon: Car, bg: 'bg-cyan-500/20 text-cyan-300', badge: ownedVehicles.length || undefined },
    { id: 'quests', label: 'Nhiệm vụ', icon: Target, bg: 'bg-rose-500/20 text-rose-300' },
    { id: 'inventory', label: 'Túi đồ', icon: Backpack, bg: 'bg-teal-500/20 text-teal-300' },
    { id: 'settings', label: 'Cài đặt', icon: Settings, bg: 'bg-slate-500/20 text-slate-200' },
  ];

  const handleOpenApp = (id: SmartphoneApp) => {
    if (id === 'inventory') {
      openModal('inventory');
      return;
    }
    if (id === 'settings') {
      openModal('settings');
      return;
    }
    if (id === 'quests') {
      openModal('quests');
      return;
    }
    if (id === 'map') {
      openModal('world_map');
      return;
    }
    setApp(id);
  };

  return (
    <div
      data-testid="smartphone-modal"
      className="pointer-events-auto absolute bottom-3.5 right-[162px] z-40 w-[332px] overflow-hidden rounded-[28px] border-2 border-slate-700 bg-slate-950 shadow-2xl"
    >
      {/* Status bar */}
      <div className="flex items-center justify-between bg-slate-900 px-4 py-2 text-[10px] font-semibold text-slate-200">
        <span className="tabular-nums">{formatGameTime(gameTimeMinutes)}</span>
        <span className="h-3 w-16 rounded-full bg-slate-950" />
        <button
          type="button"
          onClick={closeModal}
          className="cursor-pointer rounded p-0.5 text-slate-400 hover:text-white"
          aria-label="Đóng điện thoại"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Header for sub-apps */}
      {app !== 'home' && (
        <div className="flex items-center gap-2 border-b border-white/10 bg-slate-900/70 px-3 py-2">
          <button
            type="button"
            onClick={() => {
              setInterviewRole(null);
              setApp('home');
            }}
            className="flex cursor-pointer items-center gap-1 rounded-lg bg-slate-800 px-2 py-1 text-[11px] font-semibold text-slate-200 hover:bg-slate-700"
          >
            <ArrowLeft className="h-3 w-3" />
            Trang chủ
          </button>
          <span className="text-xs font-bold text-white">
            {appGrid.find((a) => a.id === app)?.label}
          </span>
        </div>
      )}

      {/* Content area */}
      <div className="h-[410px] overflow-y-auto p-3.5 text-xs">
        {app === 'home' && (
          <div className="flex h-full flex-col justify-between">
            <div>
              <div className="rounded-2xl border border-white/10 bg-slate-900 p-3">
                <div className="text-[10px] uppercase tracking-wider text-sky-300">Skyline OS</div>
                <div className="mt-1 flex items-center justify-between">
                  <span className="text-sm font-bold text-white">{playerStats.name}</span>
                  <span className="text-xs font-bold tabular-nums text-amber-300">
                    {formatNumberVi(playerStats.money + bankBalance)}
                  </span>
                </div>
                <div className="mt-1 text-[11px] text-slate-400">
                  {quests.filter((q) => q.status === 'active').length} nhiệm vụ · {inventory.length} vật phẩm
                </div>
              </div>

              <div className="mt-4 grid grid-cols-4 gap-2.5">
                {appGrid.map(({ id, label, icon: Icon, bg, badge }) => (
                  <button
                    key={id}
                    type="button"
                    data-testid={`phone-app-${id}`}
                    onClick={() => handleOpenApp(id)}
                    className="relative flex cursor-pointer flex-col items-center gap-1 rounded-xl p-1.5 transition hover:bg-slate-900"
                  >
                    <div className={`flex h-11 w-11 items-center justify-center rounded-2xl ${bg}`}>
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="text-[10px] font-medium text-slate-200">{label}</span>
                    {badge && badge > 0 ? (
                      <span className="absolute right-1 top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-rose-500 px-1 text-[9px] font-bold text-white">
                        {badge}
                      </span>
                    ) : null}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <div className="grid grid-cols-3 gap-1.5">
                <button
                  type="button"
                  onClick={() => openModal('activities')}
                  className="cursor-pointer rounded-xl bg-orange-500/15 py-1.5 text-[10px] font-bold text-orange-300 hover:bg-orange-500/25"
                >
                  Hoạt động
                </button>
                <button
                  type="button"
                  onClick={() => openModal('criminal')}
                  className="cursor-pointer rounded-xl bg-purple-500/15 py-1.5 text-[10px] font-bold text-purple-300 hover:bg-purple-500/25"
                >
                  Hợp đồng
                </button>
                <button
                  type="button"
                  onClick={() => openModal('factions')}
                  className="cursor-pointer rounded-xl bg-emerald-500/15 py-1.5 text-[10px] font-bold text-emerald-300 hover:bg-emerald-500/25"
                >
                  Danh tiếng
                </button>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => openModal('shop')}
                  className="cursor-pointer rounded-xl bg-amber-400/15 py-2 text-[11px] font-bold text-amber-300 hover:bg-amber-400/25"
                >
                  Cửa hàng
                </button>
                <button
                  type="button"
                  onClick={() => openModal('dealership')}
                  className="cursor-pointer rounded-xl bg-sky-400/15 py-2 text-[11px] font-bold text-sky-300 hover:bg-sky-400/25"
                >
                  Auto Showroom
                </button>
              </div>
            </div>
          </div>
        )}

        {app === 'contacts' && (
          <div className="space-y-2">
            {NPCS.map((npc) => {
              const rel = relationships[npc.id];
              const districtName = DISTRICTS.find((d) => d.id === npc.districtId)?.shortName || '';
              return (
                <div key={npc.id} className="rounded-xl border border-white/10 bg-slate-900 p-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="font-bold text-white">{npc.name}</div>
                      <div className="text-[10px] text-sky-300">{npc.role}</div>
                      <div className="mt-0.5 text-[10px] text-slate-400">
                        {getNpcScheduleHint(districtName, hour)}
                      </div>
                    </div>
                    <div className="flex gap-1">
                      <button
                        type="button"
                        onClick={() =>
                          setWaypoint({
                            x: npc.waypoints[0][0],
                            z: npc.waypoints[0][1],
                            label: npc.name,
                          })
                        }
                        className="cursor-pointer rounded-lg bg-emerald-500/20 px-2 py-1 text-[10px] font-semibold text-emerald-300"
                      >
                        Chỉ đường
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedContact(npc.id);
                          setApp('messages');
                        }}
                        className="cursor-pointer rounded-lg bg-sky-500/20 px-2 py-1 text-[10px] font-semibold text-sky-300"
                      >
                        Nhắn
                      </button>
                    </div>
                  </div>
                  <div className="mt-2 grid grid-cols-2 gap-2 text-[10px] text-slate-300">
                    <div>
                      Thân thiện: <span className="font-bold text-emerald-300">{rel?.friendship ?? 0}</span>
                    </div>
                    <div>
                      Công việc: <span className="font-bold text-sky-300">{rel?.professional ?? 0}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {app === 'messages' && (
          <div className="flex h-full flex-col gap-2">
            <select
              value={selectedContact}
              onChange={(e) => setSelectedContact(e.target.value)}
              className="rounded-lg border border-white/15 bg-slate-900 px-2 py-1.5 text-[11px] text-white"
            >
              {NPCS.map((n) => (
                <option key={n.id} value={n.id}>
                  {n.name} — {n.role}
                </option>
              ))}
            </select>

            <div className="flex-1 space-y-2 overflow-y-auto rounded-xl bg-slate-900/70 p-2">
              {messages
                .filter((m) => m.senderId === selectedContact)
                .map((m) => (
                  <div
                    key={m.id}
                    className={`max-w-[85%] rounded-xl px-2.5 py-1.5 text-[11px] ${
                      m.fromPlayer
                        ? 'ml-auto bg-sky-500 text-slate-950'
                        : 'bg-slate-800 text-slate-100'
                    }`}
                  >
                    <div>{m.text}</div>
                    <div className="mt-0.5 text-[9px] opacity-70">{m.timestamp}</div>
                  </div>
                ))}
            </div>

            <div className="flex gap-1.5">
              <input
                type="text"
                value={draftMsg}
                onChange={(e) => setDraftMsg(e.target.value)}
                placeholder="Nhập tin nhắn..."
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && draftMsg.trim()) {
                    sendMessage(selectedContact, draftMsg);
                    setDraftMsg('');
                  }
                }}
                className="flex-1 rounded-lg border border-white/15 bg-slate-900 px-2.5 py-1.5 text-[11px] text-white outline-none focus:border-sky-400"
              />
              <button
                type="button"
                onClick={() => {
                  if (!draftMsg.trim()) return;
                  sendMessage(selectedContact, draftMsg);
                  setDraftMsg('');
                }}
                className="cursor-pointer rounded-lg bg-sky-500 px-2.5 text-slate-950 hover:bg-sky-400"
              >
                <Send className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        )}

        {app === 'bank' && (
          <div className="space-y-3">
            <div className="rounded-xl border border-amber-400/30 bg-amber-400/10 p-3">
              <div className="text-[10px] uppercase text-amber-200">Số dư ngân hàng</div>
              <div className="mt-0.5 text-xl font-extrabold tabular-nums text-white">
                {formatNumberVi(bankBalance)}
              </div>
              <div className="mt-1 text-[11px] text-slate-300">
                Tiền mặt: <span className="font-bold text-amber-300">{formatNumberVi(playerStats.money)}</span>
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              {[250, 500, 1000].map((amt) => (
                <button
                  key={amt}
                  type="button"
                  onClick={() => setBankAmount(amt)}
                  className={`flex-1 cursor-pointer rounded-lg py-1 text-[11px] font-semibold ${
                    bankAmount === amt ? 'bg-amber-400 text-slate-950' : 'bg-slate-800 text-slate-300'
                  }`}
                >
                  {formatNumberVi(amt)}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                data-testid="bank-deposit-btn"
                onClick={() => depositMoney(bankAmount)}
                className="cursor-pointer rounded-xl bg-emerald-500 py-2 font-bold text-slate-950 hover:bg-emerald-400"
              >
                Gửi tiền
              </button>
              <button
                type="button"
                onClick={() => withdrawMoney(bankAmount)}
                className="cursor-pointer rounded-xl bg-sky-500 py-2 font-bold text-slate-950 hover:bg-sky-400"
              >
                Rút tiền
              </button>
            </div>

            <div>
              <div className="mb-1.5 text-[11px] font-bold text-slate-200">Lịch sử giao dịch</div>
              <div className="space-y-1.5">
                {transactions.slice(0, 10).map((tx) => (
                  <div
                    key={tx.id}
                    className="flex items-center justify-between rounded-lg bg-slate-900 px-2.5 py-1.5 text-[10px]"
                  >
                    <div className="min-w-0 pr-2">
                      <div className="truncate font-medium text-slate-200">{tx.description}</div>
                      <div className="text-slate-500">{tx.timestamp}</div>
                    </div>
                    <span
                      className={`shrink-0 font-bold tabular-nums ${
                        tx.type === 'income' || tx.type === 'withdraw'
                          ? 'text-emerald-300'
                          : 'text-rose-300'
                      }`}
                    >
                      {tx.type === 'income' || tx.type === 'withdraw' ? '+' : '-'}
                      {formatNumberVi(tx.amount)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {app === 'career' && (
          <div className="space-y-3">
            {interviewRole ? (
              <div className="rounded-xl border border-indigo-400/35 bg-slate-900 p-3">
                <div className="text-[10px] font-semibold uppercase text-indigo-300">
                  Phỏng vấn tuyển dụng
                </div>
                <div className="mt-1 text-sm font-bold text-white">{interviewRole.title}</div>
                <p className="mt-2 text-xs text-slate-200">{interviewRole.interviewQuestion}</p>
                <div className="mt-3 space-y-1.5">
                  {interviewRole.interviewOptions.map((opt, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        const ok = applyForJob(interviewRole.id, opt.correct);
                        if (ok) setInterviewRole(null);
                      }}
                      className="w-full cursor-pointer rounded-lg border border-white/15 bg-slate-800 p-2 text-left text-[11px] text-slate-100 hover:border-amber-400"
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => setInterviewRole(null)}
                  className="mt-2 w-full cursor-pointer rounded-lg py-1.5 text-[11px] text-slate-400 hover:text-white"
                >
                  Hủy phỏng vấn
                </button>
              </div>
            ) : (
              <>
                {activeJob ? (
                  <div className="rounded-xl border border-emerald-400/30 bg-emerald-400/10 p-3">
                    <div className="flex items-center gap-1.5 text-[10px] font-semibold text-emerald-300">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Công việc hiện tại
                    </div>
                    <div className="mt-1 text-sm font-bold text-white">{activeJob.title}</div>
                    <div className="text-[11px] text-slate-300">{activeJob.company}</div>
                    <div className="mt-2 flex items-center justify-between text-[11px]">
                      <span>Hiệu suất: <b className="text-amber-300">{career.performance}%</b></span>
                      <span>Ca làm: <b className="text-sky-300">{career.shiftsCompleted}</b></span>
                    </div>
                    <div className="mt-2.5 grid grid-cols-2 gap-1.5">
                      <button
                        type="button"
                        data-testid="complete-shift-btn"
                        onClick={completeWorkShift}
                        className="cursor-pointer rounded-lg bg-amber-400 py-1.5 text-[11px] font-bold text-slate-950 hover:bg-amber-300"
                      >
                        Làm ca (+{formatNumberVi(activeJob.salaryPerShift)})
                      </button>
                      <button
                        type="button"
                        onClick={requestPromotion}
                        className="cursor-pointer rounded-lg bg-sky-500 py-1.5 text-[11px] font-bold text-slate-950 hover:bg-sky-400"
                      >
                        Thăng chức
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="rounded-xl border border-white/10 bg-slate-900 p-3 text-[11px] text-slate-300">
                    Bạn chưa có việc làm. Hãy chọn một vị trí bên dưới để phỏng vấn!
                  </div>
                )}

                <div className="space-y-2">
                  <div className="text-[11px] font-bold text-slate-200">Cơ hội việc làm</div>
                  {JOB_ROLES.map((role) => (
                    <div key={role.id} className="rounded-xl border border-white/10 bg-slate-900 p-2.5">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="font-bold text-white">{role.title}</div>
                          <div className="text-[10px] text-slate-400">{role.company}</div>
                          <div className="mt-1 text-[10px] font-semibold text-amber-300">
                            Lương: {formatNumberVi(role.salaryPerShift)} / ca · Cấp {role.levelRequired}+
                          </div>
                        </div>
                        {career.currentJobId !== role.id && (
                          <button
                            type="button"
                            onClick={() => setInterviewRole(role)}
                            className="shrink-0 cursor-pointer rounded-lg bg-indigo-500 px-2.5 py-1 text-[10px] font-bold text-white hover:bg-indigo-400"
                          >
                            Ứng tuyển
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        )}

        {app === 'garage' && (
          <div className="space-y-3" data-testid="phone-garage-view">
            {ownedVehicles.length === 0 ? (
              <div className="rounded-xl border border-white/10 bg-slate-900 p-4 text-center">
                <Car className="mx-auto h-8 w-8 text-slate-500" />
                <div className="mt-2 text-xs font-bold text-white">Gara đang trống</div>
                <p className="mt-1 text-[11px] text-slate-400">
                  Bạn chưa sở hữu xe nào. Hãy ghé Showroom ô tô tại Khu Thương Mại để chọn xe.
                </p>
                <div className="mt-3 flex flex-col gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setWaypoint({
                        x: SHOWROOM_ENTRANCE_POS[0],
                        z: SHOWROOM_ENTRANCE_POS[1],
                        label: 'Showroom ô tô',
                      });
                      closeModal();
                    }}
                    className="cursor-pointer rounded-lg bg-sky-500 py-1.5 text-[11px] font-bold text-slate-950 hover:bg-sky-400"
                  >
                    Chỉ đường đến Showroom ô tô
                  </button>
                  <button
                    type="button"
                    onClick={() => openModal('dealership')}
                    className="cursor-pointer rounded-lg border border-white/15 bg-slate-800 py-1.5 text-[11px] font-semibold text-slate-200 hover:bg-slate-700"
                  >
                    Xem danh mục xe
                  </button>
                </div>
              </div>
            ) : (
              (() => {
                const selectedOwned =
                  ownedVehicles.find((o) => o.vehicleId === activeVehicleId) ?? ownedVehicles[0];
                const selectedSpec = VEHICLES_CATALOG.find((v) => v.id === selectedOwned.vehicleId);
                return (
                  <>
                    {selectedSpec && (
                      <div className="overflow-hidden rounded-xl border border-sky-400/25 bg-slate-900 p-2">
                        <VehiclePreview3D
                          category={selectedSpec.category}
                          color={selectedOwned.color}
                          width={284}
                          height={128}
                        />
                        <div className="mt-2 flex items-center justify-between gap-2">
                          <div className="min-w-0">
                            <div className="truncate text-xs font-bold text-white">{selectedSpec.name}</div>
                            <div className="text-[10px] text-sky-300">
                              {VEHICLE_CATEGORY_LABELS[selectedSpec.category]} · {selectedSpec.maxSpeed * 10} km/h
                              {selectedSpec.powerHp ? ` · ${selectedSpec.powerHp} HP` : ''}
                            </div>
                          </div>
                          {selectedOwned.isImpounded ? (
                            <span className="shrink-0 rounded bg-rose-500/25 px-1.5 py-0.5 text-[9px] font-bold text-rose-300">
                              Đang tạm giữ
                            </span>
                          ) : selectedOwned.isStolen ? (
                            <span className="shrink-0 rounded bg-amber-500/25 px-1.5 py-0.5 text-[9px] font-bold text-amber-300">
                              Xe bị đánh cắp
                            </span>
                          ) : (
                            <span className="shrink-0 rounded bg-emerald-500/20 px-1.5 py-0.5 text-[9px] font-bold text-emerald-300">
                              Đã sở hữu
                            </span>
                          )}
                        </div>
                        <div className="mt-1.5 grid grid-cols-2 gap-2 text-[10px] text-slate-300">
                          <div>
                            Nhiên liệu: <b className="text-sky-300">{selectedOwned.fuel}%</b>
                          </div>
                          <div>
                            Độ bền: <b className="text-emerald-300">{selectedOwned.condition}%</b>
                          </div>
                        </div>
                        {selectedOwned.isImpounded ? (
                          <button
                            type="button"
                            onClick={() => payImpoundFee(selectedOwned.vehicleId)}
                            className="mt-2 w-full cursor-pointer rounded-lg bg-rose-500 py-1.5 text-[10px] font-bold text-white hover:bg-rose-400"
                          >
                            Chuộc xe tại Cảnh Sát (350 đ)
                          </button>
                        ) : (
                          <div className="mt-2 space-y-1.5">
                            <div className="grid grid-cols-2 gap-1.5">
                              <button
                                type="button"
                                data-testid="phone-garage-summon"
                                disabled={inShowroomInterior}
                                onClick={() => {
                                  selectActiveVehicle(selectedOwned.vehicleId);
                                  summonVehicle();
                                  closeModal();
                                }}
                                className={`rounded-lg py-1.5 text-[10px] font-bold ${
                                  inShowroomInterior
                                    ? 'cursor-not-allowed bg-slate-700 text-slate-400'
                                    : 'cursor-pointer bg-amber-400 text-slate-950 hover:bg-amber-300'
                                }`}
                              >
                                Gọi xe lại gần
                              </button>
                              <button
                                type="button"
                                data-testid="phone-garage-deliver"
                                onClick={() => {
                                  deliverVehicleToLot(selectedOwned.vehicleId);
                                  setWaypoint({
                                    x: SHOWROOM_DELIVERY_POS[0],
                                    z: SHOWROOM_DELIVERY_POS[2],
                                    label: `Bãi giao xe · ${selectedSpec.name}`,
                                  });
                                }}
                                className="cursor-pointer rounded-lg bg-sky-500 py-1.5 text-[10px] font-bold text-slate-950 hover:bg-sky-400"
                              >
                                Đưa ra bãi Showroom
                              </button>
                            </div>
                            {selectedOwned.isStolen && (
                              <button
                                type="button"
                                onClick={() => clearStolenFlag(selectedOwned.vehicleId)}
                                className="w-full cursor-pointer rounded-lg bg-orange-500/20 py-1 text-[10px] font-bold text-orange-300 hover:bg-orange-500/30"
                              >
                                Đổi biển số hợp pháp hóa
                              </button>
                            )}
                          </div>
                        )}
                      </div>
                    )}

                    <div className="space-y-1.5">
                      <div className="text-[11px] font-bold text-slate-200">
                        Xe đã sở hữu ({ownedVehicles.length})
                      </div>
                      {ownedVehicles.map((owned) => {
                        const spec = VEHICLES_CATALOG.find((v) => v.id === owned.vehicleId);
                        if (!spec) return null;
                        const isActive = owned.vehicleId === selectedOwned.vehicleId;
                        const isPendingLot = pendingDeliveryVehicleId === owned.vehicleId;
                        const statusText = owned.isImpounded
                          ? 'Đang tạm giữ tại Cảnh Sát'
                          : owned.isStolen
                            ? 'Xe bị đánh cắp'
                            : isPendingLot
                              ? 'Đang chờ tại bãi giao xe'
                              : isActive
                                ? 'Đang chọn sử dụng'
                                : owned.deliverySpot === 'dealership'
                                  ? 'Tại bãi giao Showroom'
                                  : 'Trong gara';
                        return (
                          <button
                            key={owned.vehicleId}
                            type="button"
                            onClick={() => selectActiveVehicle(owned.vehicleId)}
                            className={`flex w-full cursor-pointer items-center justify-between rounded-xl border p-2 text-left transition ${
                              isActive
                                ? 'border-sky-400/60 bg-sky-950/50'
                                : 'border-white/10 bg-slate-900 hover:border-white/25'
                            }`}
                          >
                            <div className="flex min-w-0 items-center gap-2">
                              <span
                                className="h-4 w-4 shrink-0 rounded-full border border-white/30"
                                style={{ backgroundColor: owned.color }}
                              />
                              <div className="min-w-0">
                                <div className="truncate text-[11px] font-bold text-white">{spec.name}</div>
                                <div className="truncate text-[9px] text-slate-400">{statusText}</div>
                              </div>
                            </div>
                            <span className="shrink-0 rounded bg-slate-800 px-1.5 py-0.5 text-[9px] font-semibold text-sky-300">
                              {VEHICLE_CATEGORY_LABELS[spec.category]}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </>
                );
              })()
            )}
          </div>
        )}
      </div>
    </div>
  );
}
