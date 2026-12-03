import { Bot, HeartPulse, Leaf, Rocket, TramFront, Zap, type LucideIcon } from 'lucide-react';
import { ROOMS, type RoomId } from '@museum/shared';

export const ROOM_ICONS: Record<RoomId, LucideIcon> = {
  energy: Zap,
  health: HeartPulse,
  mobility: TramFront,
  environment: Leaf,
  ai: Bot,
  space: Rocket,
};

export const roomName = (id: string) => ROOMS.find((r) => r.id === id)?.name ?? id;
