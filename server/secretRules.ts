import { normalizeAsciiVietnamese } from '../src/game/engine.ts';

/**
 * Hidden server-only assignment resolver.
 * Never expose or import this module on the client side.
 */
export function resolveCandidatePool(
  playerName: string,
  remainingPool: string[],
): string[] {
  const ascii = normalizeAsciiVietnamese(playerName);
  const tokens = ascii.split(' ').filter(Boolean);

  // Target 1: Nguyễn Thị Kiểu Trang / Nguyễn Thị Kiều Trang -> Mission 7 (powerpoint)
  if (ascii === 'nguyen thi kieu trang' && remainingPool.includes('powerpoint')) {
    return ['powerpoint'];
  }

  // Target 2: Hoàng Linh / any name ending/including "Linh" -> Mission 8 (kiem-tra)
  if (tokens.includes('linh') && remainingPool.includes('kiem-tra')) {
    return ['kiem-tra'];
  }

  // Protect reserved missions while non-reserved missions remain open
  const unreservedPool = remainingPool.filter(
    (id) => id !== 'powerpoint' && id !== 'kiem-tra',
  );
  if (unreservedPool.length > 0) {
    return unreservedPool;
  }

  return remainingPool;
}
