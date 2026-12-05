# مصادر المهارات (منسوخة كما هي، 2026-11-24)

| المجلد بـ `.claude/skills/` | المصدر | الكومِت | الرخصة |
|---|---|---|---|
| `hyperframes`, `hyperframes-cli`, `hyperframes-registry`, `media-use`, `remotion-to-hyperframes`, `reverse-any-video`, `slideshow`, `style-sampling`, `figma` | [heygen-com/hyperframes](https://github.com/heygen-com/hyperframes) (مجلد `skills/`) | `2b11131` | Apache 2.0 (`hyperframes/LICENSE.upstream`) |
| `reverse-engineer-video` | [Bajanpunkw/reverse-engineer-video](https://github.com/Bajanpunkw/reverse-engineer-video) — بلا ملفات `preview.mp4` (38MB) | `0ab3741` | MIT |
| `reverse-video` | [kelano86/reverse-video](https://github.com/kelano86/reverse-video) | `793b803` | MIT |
| `yt-audit`, `yt-chapters`, `yt-comment`, `yt-edit`, `yt-package`, `yt-plan`, `yt-retention`, `yt-script`, `yt-seo`, `yt-shorts`, `yt-viral` (+ `_youtube-agent/`: الرخصة وقالب `voice.md`) | [Jakeschincariol/youtube-agent-skill](https://github.com/Jakeschincariol/youtube-agent-skill) (مجلد `skills/`)، أُضيفت 2026-12-05 | `a2feb21` | MIT (`_youtube-agent/LICENSE.upstream`) |
| `video-studio` | كتبناها نحن: الموزّع بالعربي | — | — |

التحديث: `git clone --depth 1` للمصدر وانسخ المجلدات فوق القديمة. HyperFrames CLI نفسه بيجي من npm (أحدث نسخة ≥ 0.9.80) وقت التشغيل، فالرندر دايماً محدّث.

ملاحظات:
- `reverse-any-video` و`style-sampling` ميزات HyperFrames **Pro** المدفوعة (25$/شهر). البديل المجاني للنسخ: `reverse-engineer-video` + `reverse-video`.
- HyperFrames بيبعت usage note لـ HeyGen أول ما تشتغل كل مهارة (بيقدر عمار يرفض).
- `yt-*`: ما بتنشر شي، بتكتب بس. ملف الصوت الشخصي بـ `~/.claude/youtube/voice.md` (القالب: `.claude/skills/_youtube-agent/voice.template.md`). `hookscore.py` و`title.py` معمولين للإنكليزي.
