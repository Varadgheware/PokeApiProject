import { motion } from "framer-motion";
import PokemonCard from "./PokemonCard";

export default function PokemonGrid({ pokemon, favorites, onOpen, onFavorite }) {
  return (
    <motion.div className="pokemon-grid" layout>
      {pokemon.map((item, index) => (
        <PokemonCard
          key={item.name}
          pokemon={item}
          index={index}
          isFavorite={favorites.has(item.name)}
          onOpen={() => onOpen(item)}
          onFavorite={() => onFavorite(item)}
        />
      ))}
    </motion.div>
  );
}
