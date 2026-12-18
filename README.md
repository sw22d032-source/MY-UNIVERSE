# 🌙 My Little Universe — Чи бол миний ертөнц

Next.js + TypeScript + React Three Fiber + Framer Motion + Tailwind CSS

## Ажиллуулах

```bash
npm install
npm run dev
```
→ http://localhost:3000

## Өөрийнхөөрөө болгох

| Юу | Хаана |
|---|---|
| Түүний зураг | `public/her.jpg` (дөрвөлжин зураг хамгийн гоё харагдана) |
| Хөгжим | `public/music.mp3` (байхгүй бол зөөлөн хөгжмийн хайрцагны аялгуу автоматаар тоглоно) |
| Бүх текст, 6 мессеж, захидал | `src/content.ts` |

## Нууц үгээр хамгаалах

`.env.local` файл үүсгээд:
```
SITE_PASSWORD=чиний_нууц_үг
```
Тавихгүй бол вебийг хэн ч нээж чадна.

## Vercel дээр байршуулах

1. GitHub руу push хийнэ (репог **private** болгоорой — зураг нь дотор байгаа).
2. Vercel → New Project → репогоо сонгоно.
3. Settings → Environment Variables → `SITE_PASSWORD` нэмнэ.
4. Deploy ✨

## Бүтэц

- `src/components/Scene.tsx` — 3D дүр зургийг нэгтгэнэ (lazy load, FPS унавал нягтрал автоматаар буурна)
- `src/components/three/`
  - `PulseHeart.tsx` — нүүрний particle зүрх: цохилт, салж хөвөх particle, дарахад энергийн долгион
  - `Moon.tsx` — бодит текстур + normal map-тай сар, mouse parallax
  - `Space.tsx` — GLSL мананцар (тэнгэр + 3 давхар parallax), олон давхар анивчдаг одод, 2 спираль галактик, харвах одод
  - `Constellation.tsx` — нууц мессежтэй 6 од, холбоос шугам, гэрлийн дэлбэрэлт
  - `Extras.tsx` — зургийн эргэн тойрны одод, төгсгөлийн зүрх
  - `CameraRig.tsx` — кино мэт камерын шилжилт
  - `Effects.tsx` — Bloom + Vignette (тусдаа chunk, lazy)
  - `quality.tsx` — утас / сул төхөөрөмж ба "Reduce motion" тохиргоог илрүүлнэ
- `src/components/Sections.tsx` — 5 хэсгийн текст, дугтуй, захидал
- `src/middleware.ts` + `src/app/login` — нууц үгийн хамгаалалт

## Гүйцэтгэл

- Утас дээр: particle ~55% цөөн, мананцарын shader хөнгөн, bloom хөнгөн, нягтрал бага.
- Төхөөрөмж дээр "Reduce motion" асаалттай бол хөдөлгөөн удаашарч, parallax болон харвах одод унтарна.

## Текстур

`public/textures/moon.jpg` — three.js репоны сарны текстур (NASA-гийн өгөгдлөөс). `moon_normal.jpg` нь түүнээс үүсгэсэн normal map.
