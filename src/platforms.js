import { getPlatform, getRole, platforms, roles } from '../server/data/platforms.js';

export const PLATFORMS = platforms;
export const ROLES = roles;

export function platformLabel(id) {
  return getPlatform(id).label;
}

export function roleLabel(target) {
  return getRole(target?.role, target?.customRole).label;
}
