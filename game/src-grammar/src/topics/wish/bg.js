/* Nền mặc định (320x180, giáo viên vẽ bằng Gemini 23/12; đài phun nước đang tắt, tia nước do look.jsx vẽ). Để '' thì canvas tự vẽ. */
import FOUNTAIN from './fountain.webp';
import GARDEN from './garden.webp';   // giáo viên vẽ bằng Gemini (23/12)
export const BG_FOUNTAIN = FOUNTAIN, BG_GARDEN = GARDEN;
/* chỗ nước trong tranh: x = giữa đài phun, y = miệng vòi, w = nửa bề rộng mặt nước, by = mặt nước, tiers = nước tràn từng tầng [lệch ngang, từ y, đến y] (chỉ ảnh mặc định) */
export const AT = { fountain: { x: 249, y: 91, w: 40, by: 150, tiers: [[11, 102, 117], [21, 119, 149]] }, garden: { x: 246, y: 158, w: 46, by: 158 } };
