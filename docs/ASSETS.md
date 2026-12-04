# Assets

The site ships **zero downloaded 3D models**. The motorcycle, rider, road,
gantries, lamps, barriers and scenery are procedural geometry built in
`src/scene/**`, styled after Road Rash-era low-poly with modern lighting.
This keeps the bundle small, avoids licence/trademark questions and lets the
whole site deploy as static files.

## Upgrade path (optional)

If you later want a higher-fidelity bike or rider, these were verified as
free to use with attribution (CC-BY 4.0). All require a free Sketchfab
account to download; none are fetchable from a script.

| Asset | Author | Notes |
|---|---|---|
| Free Concept Sport Bike | 3DHorse | Generic (unbranded), ~590k faces – decimate to ≤150k and Draco-compress |
| SPY-HYPERSPORT | Amvall.Vall | Generic fictional hypersport, ~260k faces |
| SuperGP v1 | SuperBiker | ~54k faces, MotoGP-style livery (recolour to matte black) |
| Rider ("Game Ready Biker Model") | syedabbas0815 | Rigged biker with helmet, ~14.5k faces |
| Black-Racer (Textured, Rigged) | 3dworldz | Black racing suit + helmet, ~9k faces |

Avoid: VTX_car models (CC-BY-NC), models described as game rips, and
ShapeNet exports (non-commercial research licence).

To swap a model in, keep the component interface: replace the body of
`src/scene/rider/Motorcycle.tsx` with a `useGLTF` loader and expose the two
wheel groups through the same `WheelHandles` ref so spin animation keeps
working. Add an attribution line to the contact panel.

## Textures / HDRI (CC0, direct download, if ever needed)

- Poly Haven asphalt: `https://dl.polyhaven.org/file/ph-assets/Textures/jpg/2k/asphalt_pit_lane/asphalt_pit_lane_diff_2k.jpg` (+ `_nor_gl`, `_rough`, `_ao`)
- ambientCG road with markings: `https://ambientcg.com/get?file=Road007_1K-JPG.zip`
- Poly Haven night HDRI: `https://dl.polyhaven.org/file/ph-assets/HDRIs/hdr/1k/dikhololo_night_1k.hdr`
- Poly Haven dusk HDRI: `https://dl.polyhaven.org/file/ph-assets/HDRIs/hdr/1k/aarfontein_dusk_1k.hdr`

The current road is a procedural shader (`src/scene/world/roadShader.ts`),
so none of these are required.

## Resume

Place your PDF at `public/resume/NK-Resume.pdf` (path configurable in
`src/data/profile.ts`). The repository ships without one on purpose.
