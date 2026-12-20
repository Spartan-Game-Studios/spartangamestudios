import type { Game } from './types';

/**
 * Studio software: the tools we build for our own games and sell alongside
 * them. Same shape as a game entry (`genre` reads as the category) so it
 * shares the catalogue card and detail page; it lists under /software.
 */
export const software: Game[] = [
  {
    slug: 'vpuppet',
    title: 'VPuppet',
    tagline: 'Webcam motion capture for VTubers and indie game developers.',
    pitch:
      'VPuppet drives a VRM avatar live from an ordinary webcam: all 52 ARKit face shapes, the body, hands and every finger. Add an iPhone or SlimeVR trackers when you want more. Stream it as a virtual camera or over VMC, or record a take and export it as animation on your own game character.',
    genre: 'VTuber and motion capture app',
    status: 'released',
    visibility: 'public',
    platforms: ['Windows', 'macOS', 'Linux'],
    stores: [
      {
        store: 'steam',
        url: 'https://store.steampowered.com/app/5540350/',
        label: 'Buy on Steam',
      },
    ],
    docsUrl: 'https://vpuppet.spartangamestudios.com',
    keyArt: {
      src: '/software/vpuppet/key-art.jpg',
      alt: 'The VPuppet logo beside an old television, where an avatar hangs from red puppet strings.',
    },
    features: [
      'Face, body and finger tracking from the webcam you already own',
      'iPhone face tracking through VPuppet Link, and SlimeVR or any VMC device for the body',
      'Model Doctor and creator guides to turn game characters into working VRM avatars',
      'A mocap studio: record takes, bake them, retarget to any humanoid rig and export GLB',
      'A virtual camera for Zoom, Discord and OBS, plus VMC output to other avatar apps',
    ],
    price: '$19.99, with a free 100-hour demo on Steam',
  },
];
