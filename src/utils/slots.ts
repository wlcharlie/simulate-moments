// 根據天數計算可用插槽數量
export function getAvailableSlots(day: number): number {
  if (day >= 20) return 5;
  if (day >= 10) return 4;
  return 3;
}

// 計算已使用的插槽數量
export function getUsedSlots(slotSpaces: number[]): number {
  return slotSpaces.reduce((sum, space) => sum + space, 0);
}
