# Episodes (upload log + premises used)

Slot: 12:00 America/Chicago (was 13:00 until 2026-12-19), one Short a day (free Windsor plan = 1 upload/day; 3 a day after the owner upgrades). ep01-ep02 = Milo/Pancake Town; ep03+ = new standalone stories.

| ep | publish (Central) | premise | YouTube id |
|---|---|---|---|
| ep01 | 2026-12-19 (posted right away) | it rains pancakes; town is a giant's breakfast | UwlOn5MELX4 |
| ep02 | 2026-12-19 13:00 (auto, uploaded 2026-12-19 00:15 Pacific) | Milo Part 2: the giant's fork, syrup, Waffle Town | 7WBFI7xjeR8 |
| ep03 | 2026-12-19 15:30 (MANUAL UPLOAD by owner) | if you sneeze you teleport; Sneezy Zoe wins Field Day; coach ends up on the moon | (owner uploads) |

## NEXT UP (owner wants this one to GO VIRAL) — plan for 2026-12-20, 12:00 PM automatic upload
This is the first Short in the reference look (engine/kit.js) with the monetization rules. Use this premise and
script (tweak wording only if timing needs it). It is built on what worked: ep02 hit 58% stayed once the feed
found Roblox-storytime viewers; school + crush + "everyone is staring at me" is that audience's core.
- **ep04 = "In this town, every time you LIE… you SHRINK."** Hero: Arlo (black polo w/ star, curly brown hair,
  light skin) — same look as kit test. School + suburb sets from kit.js.
- **Frame 0 (hook):** extreme close-up of Arlo's face, `shock`, already ankle-high on top of his desk next to a
  GIANT eraser and pencil (scale him 0.25), camera low and pushing in; first caption word on screen at frame 0.
- **VOICE IS ALREADY DONE — the owner recorded it themselves ("the viral voice"). Do NOT generate speech with
  ElevenLabs for ep04** (saves credits). Files in `episodes/ep04/voice/`: `owner_take.mp3` (= `take.mp3`),
  `words_raw.txt` (word timings from ElevenLabs Scribe), `lines.json` (l01-l12), and the cut clips
  `l01.wav`…`l12.wav` + `vow.json`, `lead.json`, `timeline.json`, made with `SP=0.85 python3 tools/cut_lines.py
  episodes/ep04/voice` (the owner's take is already fast, so clips are slowed to 0.85 and the normal 1.3x
  whole-video speed-up gives ~1.1x final ≈ Adam's old pace). Don't re-run cut_lines with the default SP.
  Use `timeline.json` for say() start times; scene voice ends ≈ 28.7 s scene time (≈ 22 s final) + end card.
- **Recorded script (captions must match these words exactly; caps = emphasis):**
  l01 In this town, every time you lie… you SHRINK, · l02 and I'm the WORST liar in school. ·
  l03 "Did you do your homework?" "Yep." Two inches gone. · l04 "Is that your lunch money?" "Totally." Now I'm
  pencil-sized. · l05 Then my crush asked… "Do you like me?" · l06 I panicked. I said "NOPE." · l07 Now I live in
  her pencil case. · l08 Then the principal asked the WHOLE school: "Who broke the trophy?" · l09 Everyone pointed
  at me, · l10 so I told the truth · l11 and grew so big I went through the ROOF. · l12 Follow, because in this
  town, every time you lie… (l12 loops into l01)
- **Escalation every ~3-5 s:** homework (small shrink) → lunch money (pencil-size, sitting in the pencil tray)
  → crush (Maya, long hair, blazer; giant face looming over tiny Arlo) → inside the pencil case (zipper
  closing, dark) → principal in hallway/gym in front of whole school, 9+ kids all pointing down → truth → Arlo
  grows huge, head bursting through the school roof, kids' faces looking up (`shock`), end.
- **Shrink/grow FX:** scale tweens with a squash pop, "whoop" SFX down-pitch on shrink, up-pitch on grow,
  white flash on the roof burst + debris boxes. Each shrink shows a quick ruler/height compare.
- **Title:** "If You Lie, You SHRINK… So I Lied to My Crush 😳 #shorts"
- **Description line 1:** "What would YOU lie about? 👇"  line 2: "New town every day — subscribe 🏠"
  then 3-4 hashtags: #roblox #robloxstory #storytime #shorts
- **Pinned-comment text for the owner** (Windsor can't pin): "would you survive in this town? 😭"
- Remove this section once ep04 is uploaded.

## ep01 — "It Rains Pancakes Every Morning… But NOBODY Can Leave 😳"
- Published: 2026-12-19 (uploaded public immediately, before the daily schedule started)
- YouTube: https://www.youtube.com/watch?v=UwlOn5MELX4 (id UwlOn5MELX4)
- Story: In Pancake Town it rains pancakes every single morning, and nobody has ever left. Milo wakes up
  (pancakes splatting on his window) and decides TODAY he finds out why. Neighbors catch pancakes with
  umbrellas like it's normal. Milo notices they all fall from the SAME cloud. He slips in syrup, slides
  across the square into the fountain, then climbs Pancake Mountain higher than anyone ever had.
  At the peak: "No. WAY." — the town is on a giant PLATE on a picnic table; a GIANT with a fork and pan
  is eating it. "This town was never a town. It was BREAKFAST." The fork plunges down.
- Cliffhanger: the giant's fork is coming down at Milo and the town. "TO BE CONTINUED... PART 2?"

## ep02 — "The Giant's Fork Froze ONE INCH Above Him… (Part 2) 😱"
- Scheduled: 2026-12-19 13:00 Central (uploaded by the setup session after the Windsor daily reset)
- YouTube: https://www.youtube.com/watch?v=7WBFI7xjeR8 (id 7WBFI7xjeR8)

## ep03 — "If You Sneeze, You TELEPORT… And I'm Allergic to EVERYTHING 🤧" — MANUAL UPLOAD (owner)
- Slot: **2026-12-19 15:30 Central** (owner uploads it by hand; not made for kids; public Short)
- Download: https://github.com/jack22373727/pancake-town/raw/main/videos/ep03.mp4 (30.6 s, 1080x1920)
- Title: `If You Sneeze, You TELEPORT… And I'm Allergic to EVERYTHING 🤧 #shorts`
- Description:
  ```
  In this town, if you sneeze, you TELEPORT. Sneezy Zoe is allergic to everything… and today is the Field Day race. 🤧🏃‍♀️
  Follow for a new story every day!
  #shorts #roblox #animation #storytime #cartoon
  Music: "Fallen Down" – Toby Fox
  ```
- Tags: shorts, roblox, animation, storytime, cartoon, roblox story, in this town, sneeze, teleport, funny animation
- Story: In this town, if you sneeze, you teleport, and Zoe is allergic to everything. A cat: ACHOO, into the
  mayor's pool. Pepper at the hot dog cart: ACHOO, onto the roof of the school bus; the kids at the bus stop call
  her Sneezy Zoe. Field Day race, golden sneaker for the winner, and the coach puts flowers on the starting line.
  Ready, set, ACHOO: wrong way, into the lake; everyone laughs. Then she notices she always lands where her nose
  points. She aims her nose at the finish line, sniffs a lily: ACHOO, FIRST PLACE, golden sneaker. Ending: the
  coach sneezes while looking at the moon. He's still up there. (End card: "BLESS YOU!")
- No cliffhanger (punchy ending). New sets: suburban street with sidewalks, hot dog cart, bus stop, school bus,
  mayor's pool + mansion, school field with track, lake with duck, the moon.

## Problems
