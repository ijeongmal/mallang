# Mallangi Custom Sounds Directory

Place your custom audio files here for each emotion!
Vite will serve these files directly from the root path `/sounds/<filename>`.

## Expected Filenames & Formats:
- **Default/Squish (기본 누르기)**: `default.m4a`
- **Sad (슬픔)**: `sad.m4a`
- **Angry (화남)**: `angry.m4a`
- **Anxious (불안)**: `anxious.m4a`
- **Happy (행복)**: `happy.m4a`
- **Wax Coating shattered ASMR (왁스 코팅)**: `wax.m4a`
- **Mallangi Bubble pop ASMR (말랑 버블)**: `bubble.m4a`

Make sure the file extensions (`.m4a` or `.mp3` depending on configuration) match these names exactly. If code needs different file extensions, they can be configured inside `src/utils/audio.ts`.
