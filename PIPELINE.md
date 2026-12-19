# Pancake Town — daily Short pipeline

One new episode of the Milo / Pancake Town story is made and posted **every day at 1:00 PM US Central**
to the owner's YouTube channel as a **public Short**, **not made for kids**, no owner review.
The owner gave standing permission for this (2026-12-18). Read `EPISODES.md` first: it is the story so far
and the upload log.

## The show
- Vertical 9:16, 1080x1920, smooth bright "Roblox-style" 3D (Three.js, rounded-box avatars, canvas faces).
- Hero: **Milo**, spiky-haired boy, blue star shirt. Town: pastel square, bunting, fountain, Pancake Mountain.
- Each episode: hook in the first second (something hits the camera / a shocking line), fast bouncy cuts every
  1-2 s, a clear mystery, a twist, and a **cliffhanger** ending card ("TO BE CONTINUED... / PART N+1?").
- Captions: bold yellow `#FFE419` Luckiest Guy, thick black outline, ONE word at a time, bouncy pop.
  Milo's lines are white (`milo:1`). SFX words (SPLAT!, SPLOOSH!) as captions too.
- Voice: everyone (narrator AND Milo) is ElevenLabs **"Adam - Dominant, Firm"**, voice_id `pNInz6obpgDQGcFmaJgB`,
  model `eleven_v4`, recorded as ONE take with v4 audio tags in a hyped "Roblox rant" style, then the whole
  video (picture + sound) is sped up **1.3x**. No synthesized music — background music is `music/song_raw.wav`
  (the owner's chosen song, kept at the owner's request), mixed soft and ducked under the voice.
- Length: scene timeline 40-50 s (→ 31-38 s after the 1.3x speed-up).
- Every episode must be a genuinely NEW story beat (new location / problem / reveal). Never re-upload or
  lightly re-skin a previous episode: YouTube refuses monetization for repetitive/mass-produced content.

## Daily steps (repo root)
1. `npm ci` (three + font). Playwright/Chromium are preinstalled: `export NODE_PATH="$(npm root -g)"`.
2. **Episode number & story.** Next number = last in `EPISODES.md` + 1 (`epNN`, two digits). Continue from the
   last cliffhanger. Write ~15-22 short punchy lines (ids `n1a..` narrator, `m1..` Milo).
3. **Scene.** `cp -r episodes/<prev> episodes/epNN` then rewrite `episodes/epNN/scene.js`: reuse the town,
   avatar, face, pancake, caption and camera helpers; write new sets/shots/animation for the new story.
   `renderAt(t)` must be deterministic. Set `DUR`. Keep `window.EVENTS/SHOTS/VO/DUR/READY`.
   Check with stills: `node engine/render.mjs epNN stills 0.5,3,8,...` → look at `work/epNN/still_*.jpg`
   (make a contact sheet with ffmpeg tile and Read it). Fix anything ugly, blocked or spoiling the twist.
4. **Voice** (ElevenLabs connector): `creative_create_flow` (name "Pancake Town epNN voice"), then ONE
   `creative_generate_speech` with model `eleven_v4`, voice `pNInz6obpgDQGcFmaJgB`, generations_count 1, and the
   whole script with tags, e.g. ep01:
   `[excited] [shouting] In this town, it rains PANCAKES. [pause] Every. Single. MORNING! [pause] [dramatically]
   And nobody... [pause] has EVER left. [pause] [angry] [shouting] TODAY... I'm finding out WHY! ...`
   Poll `creative_get_flow_run_status` until complete. Download with curl from **`fallback_download_url`**
   (storage.googleapis.com; elevenlabsusercontent.com and api.elevenlabs.io are blocked here) to
   `episodes/epNN/voice/take.mp3`. Write the status result's word timings (media[].words, tags removed) to
   `voice/words_raw.txt` as `word start end|word start end|...`. Do NOT re-run a generation to retry (it costs
   credits); the free plan has a per-minute limit — wait a minute and poll/try once more.
5. **Cut lines:** write `voice/lines.json` (`[{"id":"n1a","words":[0,2]},...]`, word indices inclusive), run
   `python3 tools/cut_lines.py episodes/epNN/voice`, paste the printed VOW into scene.js, and place each
   `say(id, t0, dur, 'CAPTION WORDS', opts)` so the caption word count equals the spoken word count.
6. **SFX/mix:** edit `episodes/epNN/audio.py` SFX section for the new events (keep the song + ducking block,
   adjust the song fade-out to the end card time).
7. **Build:** `bash tools/make_video.sh epNN 4` (~15-20 min) → `videos/epNN.mp4`. Check duration and a contact
   sheet of the final video before uploading.
8. **Commit & push** episode folder + `videos/epNN.mp4` to `main` (public raw URL is the upload source):
   `https://raw.githubusercontent.com/jack22373727/pancake-town/main/videos/epNN.mp4` (check it returns 200).
9. **Upload** (Windsor.ai connector, connector `youtube`, account `226073`): `youtube_upload_video` with
   `privacy_status: "private"` + `publish_at` = the next 1:00 PM America/Chicago (ISO with offset, e.g.
   `2026-12-20T13:00:00-06:00`) that has no episode yet in EPISODES.md — YouTube flips it to public then.
   `made_for_kids: false`, `category_id: "1"`. Title ≤100 chars, curiosity hook + emoji + `#shorts`
   (e.g. "It Rains Pancakes Every Morning… But NOBODY Can Leave 😳 #shorts"). Description: 1-2 hook lines,
   "Part N of Pancake Town", follow CTA, hashtags `#shorts #roblox #animation #storytime #cartoon`, and
   `Music: "Fallen Down" – Toby Fox`. Tags list similar.
10. Append the episode to `EPISODES.md` (date, publish time, title, video id/URL, one-paragraph story recap,
    the cliffhanger) and push. Clean `work/`.

If any step fails (voice, render, upload), do not post a broken video: log what failed in EPISODES.md
under "Problems", push, and stop.
