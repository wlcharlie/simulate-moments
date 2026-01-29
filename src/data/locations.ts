import type { Location } from '../types/game';

export const LOCATIONS: Location[] = [
  {
    id: 'park',
    name: '小公園',
    emoji: '🌳',
    slotSpace: 1,
    apCost: 3,
    fpPercent: 0,
    description: '寧靜的小公園，適合散步放鬆',
  },
  {
    id: 'metro',
    name: '捷運站',
    emoji: '🚇',
    slotSpace: 2,
    apCost: 1,
    fpPercent: 5,
    description: '繁忙的捷運站，人來人往',
  },
  {
    id: 'street',
    name: '街道',
    emoji: '🌿',
    slotSpace: 1,
    apCost: 2,
    fpPercent: 0,
    description: '充滿綠意的街道',
  },
  {
    id: 'convenience-store',
    name: '便利商店',
    emoji: '🏪',
    slotSpace: 2,
    apCost: 2,
    fpPercent: 0,
    description: '24小時營業的便利商店，可以購買物品',
  },
  {
    id: 'cafe',
    name: '咖啡店',
    emoji: '☕',
    slotSpace: 1,
    apCost: 1,
    fpPercent: 0,
    description: '香氣四溢的咖啡店',
    closedOn: ['水日'],
    locked: true,
    unlockEventId: 'story-coffee-request',
  },
];

export const getLocationById = (id: string): Location | undefined => {
  return LOCATIONS.find(loc => loc.id === id);
};
