import { PAGE_SIZE, POKE_LIMIT } from "./constants";

const API = "https://pokeapi.co/api/v2";
const CACHE_PREFIX = "hyperdex-cache:";
const CACHE_TTL = 1000 * 60 * 60 * 24 * 7;

const titleCase = (value = "") =>
  value
    .split("-")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");

const getCached = (key) => {
  try {
    const raw = localStorage.getItem(CACHE_PREFIX + key);
    if (!raw) return null;
    const cached = JSON.parse(raw);
    if (Date.now() - cached.savedAt > CACHE_TTL) return null;
    return cached.value;
  } catch {
    return null;
  }
};

const setCached = (key, value) => {
  try {
    localStorage.setItem(
      CACHE_PREFIX + key,
      JSON.stringify({ savedAt: Date.now(), value })
    );
  } catch {
    // Storage can fail in private windows; the app should still work.
  }
};

export const apiGet = async (pathOrUrl) => {
  const url = pathOrUrl.startsWith("http") ? pathOrUrl : `${API}${pathOrUrl}`;
  const key = encodeURIComponent(url);
  const cached = getCached(key);
  if (cached) return cached;

  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`PokeAPI request failed: ${response.status}`);
  }

  const data = await response.json();
  setCached(key, data);
  return data;
};

const compactPokemon = (pokemon) => {
  const art =
    pokemon.sprites?.other?.["official-artwork"]?.front_default ||
    pokemon.sprites?.other?.home?.front_default ||
    pokemon.sprites?.front_default;

  return {
    id: pokemon.id,
    name: pokemon.name,
    displayName: titleCase(pokemon.name),
    image: art,
    sprite: pokemon.sprites?.front_default,
    types: pokemon.types.map((entry) => entry.type.name),
    stats: pokemon.stats.map((entry) => ({
      name: entry.stat.name,
      label: entry.stat.name,
      value: entry.base_stat
    })),
    abilities: pokemon.abilities.map((entry) => ({
      name: entry.ability.name,
      displayName: titleCase(entry.ability.name),
      hidden: entry.is_hidden
    })),
    height: pokemon.height,
    weight: pokemon.weight,
    baseExperience: pokemon.base_experience,
    cries: pokemon.cries || {},
    raw: pokemon
  };
};

export const fetchPokemonDetail = async (nameOrUrl) => {
  const data = await apiGet(nameOrUrl.startsWith("http") ? nameOrUrl : `/pokemon/${nameOrUrl}`);
  return compactPokemon(data);
};

export const fetchPokemonPage = async ({ pageParam = 0 }) => {
  const list = await apiGet(`/pokemon?limit=${PAGE_SIZE}&offset=${pageParam}`);
  const details = await Promise.all(
    list.results.map((result) => fetchPokemonDetail(result.url))
  );

  return {
    pokemon: details,
    nextOffset: list.next ? pageParam + PAGE_SIZE : undefined,
    count: list.count
  };
};

export const fetchPokemonIndex = async () => {
  const list = await apiGet(`/pokemon?limit=${POKE_LIMIT}&offset=0`);
  return list.results.map((pokemon, index) => ({
    ...pokemon,
    id: index + 1,
    displayName: titleCase(pokemon.name)
  }));
};

export const fetchTypes = async () => {
  const list = await apiGet("/type");
  return list.results.map((type) => type.name).filter((type) => type !== "shadow");
};

export const fetchTypeMembers = async (types) => {
  if (!types.length) return new Map();
  const entries = await Promise.all(
    types.map(async (type) => {
      const data = await apiGet(`/type/${type}`);
      return [type, new Set(data.pokemon.map((entry) => entry.pokemon.name))];
    })
  );
  return new Map(entries);
};

export const fetchTypeRelations = async (types) => {
  const responses = await Promise.all(types.map((type) => apiGet(`/type/${type}`)));
  const empty = { double: new Set(), half: new Set(), zero: new Set() };

  responses.forEach((typeData) => {
    typeData.damage_relations.double_damage_from.forEach((item) => empty.double.add(item.name));
    typeData.damage_relations.half_damage_from.forEach((item) => empty.half.add(item.name));
    typeData.damage_relations.no_damage_from.forEach((item) => empty.zero.add(item.name));
  });

  return {
    double: Array.from(empty.double),
    half: Array.from(empty.half).filter((type) => !empty.double.has(type)),
    zero: Array.from(empty.zero)
  };
};

const flattenEvolution = (chain) => {
  const result = [];
  const walk = (node, depth = 0) => {
    result.push({ name: node.species.name, displayName: titleCase(node.species.name), depth });
    node.evolves_to.forEach((next) => walk(next, depth + 1));
  };
  walk(chain);
  return result;
};

export const fetchSpeciesBundle = async (pokemonName) => {
  const species = await apiGet(`/pokemon-species/${pokemonName}`);
  const flavor =
    species.flavor_text_entries.find((entry) => entry.language.name === "en")?.flavor_text ||
    "No field notes available.";
  const cleanedFlavor = flavor.replace(/\f/g, " ").replace(/\s+/g, " ");
  const evolution = await apiGet(species.evolution_chain.url);

  return {
    flavor: cleanedFlavor,
    genus: species.genera.find((entry) => entry.language.name === "en")?.genus || "Pokemon",
    habitat: species.habitat?.name ? titleCase(species.habitat.name) : "Unknown",
    color: species.color?.name || "unknown",
    evolution: flattenEvolution(evolution.chain)
  };
};

export { titleCase };
