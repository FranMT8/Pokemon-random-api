# Pokemon Random API

API propia de consulta de Pokémon (1–1025), preparada para Cloudflare Workers.

## Endpoints

- `GET /pokemon/random` — Pokémon aleatorio.
- `GET /pokemon/random?generation=1` — aleatorio de una generación (1–9).
- `GET /pokemon/25` — Pokémon por número.
- `GET /pokemon/generation/1` — listado de una generación.
- `GET /pokemon` — catálogo completo.
- `GET /health` — estado y número de registros cargados.

## Preparación de datos

El flujo de GitHub Actions descarga los JSON públicos del repositorio oficial `PokeAPI/api-data`, crea `public/pokemon.json` y lo guarda en este repositorio. La API en ejecución consulta ese archivo estático: no llama a `pokeapi.co`.

## Despliegue en Cloudflare

1. Crea una cuenta gratuita en Cloudflare.
2. En Workers & Pages crea un Worker llamado `pokemon-random-api`.
3. Sube este proyecto mediante Wrangler (más adelante te guiaré paso a paso).
4. La configuración de `wrangler.toml` define `public/` como carpeta de recursos estáticos.

## Datos e imágenes

Los datos se generan a partir del repositorio estático oficial de PokéAPI. Las imágenes se sirven desde las URL de sprites incluidas en esos datos. PokéAPI indica que sus datos estáticos están en `PokeAPI/api-data`; revisa su licencia y atribución antes de redistribuirlos.
