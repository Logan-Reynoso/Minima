# Minima

I built Minima at the NVIDIA × ASUS NemoClaw Hackathon at UC Santa Cruz. It takes a broad AI prompt, suggests a more focused version, and lets you review it before generating a final answer. I wanted to see what would happen if we made the tradeoffs visible before hitting run.

The dashboard shows projected token and energy impact, not measured savings. The optimizer can make a model call before you approve the final answer. The receipt counts actual attempts for that request, including retries.

[Hackathon demo](https://devpost.com/software/minima-j61cws) · [How the estimates work](docs/ESTIMATION_METHOD.md)

## Try it locally

Minima uses Node.js 22+, a plain JavaScript frontend, and NVIDIA Nemotron.

```sh
npm test
cp .env.example .env
# Add your NVIDIA_API_KEY to .env, then:
node --env-file=.env server.mjs
```

Open http://localhost:3000. Tests mock NVIDIA and disk writes, so they don't need an API key or make network requests. Minima stores aggregate usage locally, not raw prompt history. Keep this prototype local; it doesn't have authentication or request quotas for a public deployment.
