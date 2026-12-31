/* 4 trạm Wh-Questions. Mỗi trạm 1 component riêng, xong thì gọi onDone() (thưởng +5 xu, 1 lần / học sinh / trạm). */
import React from 'react';
import { MACH, MATCH, SORT, sortText, BUGS } from './data.js';
import Machine from '../../academy/Machine.jsx';
import Matcher from '../../academy/Matcher.jsx';
import Baskets from '../../academy/Baskets.jsx';
import BugFixer from '../../academy/BugFixer.jsx';

/* ---------- TRẠM 1: máy lắp ghép câu hỏi ---------- */
const TIP = (id, k) => ({ W: ['Wh-word', 'Từ để hỏi luôn đứng ĐẦU câu. Đổi Where thành When, Why… là ra câu hỏi khác.'], A: ['Trợ động từ', k === 'vq' ? 'Quá khứ mượn did cho mọi chủ ngữ. Có did rồi thì động từ về nguyên mẫu.' : 'do đi với I, you, we, they. does đi với he, she, it. Luôn đứng TRƯỚC chủ ngữ.'], B: ['To be', k === 'bq' ? 'Quá khứ: was với I, he, she, it; were với you, we, they.' : 'is với he, she, it; are với you, we, they; am với I. Có to be thì không mượn do.'],
  S: ['S', 'Chủ ngữ đứng SAU trợ động từ hoặc to be. Đừng để chủ ngữ chen lên trước!'], V: ['V nguyên mẫu', 'Động từ để nguyên: không -s, không -ed, không -ing.'], C: ['…', 'Phần còn lại: thời gian, nơi chốn.'] }[id]);
const Station1 = p => <Machine {...p} mach={MACH} ids={['W', 'A', 'B', 'S', 'V', 'C']} col={{ W: '#c084fc', A: '#facc15', B: '#fb923c', S: '#38bdf8', V: '#4ade80', C: '#94a3b8' }} short={{ W: 'Wh', A: 'do / did', B: 'to be', S: 'S', V: 'V', C: '…' }} tip={TIP} guide="Gạt 2 công tắc để ráp đủ 4 công thức nhé!"
  switches={[{ name: 'Loại động từ', opts: [['v', '🏃 Động từ thường', 'Động từ thường'], ['b', '🧍 To Be', 'Động từ to be']] }, { name: 'Thì', opts: [['h', 'Hiện tại', 'Hiện tại'], ['q', 'Quá khứ', 'Quá khứ']] }]} />;
/* ---------- TRẠM 2: ghép câu trả lời với từ để hỏi ---------- */
const Station2 = p => <Matcher {...p} items={MATCH} ask="Bấm một manh mối, rồi bấm từ để hỏi đúng với nó!" start="Mỗi manh mối là một câu trả lời. Nó nói về người, nơi chốn, thời gian hay lý do?" over="Đủ 6 manh mối! Nhìn câu trả lời là đoán được từ để hỏi." />;
/* ---------- TRẠM 3: How many hay How much ---------- */
const BK = [['m', 'HOW MANY', 'Đếm được', 'bg-emerald-800', 'từ này đếm được một, hai, ba… và có -s.'], ['u', 'HOW MUCH', 'Không đếm được', 'bg-sky-800', 'từ này không đếm được từng cái, không thêm -s.']];
const Station3 = p => <Baskets {...p} no="3" items={SORT} baskets={BK} of={v => v[1]} say={sortText} why={v => <><b lang="en">{sortText(v)}</b> {v[4]}</>} chip={v => v[0]} unit="DANH TỪ" ask="Danh từ này đi với How many hay How much?" start="Thử đếm “một…, hai…” xem có được không rồi bấm giỏ nhé!" over="Phân loại xong hết! Đếm được thì many, không đếm được thì much."
  face={(v, ok) => <><p className="font-pixel text-4xl sm:text-5xl leading-none text-white" lang="en">{ok && <span className="text-yellow-300">{v[1] === 'm' ? 'how many ' : 'how much '}</span>}{v[0]}</p><p className="text-[16px] text-sky-100 mt-1">{v[2]}</p></>} />;
/* ---------- TRẠM 4: bắt lỗi kinh điển ---------- */
const Station4 = p => <BugFixer {...p} bugs={BUGS} ready="Kính lúp đã sẵn sàng!" done="Bắt gọn 4 lỗi! Mấy lỗi này rất hay gặp trong bài kiểm tra, nhớ nhé." />;
export const STATIONS = [[Station1, '⚙️', 'Máy ráp câu'], [Station2, '🔗', 'Nối manh mối'], [Station3, '🧺', 'Many / much'], [Station4, '🐞', 'Bắt lỗi']];
