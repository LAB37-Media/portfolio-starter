# Phase Studio

The demo uses four sets. *Coil* is a loop of 144 orange and black rings. *Tide* follows a mirrored sphere through six tilted hoops. *Kiln* and *Arcade* use the same blue material for the tall vase and the ball.

[![Gallery, homepage and rate card on three phones](../docs/phones.png)](../docs/phones.png)

## Render the sets

The site already includes the finished images and films. To change the camera, lighting or geometry, edit [studio.py](studio.py). Run the following commands from the repository root with Blender 5.2 on your path.

```sh
blender -b --factory-startup --python-exit-code 1 --python art/studio.py
```

This renders four small previews in `art/renders/`. The following commands render the 36 full-size stills and two sequences of 120 frames each.

```sh
blender -b --factory-startup --python-exit-code 1 --python art/studio.py -- --stills
blender -b --factory-startup --python-exit-code 1 --python art/studio.py -- --motion
```

The JPEGs in `art/renders/still/` use the filenames in [src/assets/work](../src/assets/work). Copy the ones you want to replace. The first shot of *Coil* also supplies [the social cover](../public/cover.jpg).

## Encode the films

With FFmpeg installed, run this from the repository root. Files stay in `art/renders/` until you copy them into [public/video](../public/video).

```sh
cd art/renders
for film in coil tide; do
  ffmpeg -framerate 24 -i "$film/%03d.jpg" -c:v libx264 -pix_fmt yuv420p -crf 20 -movflags +faststart "$film.mp4"
  ffmpeg -framerate 24 -i "$film/%03d.jpg" -vf scale=544:306 -c:v libx264 -pix_fmt yuv420p -crf 25 -movflags +faststart "$film-loop.mp4"
done
printf "file 'coil.mp4'\nfile 'tide.mp4'\n" > reel.txt
ffmpeg -f concat -i reel.txt -c copy -movflags +faststart reel.mp4
cd ../..
```

## Rebuild the mockups

Run `pnpm exec playwright install chromium` once. Then run `pnpm build` and `pnpm preview`. In a second terminal at the project root, run

```sh
node art/mockups.mjs
```

If the preview is on a different port, pass its local URL as the first argument. [Playwright](mockups.mjs) captures the actual pages with reduced motion enabled. The [device frames](stage.css) surround the screenshots. The script replaces the three PNG files in `docs/`.
