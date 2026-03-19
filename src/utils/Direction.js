import { DIR } from '../constants.js';

/**
 * 获取方向的行列偏移
 * @param {number} dir - 方向值 (DIR.UP, DIR.RIGHT, DIR.DOWN, DIR.LEFT)
 * @returns {{ dr: number, dc: number }} 行列偏移
 */
export function getDirOffset(dir) {
  switch (dir) {
    case DIR.UP:
      return { dr: -1, dc: 0 };
    case DIR.RIGHT:
      return { dr: 0, dc: 1 };
    case DIR.DOWN:
      return { dr: 1, dc: 0 };
    case DIR.LEFT:
      return { dr: 0, dc: -1 };
    default:
      return { dr: 0, dc: 0 };
  }
}

/**
 * 顺时针旋转方向
 * @param {number} dir - 当前方向
 * @returns {number} 旋转后的方向
 */
export function rotateCW(dir) {
  return (dir + 1) % 4;
}

/**
 * 逆时针旋转方向
 * @param {number} dir - 当前方向
 * @returns {number} 旋转后的方向
 */
export function rotateCCW(dir) {
  return (dir + 3) % 4;
}

/**
 * 获取相反方向
 * @param {number} dir - 当前方向
 * @returns {number} 相反方向
 */
export function oppositeDir(dir) {
  return (dir + 2) % 4;
}

/**
 * 获取方向名称
 * @param {number} dir - 方向值
 * @returns {string} 方向名称
 */
export function dirName(dir) {
  switch (dir) {
    case DIR.UP:
      return 'UP';
    case DIR.RIGHT:
      return 'RIGHT';
    case DIR.DOWN:
      return 'DOWN';
    case DIR.LEFT:
      return 'LEFT';
    default:
      return 'UNKNOWN';
  }
}
