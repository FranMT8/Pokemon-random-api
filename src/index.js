const MAX_ID = 1025;

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "access-control-allow-origin": "*",
      "cache-control": "public, max-age=60"
    }
  });
}

function generationRange(generation) {
  const ranges = {
    1: [1, 151], 2: [152, 251], 3: [252, 386],
    4: [387, 493], 5: [494, 649], 6: [650, 721],
    7: [722, 809], 8: [810, 905], 9: [906, 1025]
  };
  return ranges[generation] || null;
}

async function loadPokemon(env) {
  const response = await env.ASSETS.fetch(new Request("https://assets.local/pokemon.json"));
  if (!response.ok) throw new Error("No se encuentra public/pokemon.json. Ejecuta primero el flujo Build Pokémon data.");
  return response.json();
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const path = url.pathname.replace(/\/+$/, "") || "/";

    if (request.method === "OPTIONS") {
      return new Response(null, {
        headers: {
          "access-control-allow-origin": "*",
          "access-control-allow-methods": "GET, OPTIONS",
          "access-control-allow-headers": "content-type"
        }
      });
    }

    try {
      if (path === "/health") {
        const data = await loadPokemon(env);
        return json({ ok: true, count: data.length, maxId: MAX_ID });
      }

      const data = await loadPokemon(env);

      if (path === "/pokemon") return json(data);

      if (path === "/pokemon/random") {
        const gen = Number(url.searchParams.get("generation"));
        let pool = data;
        if (url.searchParams.has("generation")) {
          const range = generationRange(gen);
          if (!range) return json({ error: "generation debe estar entre 1 y 9" }, 400);
          pool = data.filter(p => p.id >= range[0] && p.id <= range[1]);
        }
        return json(pool[Math.floor(Math.random() * pool.length)]);
      }

      const generationMatch = path.match(/^\/pokemon\/generation\/([1-9])$/);
      if (generationMatch) {
        const range = generationRange(Number(generationMatch[1]));
        return json(data.filter(p => p.id >= range[0] && p.id <= range[1]));
      }

      const pokemonMatch = path.match(/^\/pokemon\/(\d+)$/);
      if (pokemonMatch) {
        const id = Number(pokemonMatch[1]);
        const pokemon = data.find(p => p.id === id);
        return pokemon ? json(pokemon) : json({ error: "Pokémon no encontrado" }, 404);
      }

      return json({
        name: "Pokemon Random API",
        endpoints: [
          "/pokemon/random",
          "/pokemon/random?generation=1",
          "/pokemon/25",
          "/pokemon/generation/1",
          "/pokemon",
          "/health"
        ]
      });
    } catch (error) {
      return json({ error: error.message || "Error interno" }, 500);
    }
  }
};
