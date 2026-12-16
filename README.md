# Minima

I built Minima at the NVIDIA × ASUS NemoClaw Hackathon to try one simple idea: show me the rewritten prompt before I ask for a full answer.

## Try it without a key

From this repo, with Node 22 or newer:

~~~sh
npm run demo
~~~

Open http://127.0.0.1:3000. Click **Run Agent**, compare the original and proposed prompts, then click **Apply & Run**. The offline walkthrough uses labeled samples. It doesn't call NVIDIA or save your prompt.

## What I was testing

Could you make the tradeoff visible before hitting Run? The dashboard shows **estimated** token and energy impact, not measured savings. In live mode, the optimizer can call a model before you approve the final answer. The receipt counts attempts for that request, including retries.

[Hackathon submission](https://devpost.com/software/minima-j61cws) · [How the estimates work](docs/ESTIMATION_METHOD.md) · [Engineering notes](docs/CASE_STUDY.md)

## Run tests or try live mode

~~~sh
npm test
~~~

The tests mock the NVIDIA calls and check the offline flow on loopback. To try live mode, copy .env.example to .env, set NVIDIA_API_KEY locally, and run:

~~~sh
node --env-file=.env server.mjs
~~~

Live mode can listen beyond loopback. Run it only on a trusted machine and network; the prototype has no auth or quotas. The old hackathon deployment isn't a current hosted demo.
