# Welcome to your Lovable project

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Open your project in the [Lovable editor](https://lovable.dev) and keep building.

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: connect the project to GitHub and every change made in Lovable is committed straight to your repository.
- **Full ownership**: this code is yours. Push to your repository and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```

## Contact form email

The contact form sends enquiries server-side through Resend to `avandhisravi@gmail.com`. Configure these server-only environment variables for local development and deployment:

- `RESEND_API_KEY` — your Resend API key
- `EMAIL_FROM` — a sender address verified with Resend

Set these in the server process environment before starting the app locally. In production, add them as server-side environment variables or secrets in the hosting provider. Do not expose the API key with a `VITE_` variable prefix.

## Built with

- TanStack Start
- TypeScript
- React
- Tailwind CSS
