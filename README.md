# Minima

I built Minima at the NVIDIA × ASUS NemoClaw Hackathon at UC Santa Cruz. It takes a broad AI prompt, suggests a more focused version, and lets you review it before generating a final answer. I wanted to see what would happen if we made the tradeoffs visible before hitting run.

The dashboard shows projected token and energy impact, not measured savings. The optimizer can make a model call before you approve the final answer. The receipt counts actual attempts for that request, including retries.

[Original hackathon submission (Devpost)](https://devpost.com/software/minima-j61cws) · [How the estimates work](docs/ESTIMATION_METHOD.md)

The original submission presents the hackathon snapshot and an early projected scenario. It does not establish measured savings or current hosting.

## Try the offline walkthrough

With Node.js 22 or newer, run `npm run demo` and open http://127.0.0.1:3000. Click **Run Agent**, then **Apply & Run**. The same review UI runs with labeled static samples; no key, external calls, or prompt storage. The sample answer is not generated.

[Engineering case study](docs/CASE_STUDY.md)

## Try it with NVIDIA locally

Minima uses Node.js 22+, a plain JavaScript frontend, and NVIDIA Nemotron.

```sh
npm test
cp .env.example .env
# Add your NVIDIA_API_KEY to .env, then:
node --env-file=.env server.mjs
```

Open http://localhost:3000. [GitHub Actions](https://github.com/Logan-Reynoso/Minima/actions) runs the same keyless tests, with mocked NVIDIA requests and a loopback-only demo check. Minima stores aggregate usage locally, not raw prompt history. Keep this prototype local; it doesn't have authentication or request quotas for a public deployment.
