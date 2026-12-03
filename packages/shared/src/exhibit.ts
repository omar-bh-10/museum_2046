import { z } from 'zod';
import { ROOM_IDS } from './rooms';

export const RoomId = z.enum(ROOM_IDS);
export type RoomId = z.infer<typeof RoomId>;

export const ExhibitInput = z.object({
  title: z.string().min(3).max(120),
  year: z.number().int().min(2006).max(2046),
  description: z.string().min(20).max(1500),
  imageUrl: z.string().url().or(z.string().startsWith('/')),
  impact: z.number().int().min(1).max(5),
  category: z.string().min(2).max(60),
  roomId: RoomId,
});
export type ExhibitInput = z.infer<typeof ExhibitInput>;

export const Exhibit = ExhibitInput.extend({
  id: z.string(),
  mergedInto: z.string().nullable(),
  createdBy: z.enum(['seed', 'user', 'mcp']),
});
export type Exhibit = z.infer<typeof Exhibit>;

export const SearchParams = z.object({
  query: z.string().default(''),
  roomId: RoomId.optional(),
  yearFrom: z.number().int().optional(),
  yearTo: z.number().int().optional(),
  minImpact: z.number().int().min(1).max(5).optional(),
  limit: z.number().int().min(1).max(50).default(10),
});
export type SearchParams = z.infer<typeof SearchParams>;
