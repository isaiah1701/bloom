# Bloom mobile frontend

- Keep UI code in Expo Router screens and reusable components; business rules go in src/domain and remain independently testable.
- Use TypeScript strict mode, React Native accessibility labels and mobile-first layouts.
- Match the established sage-green, baby-pink and cream visual language.
- Never send journal, faith or financial goal context to the AI backend without the relevant explicit opt-in.
- Install SDK-compatible dependencies using Expo tooling. Consult the SDK 58 Expo documentation for new native APIs.
- Run npm run typecheck, npm test, and npm run export before merging changes.
- Never commit .env files, API keys, personal activity, or native build outputs.
