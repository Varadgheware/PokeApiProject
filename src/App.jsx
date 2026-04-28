import React from "react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Heart, Search, Sparkles, UsersRound } from "lucide-react";
import { usePokemonBrowser } from "./hooks/usePokemonBrowser";
import { useLocalStorage } from "./hooks/useLocalStorage";
import { TYPE_COLORS } from "./lib/constants";
import HeroParticles from "./components/HeroParticles";
import CommandPalette from "./components/CommandPalette";
import TypeOrbs from "./components/TypeOrbs";
import PokemonGrid from "./components/PokemonGrid";
import DetailView from "./components/DetailView";
import Vault from "./components/Vault";
import PokeballSpinner from "./components/PokeballSpinner";

export default function App() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedTypes, setSelectedTypes] = useState([]);
  const [filteredPage, setFilteredPage] = useState(0);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [activePokemon, setActivePokemon] = useState(null);
  const [view, setView] = useState("dex");
  const [lastType, setLastType] = useState("electric");
  const [favorites, setFavorites] = useLocalStorage("hyperdex-favorites", []);
  const sentinelRef = useRef(null);

  const browser = usePokemonBrowser({ searchTerm, selectedTypes, filteredPage });

  const favoriteSet = useMemo(() => new Set(favorites.map((item) => item.name)), [favorites]);
  const primaryColor = TYPE_COLORS[lastType] || TYPE_COLORS.electric;

  const toggleType = useCallback((type) => {
    setFilteredPage(0);
    setSelectedTypes((current) =>
      current.includes(type) ? current.filter((item) => item !== type) : [...current, type]
    );
  }, []);

  const toggleFavorite = useCallback(
    (pokemon) => {
      setFavorites((current) => {
        const exists = current.some((item) => item.name === pokemon.name);
        if (exists) return current.filter((item) => item.name !== pokemon.name);
        return [
          ...current,
          {
            id: pokemon.id,
            name: pokemon.name,
            displayName: pokemon.displayName,
            image: pokemon.image,
            sprite: pokemon.sprite,
            types: pokemon.types,
            stats: pokemon.stats,
            abilities: pokemon.abilities,
            height: pokemon.height,
            weight: pokemon.weight,
            baseExperience: pokemon.baseExperience,
            cries: pokemon.cries
          }
        ];
      });
    },
    [setFavorites]
  );

  const openDetails = (pokemon) => {
    setLastType(pokemon.types[0]);
    setActivePokemon(pokemon);
  };

  useEffect(() => {
    const onKeyDown = (event) => {
      const isCommandK = (event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k";
      if (isCommandK) {
        event.preventDefault();
        setPaletteOpen((open) => !open);
      }
      if (event.key === "Escape") {
        setPaletteOpen(false);
        setActivePokemon(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    if (!sentinelRef.current || browser.hasFilters) return undefined;
    const node = sentinelRef.current;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && browser.hasNextPage && !browser.isFetching) {
          browser.fetchNextPage();
        }
      },
      { rootMargin: "420px" }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [browser]);

  const pageLabel = browser.hasFilters
    ? `${Math.min(filteredPage + 1, browser.totalFilteredPages)} / ${browser.totalFilteredPages}`
    : `${browser.pokemon.length} discovered`;

  return (
    <main className={`app biome biome-${lastType}`} style={{ "--accent": primaryColor }}>
      <HeroParticles activeType={lastType} />

      <section className="hero">
        <div className="hero__copy">
          <span className="eyebrow">
            <Sparkles size={16} /> HyperDex field terminal
          </span>
          <h1>Pokedex Lite with a cinematic research UI.</h1>
          <p>
            Search, filter, favorite, and inspect Pokemon through a WebGL-backed,
            animated interface that still keeps the assignment requirements clean.
          </p>
        </div>
        <div className="hero__actions">
          <button className="command-trigger" onClick={() => setPaletteOpen(true)}>
            <Search size={18} />
            <span>Search Pokemon</span>
            <kbd>Ctrl K</kbd>
          </button>
          <button
            className={`pill-button ${view === "vault" ? "is-active" : ""}`}
            onClick={() => setView((current) => (current === "dex" ? "vault" : "dex"))}
          >
            <UsersRound size={18} />
            <span>{view === "dex" ? "Open Vault" : "Back to Dex"}</span>
            <strong>{favorites.length}</strong>
          </button>
        </div>
      </section>

      <section className="control-band">
        <TypeOrbs
          types={browser.types}
          selectedTypes={selectedTypes}
          onToggle={toggleType}
        />
        <div className="status-strip">
          <span>{browser.count.toLocaleString()} matches</span>
          <span>{pageLabel}</span>
          {searchTerm && (
            <button className="text-button" onClick={() => setSearchTerm("")}>
              Clear search: {searchTerm}
            </button>
          )}
          {selectedTypes.length > 0 && (
            <button className="text-button" onClick={() => setSelectedTypes([])}>
              Clear types
            </button>
          )}
        </div>
      </section>

      <AnimatePresence mode="wait">
        {view === "vault" ? (
          <Vault
            key="vault"
            favorites={favorites}
            onOpen={openDetails}
            onFavorite={toggleFavorite}
          />
        ) : (
          <motion.section
            key="dex"
            className="dex-panel"
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
          >
            {browser.isLoading && <PokeballSpinner label="Materializing Pokemon" />}
            {browser.isError && (
              <div className="empty-state">
                <Heart size={32} />
                <h2>Signal interrupted</h2>
                <p>{browser.error?.message || "The Pokemon feed could not be loaded."}</p>
              </div>
            )}
            {!browser.isLoading && !browser.isError && browser.pokemon.length === 0 && (
              <div className="empty-state">
                <Search size={32} />
                <h2>No Pokemon matched</h2>
                <p>Try another name or loosen the active type orbs.</p>
              </div>
            )}
            <PokemonGrid
              pokemon={browser.pokemon}
              favorites={favoriteSet}
              onOpen={openDetails}
              onFavorite={toggleFavorite}
            />

            <div className="pagination-bar">
              <button
                className="pill-button"
                disabled={!browser.hasFilters || filteredPage === 0}
                onClick={() => setFilteredPage((page) => Math.max(0, page - 1))}
              >
                Previous
              </button>
              <span>{pageLabel}</span>
              <button
                className="pill-button"
                disabled={!browser.hasNextPage || browser.isFetching}
                onClick={() =>
                  browser.hasFilters
                    ? setFilteredPage((page) => page + 1)
                    : browser.fetchNextPage()
                }
              >
                {browser.isFetching ? "Loading" : "Next"}
              </button>
            </div>
            <div ref={sentinelRef} className="scroll-sentinel" />
          </motion.section>
        )}
      </AnimatePresence>

      <CommandPalette
        open={paletteOpen}
        options={browser.commandOptions}
        onClose={() => setPaletteOpen(false)}
        onSearch={(value) => {
          setFilteredPage(0);
          setSearchTerm(value);
          setPaletteOpen(false);
          setView("dex");
        }}
      />

      <AnimatePresence>
        {activePokemon && (
          <DetailView
            pokemon={activePokemon}
            isFavorite={favoriteSet.has(activePokemon.name)}
            onFavorite={() => toggleFavorite(activePokemon)}
            onClose={() => setActivePokemon(null)}
          />
        )}
      </AnimatePresence>
    </main>
  );
}
