/* ------------------------- Bài hát "Something Old, Something New" (nhạc 8-bit tự sáng tác) -------------------------
   Lời: câu vè dân gian nước Anh (thế kỷ 19, phạm vi công cộng) + 2 câu tự viết tóm ý nghĩa 4 món đồ.
   Mỗi nốt: [cao độ MIDI, số phách, chỉ số từ trong dòng | null = ngân tiếp / âm tiết sau của cùng từ]. Giọng Đô trưởng. */
const SONG = [
  [[67, .5, 0], [67, .5, null], [72, 1, 1], [67, .5, 2], [67, .5, null], [76, 1, 3], [74, .5, 4], [72, .5, null], [71, .5, 5], [69, .5, null], [67, .5, 6], [69, .5, null], [72, 1, 7]],
  [[64, .5, 0], [65, .5, 1], [67, .5, 2], [69, .25, null], [67, .25, null], [72, .5, 3], [71, .5, 4], [69, 1, 5], [65, .5, 6], [67, .5, null], [69, .5, 7], [71, .5, 8], [72, .5, 9], [74, .5, 10], [71, .5, 11], [72, 1, 12]],
  [[67, .5, 0], [67, .5, null], [72, 1, 1], [67, .5, 2], [67, .5, null], [76, 1, 3], [74, .5, 4], [72, .5, null], [71, .5, 5], [69, .5, null], [67, .5, 6], [69, .5, null], [72, 1, 7]],
  [[72, .5, 0], [71, .5, 1], [72, 1, 2], [74, .5, 3], [72, .5, null], [71, .5, 4], [69, .5, 5], [67, .5, 6], [69, .5, 7], [71, .5, 8], [74, .5, 9], [72, 2, 10]]
];
const SONG_ROOTS = [48, 53, 55, 48, 45, 53, 55, 48];   // gốc hợp âm mỗi ô nhịp (4 phách): C F G C · Am F G C
// Mỗi câu nhạc chia 2 dòng chữ; cut = số từ của dòng đầu.
const LYRICS = [
  { w: ['Something', 'old,', 'something', 'new,', 'something', 'borrowed,', 'something', 'blue!'], cut: 4, vi: ['Một món cũ, một món mới,', 'một món đi mượn, một món màu xanh!'] },
  { w: ['Old', 'for', 'family,', 'new', 'for', 'luck,', 'borrowed', 'for', 'friends,', 'and', 'blue', 'for', 'trust!'], cut: 6, vi: ['Đồ cũ nhớ gia đình, đồ mới mang may mắn,', 'đồ mượn – bạn bè giúp, màu xanh – niềm tin!'] },
  { w: ['Something', 'old,', 'something', 'new,', 'something', 'borrowed,', 'something', 'blue!'], cut: 4, vi: ['Một món cũ, một món mới,', 'một món đi mượn, một món màu xanh!'] },
  { w: ['Old', 'and', 'new,', 'borrowed', 'and', 'blue,', 'luck', 'and', 'love', 'for', 'you!'], cut: 6, vi: ['Cũ và mới, mượn và xanh,', 'chúc may mắn và yêu thương!'] }
];
