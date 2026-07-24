# Security Policy

## Bring Your Own Key (BYOK)
Gringo-Guide is a static web application that requires you to bring your own API key (Anthropic, OpenAI, or Perplexity). 

- **Client-Side Only:** Your API key is stored exclusively in your browser's `localStorage`.
- **No Intermediaries:** When generating a guide, your browser sends the API key directly to the official endpoint of the provider you selected.
- **No Servers, No Logs:** We do not host any backend, proxy, or logging infrastructure. We do not have access to your key or your generation history.

## Your Responsibility
- **Cost Management:** You are solely responsible for any costs incurred by using your API key. (Generating a guide usually uses a few thousand tokens and costs fractions of a cent, but you should set up billing limits in your provider's console).
- **Key Safety:** Never share your API key, commit it to a repository, or paste it into a site you do not trust.
- **Review Code:** Because this is a static site, you can view the entire source code in your browser's Developer Tools or in this repository to verify that keys are only sent to official endpoints (see `src/providers/*.js`).

## Reporting Vulnerabilities
If you discover a security vulnerability (e.g., keys leaking or cross-site scripting risks), please open an issue in this repository.