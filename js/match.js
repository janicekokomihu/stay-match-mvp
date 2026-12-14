// 媒合度：規則加權計分 0–100，並回傳理由
import { AMENITIES } from './data.js';

export function matchScore(l, p) {
  let score = 0; const reasons = [];
  // 預算 30
  if (l.monthly <= p.budget) { score += 30; reasons.push('在預算內'); }
  else if (l.monthly <= p.budget * 1.15) { score += 15; reasons.push('略超預算'); }
  // 地點 20
  if (!p.city) score += 10;
  else if (l.city === p.city) { score += 20; reasons.push(`位於${l.city}`); }
  // 租期 15
  if (l.minStay <= p.stay) { score += 15; if (l.minStay <= 7) reasons.push('可短租試住'); }
  // 網速 20
  if (l.speed >= p.minSpeed) { score += 20; if (l.speed >= 200) reasons.push(`網速 ${l.speed}M`); }
  else score += Math.round(20 * l.speed / p.minSpeed / 2);
  // 必要條件 15
  const musts = p.musts || [];
  if (!musts.length) score += 15;
  else {
    const hit = musts.filter(m => l.amenities.includes(m));
    score += Math.round(15 * hit.length / musts.length);
    hit.slice(0, 2).forEach(m => reasons.push(AMENITIES[m]));
  }
  return { score: Math.min(100, score), reasons };
}
