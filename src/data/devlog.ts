import type { DevlogPost } from './types';
import publishedPosts from '../content/devlog.json';

/**
 * Devlogs live here first and are syndicated outward — the site owns the
 * archive and the SEO; socials are distribution for it, not the home.
 *
 * The MVP renders `body` as plain paragraphs. When posts outgrow that, swap
 * this array for MDX without changing any page component.
 */
const authored: DevlogPost[] = [
  {
    slug: 'why-we-sell-games-the-old-way',
    title: 'Why we sell games the old way',
    date: '2026-08-06',
    summary:
      'One purchase, no storefront in the middle of the fun. The reasoning behind the studio’s monetization stance, written down so we can be held to it.',
    tags: ['studio', 'monetization'],
    visibility: 'public',
    body: [
      'Every game this studio ships will be sold once. You pay, you own it, and nothing inside the game will ever ask you for money again. That is the whole model, and writing it down publicly is the point — it is easy to hold a principle until the quarter it costs something.',
      'The run-based games we build are a good fit for it. A survivors-like is complete the day it ships: the loop, the roster, the upgrade pool, the reason to start a fifteenth run. Nothing about that design needs a currency shop bolted to the side, and every game that bolted one on got worse for it.',
      'Free updates are not generosity, they are the deal. Bug fixes, balance passes, quality-of-life, and the content that finishes what we sold you are all free for as long as we support the game. If we ever charge again it will be for an expansion that adds on top of a game already complete — a real roster, real weapons, a real stage — never for something that should have been a patch.',
      'The line is simple enough to check us against: fixing or completing what we sold you is free, extending it may cost. When it is close, it is free.',
    ],
  },
  {
    slug: 'chasing-infrared-eye-tracking-with-a-webcam',
    title: 'Chasing infrared eye tracking with a webcam',
    date: '2026-12-19',
    summary:
      'We cut our webcam gaze tracker’s error from 11% of the screen to about 4% in an afternoon of experiments, then proved why this recording can’t go further. What worked, what didn’t, and how we kept ourselves honest.',
    tags: ['accessibility', 'eye-tracking', 'research'],
    visibility: 'public',
    body: [
      'Alongside the games, we are building Gaze Control: a desktop app that lets you move between windows by looking at them. Look at an app and it slides into the centre of the screen; the rest wait in strips around the edges. It is meant for people who find a mouse hard to use, and it only works if the tracker is accurate enough to tell which window you are looking at. Dedicated eye trackers do that with infrared light and a special camera. We want it to work with the ordinary webcam already sitting on top of your monitor.',
      'So we set ourselves a target: get a regular webcam close to what an infrared tracker manages. Infrared trackers are typically accurate to about one degree, which at a normal desk distance is roughly 2% of the screen width. Our tracker, as shipped, was at 11%.',
      'The first rule was to measure before changing anything. We built a small bench that records a session and scores it. You calibrate on 9 dots, then look at 16 fresh dots the model has never seen, then shift in your chair and look at 12 more, then turn your head toward 5, and finally follow a dot that drifts around the screen for 20 seconds. The video stays on the machine that recorded it; only the scores ever leave it. The score is the typical distance between where you looked and where the tracker thought you looked, as a percentage of the screen’s width. Because every experiment runs against the same recording, a number either goes down or it doesn’t.',
      'Breaking the 11% apart told us where to dig. Left and right was already decent. Up and down was the problem: when you look from the top of a screen to the bottom, your iris moves only about a fifth as far as it does from side to side, and in our recording the iris was only about 14 pixels across. A one-pixel wobble was a meaningful slice of the whole range.',
      'The biggest single win came from looking at the eye more carefully. The face tracker we use, MediaPipe, gives a handful of iris points from a downscaled image. We went back to the full-resolution frame and fitted a circle to the edge of the iris ourselves, using only the left and right sides of the edge, because the eyelids cover the top and bottom. We then tried a second fitter: a classic method from iris recognition, Daugman’s operator, which searches for the circle whose edge has the sharpest dark-to-light step. One was better side to side, the other up and down, so we kept both. On its own that took the vertical error from about 6% to about 4%.',
      'The eyelid turned out to be a signal rather than just an obstacle. When you look down your upper lid follows the eye down, and when you look up it lifts. Adding how open the eye is as an input sharpened the vertical estimate further.',
      'Then we started challenging the model’s assumptions, and most of the remaining gains came from that. The first assumption was that knowing exactly where your head is in space would help. It hurt badly. Within a session you hold your head almost still, so the model learned enormous weights for tiny movements, and the moment you shifted in your chair it threw the cursor right off the screen. Keeping only which way the head is pointing, and dropping where it is, fixed that.',
      'The second assumption was that the 9 calibration dots represent how you will sit afterwards. They didn’t. During calibration our tester leaned about 12 cm closer for the top row and turned their head toward each dot; afterwards they sat back and moved only their eyes. Training on the drifting dot as well, which covers the screen continuously in a more natural posture, closed much of that gap.',
      'With those pieces, a flexible model (kernel ridge regression, which learns a smooth curve rather than a straight line) brought the error on the 16 unseen dots to 4.0%, down from 11%. A version that switches between two models depending on how far your head is from where it was during calibration held up best overall: 4.2% on the unseen dots, 6.1% after the posture change, and 7.4% with deliberate head turns.',
      'Just as useful is the list of things that didn’t work. Infrared trackers work by shining a light and tracking its reflection on the cornea against the pupil, and we hoped a monitor or room lamp would give us that reflection for free. The reflections are there, but there are often two of them and they move around, which made them worse than the iris alone. A physical 3D model of the eyeball, tracing a ray from the eye to the screen, needed head position to be measured far more precisely than a webcam allows. Using rigid points on the face as a reference instead of the eye corners failed because a flat image cannot undo a head turn. Averaging several models together changed nothing, and neither did learning from the user’s confirmed glances as they went. Adding the raw pixels of the eye helped after posture changes but hurt everywhere else.',
      'Several of those failures pointed the same way. The leftover error was not random jitter that averaging could remove. It was a different, fixed offset at each dot, unrelated from one dot to the next.',
      'That raised the real question: is the limit our model, or the recording? We tested it directly. We pretended we had a perfect calibration taken in the same posture: 15 of the 16 unseen dots, plus everything else, then asked the model about the dot it hadn’t seen. Even then it missed by 4.7 to 5.1%. A model trained and scored on all 16 dots at once gets down to about 1%, but only by memorising dots it has already seen. So with this recording, about 4% is the floor, and 4.0% is already at it.',
      'That is a useful place to land, because it says what to change next, and it isn’t the maths. It is light and pixels. More light on the face and recording at 1080p instead of 720p roughly doubles the size of the iris in the image. A small lamp beside the camera gives each eye one steady reflection, the way the light on an infrared tracker does, which is the trick we couldn’t pull off with stray reflections. And a calibration taken the way you actually sit, with more dots, the guided head movements and the drifting dot, removes the mismatch that cost us the most.',
      'A few lessons we are keeping, for this and for anything else we build. Score one fixed recording, so every idea gets the same test. Split the error apart before trying to fix it. Treat the model’s assumptions as things to test, not things to tune around. And when a number stops moving, find out whether you have hit the method’s limit or the data’s, because those need very different next steps. Ours is the data’s, so the next session will be a better recording. We will write up what it shows.',
    ],
  },
  {
    slug: 'vpuppet-motion-capture-for-the-rest-of-us',
    title: 'VPuppet: motion capture for the rest of us',
    date: '2026-12-19',
    summary:
      'We built VPuppet because the avatar apps we tried wouldn’t take the characters we’d made for our own game. Eight weeks later it’s a webcam VTuber app on its way to being a mocap studio for indie budgets. What it does, how well it tracks, and where it’s going.',
    tags: ['vpuppet', 'motion-capture', 'tools'],
    visibility: 'public',
    body: [
      'VPuppet started because we wanted to perform as our own characters, and the avatar software we tried wouldn’t let us.',
      '## Why we built it',
      'We spent a long time building the Morrígan and the rest of the cast of Death Gods: Morrigan. When we wanted to bring those models to life on camera, we tried the VTuber and avatar apps people already use. Our models didn’t fit them. VRM tools expect models made a certain way: a VRoid-style export, a T-pose, a particular set of face shapes and spring bones. A character built for a game doesn’t arrive like that, and the apps gave us little help bridging the gap.',
      'We weren’t the only ones. Before setting a direction, we read years of Steam reviews, forum threads and GitHub issues for the popular webcam VTuber apps. Three complaints came up again and again: “free” apps that turn out to have paywalls, watermarks and subscriptions; models that won’t load, or load wrong; and no Mac or Linux version. So we built the tool we wanted: one that meets your model where it is, runs on the computer you already have, and doesn’t charge you every month.',
      '## The goal: a mocap studio on indie hardware',
      'Our end goal is a full motion capture suite, built from hardware an indie game developer already owns or can afford. Professional mocap means suits, camera volumes and software that together cost thousands of dollars. Most small studios animate by hand or do without.',
      'VPuppet starts with the cheapest sensor there is, an ordinary webcam, for the face, upper body and hands. On top of that it takes the capture devices indie budgets can stretch to: an iPhone with Face ID for finer face tracking, through our companion app VPuppet Link, and SlimeVR trackers, or any other device that speaks the open VMC protocol, for the body and legs. You choose which device drives each body part.',
      'What you capture doesn’t have to stay in VPuppet. You can record a take and export it as animation on your own character, for Blender, Godot, Unity or Unreal. That’s the part that turns a VTuber app into a mocap tool.',
      '## How we built it',
      'VPuppet went from first commit to a mocap studio in about eight weeks. Work started on 27 October 2026, and the app has 189 commits as of this post. We made a few decisions early and kept them. It’s MIT licensed: the Steam version costs money, but the source is free. It’s a desktop app on every OS, built with Tauri 2, a Rust core with a web front end, packaged for macOS, Windows and Linux from the same code.',
      'The solver is our own. Google’s MediaPipe finds the face, body and hands in the webcam image; turning those points into believable bone rotations is VPuppet’s code. Elbows bend as hinges and never backwards. Depth is rebuilt from bone lengths, because MediaPipe’s depth guesses are its noisiest output. Arms that leave the frame ease back to idle instead of snapping.',
      'We measure rather than guess. We render test footage from VRM models with known poses, track it, and compare the result with the truth. Hand detection, gesture accuracy, joint error and lag are all measured before and after each change. And we respect the model’s licence: every VRM carries its author’s terms, and VPuppet shows them in plain language, but never refuses to load a model.',
      'The first version, on 27 October, already had webcam tracking, VMC output, a virtual camera, cloth physics, 3D scenes and a model library. The next day brought a hand search of its own, gesture recognition and a rebuilt arm solver. By 31 October it had its name, a docs site, a Steam demo, four languages, VMC input from SlimeVR and phone apps, and a server that AI agents can drive. Mid-November added starter avatars and a tested route from Daz 3D Genesis 9 to a perfect-sync VRM. At the end of November came VPuppet Link for iPhone, recorded takes, and the mocap studio. December added the face to mocap export and a round of Linux release work.',
      '## What VPuppet does today',
      'Today VPuppet loads a VRM avatar, version 0.x or 1.0, and drives it live. From a webcam it tracks all 52 ARKit face shapes plus head pose and gaze. Models with ARKit-named shapes, known as perfect-sync models, get each value one to one; other models get the standard VRM expressions worked out from the same data. It tracks the spine, shoulders, arms and every finger bone, and seven hand gestures (fist, open palm, point, peace, thumbs up, OK and rock) can trigger expressions and emotes. SlimeVR, mocopi, iPhone face apps or any other VMC sender can take over the body parts you choose while the webcam keeps the rest.',
      'Getting a model in is where we started, so it gets real attention. Imported models appear in a library as cards that show their face coverage, physics chains, size and licence. Model Doctor fixes common export problems, such as ARKit shapes spelled eyeBlink_L instead of eyeBlinkLeft, and saves a fixed copy. The docs walk you from VRoid Studio, Daz 3D Genesis 9 and MetaHuman to a working VRM; the Daz route was run end to end, and its scripts are published.',
      'For performing, a cloth solver links skirts, capes and hair into panels and fits colliders to the body, so cloth doesn’t splay into strands or pass through legs. There are built-in idles and emotes, and your own FBX or glTF clips can be retargeted onto your model and layered over live tracking. Keyboard, gamepad and gesture hotkeys trigger them, and your microphone can move the mouth when the face isn’t tracked. You can perform in one of six built-in lit scenes, or your own glTF scene and HDR sky.',
      'Getting it out is the other half. VPuppet shows up as a webcam in Zoom, Meet, Discord and OBS. It sends tracking over VMC to VSeeFace, Warudo, VNyan and other apps, on the same computer or across the network. The mocap studio records takes, bakes them into animation, applies them to any humanoid rig and exports a GLB; Mixamo, Unreal Mannequin, Unity, Daz Genesis 8 and 9, Rigify and VRM rigs are mapped automatically, and the face exports too, as ARKit shape animation. An optional local MCP server, off by default, lets AI coding agents such as Claude Code and Cursor inspect your model while you build it, take screenshots, test expressions and run mocap exports. The app is translated into English, Spanish, Russian and Simplified Chinese.',
      '## Where it stands now',
      'VPuppet is at version 0.1.0 and on sale on Steam, where it launched on 1 December 2026. It costs $19.99, and the free demo has every feature for 100 hours. When the demo ends, your model library still opens, and buying the full app picks up the same library. The source stays MIT whichever version you use.',
      'Webcam tracking works, and we measure it. Across our three test models, on rendered test footage, hands are found in 57% to 86% of frames that have a hand in view, and gestures are recognised correctly 83% to 98% of the time. The body tracks at about 30 frames a second, and end-to-end lag is 140 to 320 milliseconds.',
      'We’d rather tell you the weak spots than have you find them on stream. Hands are the weakest tracker: crossed arms and hands in front of the face are often lost. Big costumes confuse the body tracker, because wide sleeves and capes hide the elbow, so raised arms can come out lower than they are. The webcam doesn’t move legs; they play an idle or an emote, full-body capture needs trackers such as SlimeVR, and hip position from trackers isn’t applied yet. Some parts haven’t met real hardware: we tested SlimeVR support with emulated trackers, not physical ones, and the Linux virtual camera has run on only one machine so far. The macOS virtual camera needs a signed build, and the Steam builds are signed and update themselves.',
      '## Where it’s going',
      'With the Steam launch done, the work is closing the gap between a VTuber app and a mocap studio, roughly in this order, as a direction rather than a dated promise. First, prove it on real hardware, with physical SlimeVR trackers and the virtual cameras on more machines. Then full body, not just upper body: applying hip position from trackers so sitting, crouching and stepping land properly in the recording, which is what makes a webcam plus a handful of SlimeVR trackers a full-body capture rig. Then better hands, starting with crossed arms and hands near the face. And a smoother route from game character to performer, with more guides and Model Doctor fixes, so a model made for a game, like ours for Death Gods: Morrigan, needs less hand work to become a VRM.',
      'The aim stays the same throughout. A small studio should be able to act out a scene with a webcam, a phone and a few trackers, and drop the result onto its game characters the same day.',
      '## Try it',
      'VPuppet and its free demo are on Steam at store.steampowered.com/app/5540350. The user guide, including the creator guides and a walkthrough of the mocap studio, is at vpuppet.spartangamestudios.com. If you try VPuppet with a model other apps rejected, we want to hear how it went.',
      'Correction, 20 December 2026: an earlier version of this post said VPuppet was getting ready for Steam. It has been on sale there since 1 December.',
    ],
  },
];

// Posts published from the studio are appended to src/content/devlog.json and
// merged here — so shipping a devlog entry is a data change (the services/publisher
// devlog adapter opens that PR), with no edit to the hand-authored list above.
// Starts as [] and is statically imported (resolveJsonModule), so it always types.
export const devlog: DevlogPost[] = [...authored, ...(publishedPosts as DevlogPost[])];
