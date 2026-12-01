/**
 * The background music and its credits (ticket 095). Types and constants only: src/audio plays the tracks (section S) and src/ui shows
 * the credits on the main menu (section U).
 *
 * Josh, 1 Dec 2026, choosing from assets/candidates/music-ambient-space.md: "Ambient Space (Magic Eyes): free, but you must credit the
 * composer (CC BY 4.0)... This one. And credit the composer in the main menu at the bottom on the right. Add a link to the site."
 * Then, the same day: "I'm going to add this artist as well: https://florianstracker.itch.io/orbit-free-ambient-video-game-music"
 *
 * The files themselves are src/audio's (`src/audio/music/<id>.mp3`), with the licence note beside them (src/audio/music/CREDITS.md).
 */

/** One artist's line in the credit. */
export interface MusicCredit {
  /** The work, shown in quotes: a track title or a pack name. */
  readonly work: string;
  /** The composer, as the credit names them. */
  readonly author: string;
  /** Where the work's name links. */
  readonly url: string;
  /** The licence, when the credit must name it: its short name (the link's text) and where it links. Absent: no licence shown. */
  readonly licence?: { readonly name: string; readonly url: string };
}

/** The credits, in the order shown (top to bottom). */
export const MUSIC_CREDITS: readonly MusicCredit[] = [
  {
    // CC BY 4.0: the credit must name the licence. The link is the composer's SoundCloud (Josh, 1 Dec 2026, on a card: "SoundCloud").
    work: "Ambient Space",
    author: "Noles",
    url: "https://soundcloud.com/nolesound",
    licence: { name: "CC BY 4.0", url: "https://creativecommons.org/licenses/by/4.0/" },
  },
  {
    // Orbit's licence asks for no credit; Josh credits him anyway ("add this artist as well"). The link is the pack's page.
    work: "Orbit",
    author: "Florian Stracker",
    url: "https://florianstracker.itch.io/orbit-free-ambient-video-game-music",
  },
];

/** Every track in the playlist. Each id is a file `src/audio/music/<id>.mp3`. */
export const MUSIC_TRACKS = ["ambient-space", "orbit-jupiter", "orbit-saturn", "orbit-uranus", "orbit-neptune"] as const;
export type MusicTrackId = (typeof MUSIC_TRACKS)[number];

/** How the music is played. Levels are dB before the master gain, so mute and the Volume slider apply to the music as to every sound. */
export const MUSIC = {
  /** The music's level under the cues. The sound builder may tune it by ear (from -24 to -12) and says the value in its reply. */
  gainDb: -18,
  /** The fade-in when the music starts, and the fade-out when it stops (seconds). */
  fadeIn_s: 3,
  fadeOut_s: 2,
  /** Each track overlaps the next by this much, one fading out as the other fades in, so there is never a gap (seconds). */
  crossfade_s: 4,
} as const;
