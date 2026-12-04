/**
 * Se ejecuta antes de cada commit, solo sobre los archivos en stage.
 * El typecheck completo queda para el CI porque es más lento.
 */
export default {
  // ESLint con la config de apps/web, solo para archivos de la app
  "apps/web/**/*.{ts,tsx,js,mjs}": (files) =>
    `pnpm --filter web exec eslint --fix --max-warnings=0 ${files.map((f) => `"${f}"`).join(" ")}`,
  // Prettier para todo lo que sepa formatear
  "*": "prettier --write --ignore-unknown",
};
