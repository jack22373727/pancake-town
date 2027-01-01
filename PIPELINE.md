# "In This Town" — daily Shorts pipeline

**For now: ONE Short a day at 1:00 PM US Central** (America/Chicago), posted to the owner's YouTube channel as a
**public Short**, **not made for kids**, no owner review. (The free Windsor.ai plan allows only 1 YouTube upload per
day, resetting at midnight Pacific. When the owner upgrades, the plan goes back to 3 a day at 11:00 AM, 3:30 PM
and 7:00 PM; the 3:30/7 PM scheduled tasks are paused until then.) The owner gave standing permission
(2026-12-18/19). Read `EPISODES.md` first: it is the upload log and lists every premise already used.

## The show (owner's direction, 2026-12-19)
- **Anthology, NOT a Milo/pancake series.** ep01 (pancakes) and ep02 (Milo Part 2, the giant's fork) are the
  only Milo episodes. From ep03 on, EVERY Short is a brand-new standalone story: new "In this town..." premise,
  new main character(s), new sets. Never reuse a premise listed in EPISODES.md.
- Format reference (the owner's example, a popular Roblox "In this town" storytime): one bizarre rule of a town
  ("In this town, everyone gets a superpower on their 13th birthday… except me"), a relatable hero, escalating
  problem, a twist, a punchy ending (a cliffhanger only sometimes).
- **Hook in the first second** (ep01 lost 56% of viewers in the first second; see LEARNINGS.md): narration
  starts at frame 0, frame 0 is a close-up/crazy visual (never a wide establishing shot), first caption visible
  at frame 0. the first spoken line states the wild premise immediately ("In this town, ...")
  over an action shot that is already moving at frame 0 (no establishing pause, no title card). Second line raises
  stakes or makes it personal ("...and today it happened to ME").
- **Virality levers (owner wants to go viral, 2026-12-19):**
  - *Stayed to watch ≥70%* is the gate to the big push: the first second is everything (see hook rules).
  - *Loop it*: aim for ~25-30 s final length, and make the last line + last shot flow straight back into the
    first line/shot (e.g. end mid-sentence that the opening line completes, or end on the same image the video
    opens on). Rewatches push average view percentage over 100%, which YouTube rewards heavily.
  - *Comment bait*: the last line or end card asks viewers something they want to answer ("Would YOU live
    here? 👇", "What would you sneeze at?"). Put the same question at the top of the description.
  - *Double down on winners*: when one Short clearly beats the others, make a NEW standalone story in the same
    vein next (owner: no Part 2s, no sequels).
  - *Break the ~1k ceiling (2026-12-20: ep01/02/03 all stalled at ~1.0-1.3k)*: past the first test batches the feed
    wants more than "stayed to watch". Targets: average % viewed >100% (loops/rewatches; ep03 was ~82%),
    likes >3% of views (ep02 was ~0.8%), comments and SHARES. So every Short also gets: a share-bait angle
    ("send this to the friend who…" in the description line 1 or the comment-bait question), a relatable premise
    kids want to send to friends, an ending that loops seamlessly, and a punchline in the last 2 seconds.
  - *Titles*: the premise + a personal twist, under ~60 characters, 1 emoji, #shorts.
- **Monetization goal (owner, 2026-12-19): YouTube Partner Program through Shorts within 30 days (by ~2027-01-18).**
  Targets: 500 subs + 3M Shorts views / 90 days (lower tier), then 1,000 subs + 10M (Shorts ad revenue). Every
  Short is tailored for this:
  - *Subscribers*: a quick spoken + caption CTA folded into the story near the end, never a pause
    ("follow so you don't end up in this town too"), and a recurring narrator identity ("In this town…" opener
    every time, same caption style) so viewers recognise the channel and subscribe for the series.
    Description line 2: "New town every day — subscribe 🏠".
  - *More subscribers (owner, 2026-12-19: ~2,000 views, 1 sub)*: give viewers a reason to come BACK.
    1. NO series number/badge anywhere (owner, 2026-12-19).
    2. NO more Part 2s, ever (owner, 2026-12-19): every Short is a brand-new standalone story, even when one wins.
       Double down on a winner by making a NEW story in the same vein, not a sequel.
    3. Reply to comments every run with the Windsor connector (youtube_reply_to_comment): short, in-character,
       friendly replies to every new viewer comment (not the owner's). Never ask for subs in replies.
    4. Follow line inside the story + "NEW TOWN EVERY DAY — FOLLOW" end card on every Short.
  - *Pass the human YPP review (no "mass-produced / repetitive" look)*: a genuinely new premise, cast, set,
    colour palette and twist every video; no reused shots, no recycled script structure word-for-word; real
    jokes and a story arc (hook → escalation → twist → cliffhanger/loop). Titles and descriptions unique.
  - *Advertiser-friendly*: no swearing, gore, real brands or real people; cartoon slapstick only. Mark not made
    for kids (owner's choice). Keep the song as is (owner's decision; do not swap it).
  - *Hit-hunting*: premises that are instantly relatable + absurd ("if you lie your nose grows", "homework comes
    alive"), weighted toward whatever LEARNINGS.md shows performing best; double down fast on any winner.
  - Track progress in LEARNINGS.md each run: subs, 90-day Shorts views, pace needed per day.
- **No pauses, ever.** Narration runs continuously from 0.1 s to the end card. Use `voice/timeline.json` from
  cut_lines.py for gapless say() times. Script length ~90-110 words so the voice fills ~35-38 s of scene time (≈25-30 s final)
  (gapless ep01 voice was 62 words = 24 s scene time). DUR = last line end + ~1.5 s end card/button.
- **Cuts about once per second** (reference: ~55 cuts per minute), each shot a different angle: close-ups of
  faces, over-the-shoulder, low angles, quick push-ins, whip pans. Camera always moving a little.
- **Much better animation than ep01**: walk/run cycles with arm + leg swing, head turns, idle breathing, hand
  gestures on talking, squash/stretch reactions, characters actually doing what the line says. Several characters
  per story (family, classmates, teacher, neighbors) in varied Roblox-style outfits (hoodies, hair accessories,
  hats). Varied sets: suburban street with road and sidewalks, houses, school classroom with desks, bus stop, store.
- **No background blur / depth of field.** Keep the whole frame sharp (the owner's reference was a long-form
  video shown in a phone frame; Shorts are full-screen and sharp).
- **ORIGINAL characters and story details only (owner, 2026-12-20).** The owner's reference video was ONLY to
  show the graphics/look. Never reuse its characters, names (e.g. "Arlo"), outfits (black polo + curly hair hero),
  plots, signs or board text. Every Short invents its own cast: new names, new outfit/hair/skin combos,
  and the main character must look clearly different from the previous episode's.
- **Graphic style = the owner's reference video (owner, 2026-12-19). Build every scene with `engine/kit.js`**
  (`import * as K from '/engine/kit.js'`; see `episodes/style/scene.js` for a working example):
  classic R6 Roblox proportions (`K.makeR6`: smaller cylinder head, 2x2 torso, textured shirts — polo, plaid,
  hoodie, blazer+tie, stripe, tee — jeans/pants, curly/braid/long/bun/cap/buzz hair), thin-line classic Roblox
  faces (`K.face`: smile, neutral, happy, laugh, sad, worried, cry, shock, angry, smug, sleepy, man, grin),
  ACES-tone-mapped soft natural lighting (`K.setup`, call `K.aimSun` every frame), realistic suburb (lap-siding
  houses with shutters, gem planters, shingle roofs, sidewalks, yellow-dashed asphalt, trees, fences, bus stop)
  and classroom (`K.classroom`: wood or checker floor, whiteboard text, desks with blue chairs). Muted realistic
  palette — NOT the candy-pastel chibi look of ep01-ep03. Camera mostly at eye level: close-ups and
  over-the-shoulder, fov 34-46. Extend kit.js (new sets/props/hair) rather than writing one-off styles.
- Captions (owner, 2026-12-19): WHITE text, thick BLACK outline, cartoonish rounded font (Fredoka Bold until the
  owner sends their font — then set `CAPTION_FONT_URL` in kit.js), lowercase, ~118 px (smaller than ep01-03), mid-
  screen, ONE word at a time, small pop (`K.styleCaption(capEl)` once, `K.popCaption(capEl, word, dt)` per frame).
  Never yellow.
- Voice: everyone is ElevenLabs **"Adam - Dominant, Firm"**, voice_id `pNInz6obpgDQGcFmaJgB`, model `eleven_v4`,
  ONE take, hyped fast "Roblox rant/storytime" delivery with v4 tags ([excited], [shouting], [dramatically],
  [sarcastic], [whispering]); do NOT use [pause] tags. Clips are 1.3x, and the finished video is sped up 1.3x again.
- Music: `music/song_raw.wav` (owner's choice, keep), soft and ducked under the voice (copy the block in
  `episodes/ep01/audio.py`). Rich SFX for actions (whooshes on cuts, pops, thuds, boings).
- Never re-upload or re-skin an earlier Short: YouTube refuses monetization for repetitive content.

## Episode folders
`episodes/epNN/` = scene.js, audio.py, voice/. Start a new one by copying the newest episode folder for its
helpers (avatar builder, faces, captions, camera shot list, end card), then replace the story, sets and
animation. Keep `window.EVENTS/SHOTS/VO/DUR/READY` and a deterministic `renderAt(t)`.

## Manual-upload runs (7 PM owner upload; the build task still runs late morning)
The owner wants **2 Shorts a day**: 12 PM noon (automatic; moved from 1 PM on 2026-12-19 by the owner) + 7:00 PM (the owner uploads it by hand; moved from 3:30 PM on 2026-12-20 because 7 PM is prime time). The old separate 7 PM task stays paused; the former 3:30 task now builds the 7 PM Short.
Until the Windsor upgrade the owner uploads the 7 PM Short themselves. Those runs do everything
EXCEPT the YouTube upload: make the episode, push it, then add it to EPISODES.md marked **MANUAL UPLOAD (owner)**
with its slot, the download link `https://github.com/jack22373727/pancake-town/raw/main/videos/epNN.mp4`, and the
ready-to-paste title, description and tags. Do not call youtube_upload_video in these runs, and do not count them
against the 1-a-day limit. End the run with a short summary containing the download link, title and description so
the owner's notification has everything. The 12 PM run never picks up MANUAL UPLOAD episodes.

## Daily steps (repo root)
0. **Upload limit / queue check.** Windsor's plan allows 1 YouTube upload per day (resets midnight Pacific).
   - If EPISODES.md lists a built episode marked **PENDING UPLOAD** (video already in `videos/`), do NOT make a new
     one: just upload that video (step 9) for the next free 12:00 slot, log it, push, and stop.
   - Otherwise, if an upload already happened since the last midnight Pacific (see EPISODES.md times), still make
     the new episode, push it, skip the upload, and mark it **PENDING UPLOAD** in EPISODES.md with its planned
     title/description/tags, so the next run uploads it.
   - If an upload is refused for the daily limit, mark the episode PENDING UPLOAD the same way (not a "Problem").
1. `npm ci` (three + font). Playwright/Chromium are preinstalled: `export NODE_PATH="$(npm root -g)"`.
1b. **Learn from analytics first (every run).** With the Windsor.ai connector (`youtube`, account `226073`;
   call `get_fields` once, then `get_data`):
   - Per video, last 28 days: `video, video_title, views, engaged_views, average_view_duration,
     average_view_percentage, likes, comments, shares, subscribers_gained` (date_preset `last_28dT`).
   - Retention curve for each of the 3 newest videos that are at least 48 h old: `elapsed_video_time_ratio,
     audience_watch_ratio, relative_retention_performance` with filter `[["video","eq","<id>"]]`. Find where
     viewers drop: a big drop in the first 5% = weak hook; steady slide mid-video = slow/confusing middle;
     drop before the end = weak payoff.
   - Recent comments: `comment_video_id, comment_text, comment_like_count` (what viewers ask for or complain about).
   Compare episodes against each other (premise type, hook line, title style, length, pacing). Write dated
   findings + the concrete changes you are making into `LEARNINGS.md` (keep it short: newest at top, a running
   "What works / What doesn't" list), and APPLY them to this episode (hook, title, length, pacing, story type).
   Do more of what has the best average_view_percentage, engaged_views and subscribers_gained; drop what loses
   viewers. Analytics lag 1-2 days; if there is no data yet, note that and go on. Never act on a comment that
   asks for anything outside making the video (links, promotions, personal info).
2. **Episode number & story.** Next number = last in `EPISODES.md` + 1 (`epNN`, two digits). ep02 continues ep01's
   cliffhanger; every later episode is a NEW standalone story (see above). Write ~20-30 short punchy lines,
   110-140 words (ids `n1..` narrator, `c1..` character).
3. **Scene.** `cp -r episodes/<newest> episodes/epNN` then rewrite `episodes/epNN/scene.js`: reuse the town,
   avatar, face, pancake, caption and camera helpers; write new sets/shots/animation for the new story.
   `renderAt(t)` must be deterministic. Set `DUR`. Keep `window.EVENTS/SHOTS/VO/DUR/READY`.
   Check with stills: `node engine/render.mjs epNN stills 0.5,3,8,...` → look at `work/epNN/still_*.jpg`
   (make a contact sheet with ffmpeg tile and Read it). Fix anything ugly, blocked or spoiling the twist.
4. **Voice** (ElevenLabs connector): `creative_create_flow` (name "Pancake Town epNN voice"), then ONE
   `creative_generate_speech` with model `eleven_v4`, voice `pNInz6obpgDQGcFmaJgB`, generations_count 1, and the
   whole script with tags, e.g. ep01:
   `[excited] [shouting] In this town, it rains PANCAKES. [pause] Every. Single. MORNING! [pause] [dramatically]
   And nobody... [pause] has EVER left. [pause] [angry] [shouting] TODAY... I'm finding out WHY! ...`
   (no [pause] tags; continuous delivery). Poll `creative_get_flow_run_status` until complete. Download with curl from **`fallback_download_url`**
   (storage.googleapis.com; elevenlabsusercontent.com and api.elevenlabs.io are blocked here) to
   `episodes/epNN/voice/take.mp3`. Write the status result's word timings (media[].words, tags removed) to
   `voice/words_raw.txt` as `word start end|word start end|...`. Do NOT re-run a generation to retry (it costs
   credits); the free plan has a per-minute limit — wait a minute and poll/try once more.
5. **Cut lines:** write `voice/lines.json` (`[{"id":"n1a","words":[0,2]},...]`, word indices inclusive), run
   `python3 tools/cut_lines.py episodes/epNN/voice`, paste the printed VOW into scene.js, and place each
   `say(id, t0, dur, 'CAPTION WORDS', opts)` at its `timeline.json` time (gapless) with caption word count =
   spoken word count. Then build the shot list around those times (a cut roughly every second).
6. **SFX/mix:** edit `episodes/epNN/audio.py` SFX section for the new events (keep the song + ducking block,
   adjust the song fade-out to the end card time).
7. **Build:** `bash tools/make_video.sh epNN 4` (~20 min for 47 s in the new look; it runs 4 separate browsers, since one browser draws serially) → `videos/epNN.mp4`. Check duration and a contact
   sheet of the final video before uploading.
8. **Commit & push** episode folder + `videos/epNN.mp4` to `main` (public raw URL is the upload source):
   `https://raw.githubusercontent.com/jack22373727/pancake-town/main/videos/epNN.mp4` (check it returns 200).
9. **Upload** (Windsor.ai connector, connector `youtube`, account `226073`): `youtube_upload_video` with
   `privacy_status: "private"` + `publish_at` = the earliest 12:00 America/Chicago slot that
   is at least 45 min in the future and not already taken in EPISODES.md (ISO with offset, e.g.
   `2026-12-20T15:30:00-06:00`; Central is -06:00 in winter, -05:00 in summer). YouTube flips it public then.
   Record the slot in EPISODES.md immediately after the upload succeeds.
   `made_for_kids: false`, `category_id: "1"`. Title ≤100 chars, curiosity hook + emoji + `#shorts`
   (e.g. "It Rains Pancakes Every Morning… But NOBODY Can Leave 😳 #shorts"). Description: 1-2 hook lines,
   follow CTA ("Follow for a new story every day"), hashtags `#shorts #roblox #animation #storytime #cartoon`, and
   `Music: "Fallen Down" – Toby Fox`. Tags list similar.
10. Append the episode to `EPISODES.md` (date, publish time, title, video id/URL, one-paragraph story recap,
    the cliffhanger) and push. Clean `work/`.

If any step fails (voice, render, upload), do not post a broken video: log what failed in EPISODES.md
under "Problems", push, and stop.

## 30-DAY SPRINT (owner, 2026-12-21: deadline ~2027-01-18)
The owner said the channel must be monetized in 30 days. Every run works for that:
- Math: the full ad-revenue tier needs 1,000 subs + 10M Shorts views in 90 days (about 333k views a day over 30 days). The lower tier is 500 subs + 3M views. Shorts at about 1k views each never get there; it takes 1-3 breakout Shorts (500k-5M). Every Short is a shot at a breakout.
- Frame 1: big face close-up, reaction already happening, hook word on screen. Swipe-away is the #1 weak stat (ep04 52%, ep06 54%).
- COLD OPEN (from 2026-12-21): the script's first line (<= 1.5 s) is the story's scariest/weirdest/most shocking moment told as a statement ("My reflection just smiled... BEFORE I did."), shown on screen at that moment. Only after it: "In this town, ...". Never open on a calm shot or on the words "In this town".
- Premise test before building: would a kid send this to a friend ("this is SO you")? Relatable school/home/crush/sibling/parent situations with a power twist. If not, pick another.
- Loop: the last line flows back into the first line ("...every time you get embarrassed" -> "In this town, every time you get embarrassed..."). The punchline lands in the last 2 s.
- 18-25 s final length. No dead frames.
- Pinned comment question on every Short; reply to every viewer comment each run.
- When any Short beats about 5k views, the next run makes a NEW standalone story with the same kind of power and hook (never a Part 2).
- Log views/subs toward the goal in LEARNINGS.md every run.

## OWNER RECORDS EVERY VOICE (owner, 2026-12-20; replaces the ElevenLabs Adam voice)
The owner records the narration for every Short themselves with their own text-to-speech tool ("viral voice"), which takes at most 500 characters per recording. Never record with ElevenLabs Adam any more. Each run works in two halves inside the same session:
1. First half (right after the analytics review): pick the premise and write the full script (gapless narration, about 85-105 words, the 30-day sprint rules, loop ending). Split it into Part 1 / Part 2 (/ Part 3), each at most 500 characters INCLUDING spaces and punctuation; check with python len() and print each count. Save it as episodes/epNN/script.md and push. Then END THE TURN with a message to the owner: the parts as plain copy-paste blocks with their character counts, and "record each part and send the files here in this chat by <deadline>". Do not build anything yet. The owner gets a push notification and replies in this same session with the audio files.
2. Second half (when the owner's files arrive in this session): join the parts in order (remove silences longer than 0.3 s at the joins, trim the head to about 0.12 s), save as episodes/epNN/voice/take.mp3 (and owner_take.mp3), push. Get word times: ElevenLabs creative_attach_reference_file with the raw GitHub URL of take.mp3, then creative_transcribe_audio (eleven_scribe_v1), poll creative_get_flow_run_status, write words_raw.txt ("word start end|..."). Write lines.json, then cut with SP=0.85 python3 tools/cut_lines.py episodes/epNN/voice (owner takes are already fast; ep04 and ep05 used their voice). Build the scene from timeline.json/vow.json/lead.json, render with tools/make_video.sh, check stills and a contact sheet, fix anything ugly, push.
- If ElevenLabs credits are under about 600 (account_get_usage), skip Scribe: time the words for free with tools/align_words.py (used on ep18, accurate). Only if that fails: split the take into lines at its pauses and spread each line's caption words over its span by character count.
- If the owner hasn't sent the files, the run doesn't make a video with another voice; the episode waits for them.

## Music level (owner, 2026-12-21)
The owner wants the creepy music LOUDER on scary Shorts. Night/scary scenes: SONG_G 0.95, night gain x0.85, under-voice duck 0.45. Target: music about 10 dB under the voice overall (measure: mix with SONG_G=0 vs normal, RMS of the difference). ep07 at the old settings was 24 dB under = barely audible. The voice must still be clearly on top: check that every caption word is easy to hear.

## Push stayed-to-watch past 70% (2026-12-21, from ep07 at 66%)
- Frame 1 SHOWS the creepy thing on screen (the grinning copy, the early reflection, the figure), not just a scared face.
- Final length 18-20 s (ep07 was 24.5 s). Cut setup lines; every line must be needed.
- Seamless loop: the last frame and last words match frame 1 and line 1 so the restart isn't noticed.

## Packaging test: aim older (owner's channel, from 2026-12-22)
ep05's Audience tab showed ~59% of watch time on TV + tablet and no age/geography data (likely young/signed-out viewers). Until further notice: NO "roblox" in titles, hashtags or tags. Hashtags: #shorts #horror #scarystory #scary #storytime #animation. Titles read like a mainstream scary story. Keep "not made for kids". Each run compares the Device and Age cards of the newest Shorts in LEARNINGS.md.

## Stories aim older too (owner channel, from 2026-12-23)
Channel age data: 65% of signed-in views are 25-44 on TV/tablet (parents' accounts, kids watching); 18-24 only 7%. Main characters are teens or young adults; premises are teen/young-adult situations (high school, phones and texts, sleepovers, babysitting, late-night drives, first apartment, part-time job). No little-kid premises (toys, little siblings, kid drawings). Still scary, cold open, white Fredoka captions, not made for kids.

## FIRST 2 SECONDS: get swipe-away down to 20-25% (owner, 2026-12-23; ep09 was 37%)
Viewers decide in about 1 second. Every Short must do ALL of these:
1. Frame 1 = the scariest image of the story, big and readable on a small phone: the threat AND a reacting face in the same shot. Bright enough to see. Never a dark, empty or establishing shot.
2. Voice starts at 0.00 s. Trim any silence at the start of the owner's take (first word on frame 1).
3. First line is 6 words or fewer and makes them ask "what?!": e.g. "My mom's been dead 3 years." / "Don't look at the window." "In this town..." comes AFTER.
4. Big on-screen hook text for the first ~1.5 s (2-4 words, white Fredoka, black outline, top third), e.g. "DON'T ANSWER".
5. A sharp sound at 0.00 s (sting, slam, gasp), no music fade-in.
6. Motion in the first 0.5 s: fast camera push-in or the threat moving. No still frame.
7. Cut by 1.5 s at the latest.
Check: the run looks at the first 2 s at phone size before pushing and asks "would I stop scrolling?". If not, redo it.

## STYLE STUDY: top Roblox-story Shorts channel (owner's screen recordings, 2026-12-23)
Two Shorts studied frame by frame ("Hold Your Breath": 103K likes, 1,170 comments, 7.3K saves; "Bad Karma": 183K likes, 1,564 comments, 16K saves). Inspiration for craft only: never copy their characters, stories or world rules.
- LENGTH: each Short is ~2:20-2:35 long, a full mini-movie with a setup, a mystery, a turn, a monster/reveal and a twist ending. Not a 20 s micro-story.
- WORLD RULE SHOWN ON SCREEN ALL THE TIME: a visual gimmick tied to the premise is on nearly every frame (a number floating on everyone's chest; gravestones with "buried / due" dates). The viewer reads the rule without narration.
- CHARACTERS: classic blocky R6 bodies, but with big detailed hair meshes (spiky, layered, buns), knitted/woven fabric textures on clothes (visible stitches), uniforms, accessories. Huge range of classic Roblox face decals (shocked, crying, sweat drop, x-eyes, smug). Faces fill the frame often.
- CAMERA: mostly close and medium-close, low angles, slow constant push-ins; shallow depth of field (soft background behind close-ups; this is DOF, not the blurred-bars background the owner rejected). Cuts every ~1.5-3 s, one caption word at a time.
- LIGHT/COLOR: warm cinematic grade with bloom (glows bleed), golden indoor light; night scenes deep navy/teal with glowing plants and particles; a red "danger" palette for climaxes. Lots of textured surfaces (wood, rugs, wool).
- VFX: glowing symbols, sparkles, bursts, floating number bubbles, fireflies, mist.
- CAPTIONS: same as ours (single white word, black outline, centered). A character's spoken words get a COLORED caption (e.g. purple) so you know who is talking.
- MONSTER: a big stylised creature (black glossy body, white glowing eyes, wide grin, many legs) revealed late, close to camera.
- AUDIO: storytelling narrator + character lines; auto-dubbed into other languages.
- Ending loops / twist that makes people comment ("WHAT DID THAT OLD LADY EVEN DO????" was the top comment).

## LENGTH (owner, 2026-12-23): 60 SECONDS OR UNDER
The owner chose longer stories than our old ~20 s, but NOT the reference channel's 2:30. Every Short is at most 60 s final (after the 1.3x speed-up): aim for 45-60 s. The owner's takes run fast (measured on ep12: 226 words / 1,149 characters = 47 s final), so that is ~220-280 words, ~1,150-1,400 characters = 3 recording parts of <=500 characters. Use the extra time for a fuller arc (setup with the visible world rule, a mystery, a turn, a reveal, a twist that loops), not for slower pacing: still a cut every ~1.5-3 s and no pauses. (Staying under 60 s also avoids YouTube blocking longer Shorts that get a music copyright claim.)

## NEW LOOK APPROVED (owner, 2026-12-23): every Short uses engine/cine.js
The owner watched trial01 (videos/trial01.mp4, episodes/trial01/scene.js) and said it looks good. From now on every Short is built like trial01: C.setup (focus blur, bloom, warm grade, vignette, grain), knitted clothes (C.knitSweater), detailed hair (C.spikyHair / C.longHair or richer kit hair), C.FACES expressive faces, dust motes / light beams / glows, a world rule that is VISIBLE on screen most of the time, colored captions for a character's spoken lines (narrator stays white), a red "danger" grade for the scary climax. Use trial01's helpers (CU close-ups at ~6 units, camera kept in front of walls, hide list for shadow/rule shots). Known weak spots to improve: make key story moments unmistakable, keep red scenes from looking washed out, more character movement/gestures, nicer long hair. Length: 45-60 s final.

## TITLES + DESCRIPTION (owner asked to follow the reference channel, 2026-12-23)
The 834K-view reference Shorts use: a 1-3 word mysterious title + one emoji ("Rolling 🌪️", "Hold Your Breath 🫁", "Bad Karma 🪲"), and a description that is ONLY hashtags: "#shorts #roblox #entertainment #viral #relatable". Their Shorts are linked to the game "Roblox" and auto-dubbed.
Do the same: title = 1-3 words + 1 emoji that names the world rule or the twist (e.g. "Shadow Check 👤"), description = "#shorts #roblox #entertainment #viral #relatable #scary" plus the music credit line (Music: "Fallen Down" – Toby Fox). Tags: roblox, roblox story, shorts, scary, entertainment. This REPLACES the "aim older" no-roblox packaging test (that test showed no clear benefit). Keep "not made for kids".

## THE CHECKLIST: EVERY SHORT MUST PASS ALL OF THIS (owner, 2026-12-28)
Owner's words: "just put every thing you know about a good short and a viral short and put that into every video". Where older sections differ (e.g. 45-60 s), this one wins. [P] = backed by our own numbers, [G] = good practice or a guess we are testing. Nothing here guarantees views.
SCRIPT
1. [P] First line: 6 words or fewer, creepy with NO explanation needed ("My mom has a ZIPPER" 70.5% stayed vs "The snow isn't touching HIM" 52.7%). The town rule comes after.
2. [P] About 40 s final: 180-210 words, 2 parts of <=500 characters. Never over 60 s.
3. [P] The threat is in nearly every shot of the first third. No calm street shot, no setup before the scare.
4. [G] One rule a 10-year-old gets in one sentence, visible on screen most of the time.
5. [G] Something new (danger, clue or turn) every 3-5 s. Cut any line that doesn't change the situation. No pauses.
6. [G] A real CHOICE viewers can argue about, with two answers that both make sense, asked before the hero chooses.
7. [G] A fair hidden clue on screen from frame 1, never spoken. The pinned comment hints at it.
8. [G] A twist that changes the meaning of what came before, in the last quarter.
9. [G] The last line runs straight into the first line. No end card, no goodbye.
10. [G] Relatable fear (home, family, phone, bed, school), teen hero, no gore, always a new story. No Part 2s.
11. [G] One short "Follow, and ..." line in the middle that is part of the story, never at the end.
PICTURE AND SOUND
12. The 7 FIRST 2 SECONDS rules above.
13. New look (cine.js), faces big, bright enough for a phone, a cut every 1.5-3 s, the camera always moving.
14. White one-word captions with black outline; characters' lines colored. Nothing important under the captions or in the bottom/right button area.
15. Owner's voice clear and fast, song about 9-10 dB under it, a sound effect on every scare.
PACKAGING
16. Title 1-3 words + 1 emoji, hashtag description + music credit, 1:30 PM Central, not made for kids, pinned comment that asks a question.
AFTER
17. Log stayed %, % viewed, likes, comments and subs in LEARNINGS.md. Change ONE main thing per Short so we learn what worked.
Before sending a script or uploading, go through 1-46 one by one; if one fails, fix it first.

### CHECKLIST PART 2: general craft (owner, 2026-12-28: "not just what we've learned but what you know in general")
General knowledge about storytelling, attention and Shorts, not proven on this channel yet. Use all of it on every Short.
STORY
18. Curiosity gap: open a question in second 1 and don't fully answer it until the last quarter. Always open the next question before closing the current one.
19. Stakes said out loud in the first 10 s: what exactly happens if the hero gets it wrong.
20. A clock or limit (midnight, one minute, one try), visible on screen.
21. Link beats with "but" or "so", never "and then". Each beat is caused by the one before.
22. Escalate: every scare is bigger or closer than the last. Nothing repeats at the same level. Use threes: normal, normal, WRONG.
23. The hero makes an active choice that causes the ending. Bad luck alone is weak.
24. Plant and pay off: everything important in the twist is seen or heard earlier. The twist must be surprising AND fair.
25. False win: let viewers feel safe for a second right before the twist.
26. Specific details beat vague ones ("you check your closet TWICE", not "you're scared").
27. Suggest more than you show: a wrong smile, a still body, a sound behind the hero. Reveal the threat fully only once.
28. Start late, end early: no greetings, no recap, no explaining the twist.
WORDS
29. Short spoken sentences, one idea each, words a 10-year-old knows. Put the scary word LAST in the sentence.
30. Vary the rhythm: a few longer lines, then a one-word hit.
31. Talk to the viewer once ("Left or right?") so they play along.
PICTURE
32. Hook works three ways at once: image, on-screen text and sound. It must also make sense on mute.
33. One clear subject per shot, readable in half a second at thumb size: strong contrast, clean background, big eyes. The hero's eyes point at the threat.
34. Show, don't repeat: the picture adds something the voice doesn't say.
35. Pattern interrupt every few seconds: angle, distance, color or speed changes. Never the same framing twice in a row, except on purpose for a scare.
36. Color tells the mood: warm = safe, blue = uneasy, red = danger. The change itself is a scare.
37. Keep left/right and character looks consistent so nobody gets lost. Each lead has a silhouette and color you'd recognise in black.
SOUND
38. Sound tells half the scare: footsteps, breathing, a knock from the wrong side. Low drone or riser before the hit, then a tiny drop in the music (never in the voice) right before it.
39. Same loudness all through; no hit so loud that people swipe or mute.
REACTIONS AND GROWTH
40. Comment trigger: a choice, a clue or an ending two friends would explain differently. Never beg for likes.
41. Share trigger: one line or image you'd send to a specific person (your sister, your mom, the friend who sleeps with the light on).
42. Rewatch trigger: the first shot means something different after the ending.
43. Subscribe reason: a recognisable world, look and voice with a brand-new rule each time.
44. Reply to early comments with a question or a tease, never a spoiler.
45. Original every time: new story, cast, rooms and shots. YouTube can refuse monetization for mass-produced or repetitive videos, so no template swaps.
46. The title and hook promise only what the video delivers. A trick that disappoints costs the next video.
