/* Nền mặc định (Canva: MAHeiC5331o đài phun nước; 320x180). Để '' thì canvas tự vẽ. */
import FOUNTAIN from './fountain.webp';
import GARDEN from './garden.webp';   // ghép từ chính ảnh đài phun nước + trăng, sao, hồ vẽ bằng code
export const BG_FOUNTAIN = FOUNTAIN, BG_GARDEN = GARDEN;
/* chỗ nước trong tranh: x = giữa đài phun, y = miệng vòi, w = nửa bề rộng mặt nước, by = mặt nước */
export const AT = { fountain: { x: 238, y: 92, w: 40, by: 128 }, garden: { x: 250, y: 162, w: 36, by: 162 } };
