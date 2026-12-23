/* Nền mặc định (Canva: MAHeiC5331o đài phun nước; 320x180). Để '' thì canvas tự vẽ. */
import FOUNTAIN from './fountain.webp';
import GARDEN from './garden.webp';   // giáo viên vẽ bằng Gemini (23/12)
export const BG_FOUNTAIN = FOUNTAIN, BG_GARDEN = GARDEN;
/* chỗ nước trong tranh: x = giữa đài phun, y = miệng vòi, w = nửa bề rộng mặt nước, by = mặt nước */
export const AT = { fountain: { x: 238, y: 92, w: 40, by: 128 }, garden: { x: 246, y: 158, w: 46, by: 158 } };
