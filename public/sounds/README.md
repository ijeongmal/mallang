# Mallangi Custom Sounds Directory

Place your custom audio files here for each emotion!
Vite will serve these files directly from the root path `/sounds/<filename>`.

## Expected Filenames & Formats:
- **Default/Squish (기본 누르기)**: `default.mp3`
- **Sad (슬픔)**: `sad.m4a`
- **Angry (화남)**: `angry.mp3`
- **Anxious (불안)**: `anxious.mp3`
- **Happy (행복)**: `happy.mp3`

Make sure the file extensions (.mp3, .m4a) match these names exactly. If code needs different file extensions, they can be configured inside `src/utils/audio.ts`.
