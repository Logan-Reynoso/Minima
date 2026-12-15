# Minima: what happens before Run?

Logan built Minima independently for the NVIDIA × ASUS NemoClaw Hackathon at UC Santa Cruz. The original Node and vanilla JavaScript prototype used a Nemotron rewrite, a rules-based fallback, and a review screen that could defer final answer generation for broad prompts. The [original Devpost submission](https://devpost.com/software/minima-j61cws) records a hackathon deployment on NVIDIA Brev, not a currently available hosted service. Its headline savings figure describes an early projection, not a measurement.

A review gate is not a promise of zero inference: live preflight can already spend up to two optimizer attempts. The receipt now separates optimizer attempts from answer attempts and counts failed attempts as attempts. These are per HTTP request, not totals across a two-step interaction. The energy numbers remain heuristic comparisons; they are not measured electricity use, billed tokens, quality comparisons, or verified savings.

The portfolio pass added a keyless walkthrough through the original interface, regression coverage for approval, retry and fallback, and removal of stored raw prompt history. The local demo uses a labeled fixed example and fixture text rather than making provider calls. The Node tests cover the live-mode request workflow with mocked I/O and the offline walkthrough over loopback, with the same checks configured in GitHub Actions. If publishing a hosted version later, add authentication, quotas, request limits, and timeouts first.

Next evaluation: compare output quality against a fixed prompt set, collect provider token metadata for every attempt, and calibrate the energy estimate before claiming savings.
