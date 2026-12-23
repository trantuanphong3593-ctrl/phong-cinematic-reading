/* Tiến độ chủ điểm ngữ pháp theo từng học sinh: rq-grammar-v1 = { "<chủ điểm>": { "<lớp|stt>": { story, st: [trạm đã xong], quiz: sao, best } } } */
import { gateWho } from './gate/Gate.jsx';
const KEY = 'rq-grammar-v1';
const rd = () => { try { return JSON.parse(localStorage.getItem(KEY) || 'null') || {}; } catch (e) { return {}; } };
export const getP = id => ({ st: [], ...(((rd()[id] || {})[gateWho().key]) || {}) });
export function setP(id, part) { const all = rd(), t = all[id] || (all[id] = {}), k = gateWho().key; t[k] = { st: [], ...(t[k] || {}), ...part }; try { localStorage.setItem(KEY, JSON.stringify(all)); } catch (e) { /* bỏ qua */ } return t[k]; }
