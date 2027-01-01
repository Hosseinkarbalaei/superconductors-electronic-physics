# Superconductivity | When Matter Becomes Coherent

![Original conceptual project cover](docs/media/project-poster.svg)

*Original conceptual cover; actual application screenshots appear below.*

[![Scientific checks](https://github.com/Hosseinkarbalaei/superconductors-electronic-physics/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/Hosseinkarbalaei/superconductors-electronic-physics/actions/workflows/ci.yml)

[فارسی](README.fa.md) · Independent educational project by **Hosseinkarbalaei**.

[**Download the complete offline presentation**](https://github.com/Hosseinkarbalaei/superconductors-electronic-physics/releases/download/v0.1.0/Superconductivity-Public-Offline.zip) · [Editable full source ZIP](https://github.com/Hosseinkarbalaei/superconductors-electronic-physics/releases/download/v0.1.0/Superconductivity-Public-Source.zip)

This independent electronic physics presentation explores resistance, Meissner screening, BCS pairing, vortices, criticality, materials, recent high-pressure and nickelate research, and superconducting engineering and electronics.

## Open it
Download the offline ZIP, extract it, and open `index.html` in Chrome or Edge. The presentation works offline and includes a separate Persian landscape presenter script. No account, installation, server or internet connection is required for the deck. Linked sources require internet.

- 69 slides and 70 referenced sources; 22 interactive 3D models, six model-driven virtual-lab stations, 22 parameter sweeps, four original silent films (172 s total).
- Historical evidence, idealized quantitative models and published measured data are labeled separately.
- Space/arrow keys navigate, with interactive focus, zoom, video controls and fullscreen. Reduced-motion controls are available.

![Actual interactive Meissner-effect slide](docs/media/meissner.jpg)
![Actual virtual laboratory](docs/media/mission.jpg)

## Build
The lightweight Git tree contains original software and documentation; use the full source ZIP for all assets and an exact complete build. Extract the archive, run `npm ci --prefix deps`, make `node_modules` point to `deps/node_modules` (symlink on Unix or directory junction on Windows), run `python build.py`, and rename/copy `Superconductivity-Quantum-Matter.html` to `index.html`. Use `node deps/speaker-pdf.mjs` to regenerate the presenter PDF. See [architecture](docs/ARCHITECTURE.md), [QA](docs/QA.md) and [asset rights](docs/ASSET-LICENSES.md).

Run independent tests: `node tests/models.mjs`, `python python/reference-check.py` (NumPy) and compile `cpp-verify/sc_reference.cpp` with C++17. Models are educational, not material or equipment qualifications.

MIT applies to original software code only. Text, original visuals and films, third-party media and fonts have separate rights; see [license scope](LICENSE-SCOPE.md).
