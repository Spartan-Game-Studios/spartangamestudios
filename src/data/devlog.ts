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
];

// Posts published from the studio are appended to src/content/devlog.json and
// merged here — so shipping a devlog entry is a data change (the services/publisher
// devlog adapter opens that PR), with no edit to the hand-authored list above.
// Starts as [] and is statically imported (resolveJsonModule), so it always types.
export const devlog: DevlogPost[] = [...authored, ...(publishedPosts as DevlogPost[])];
