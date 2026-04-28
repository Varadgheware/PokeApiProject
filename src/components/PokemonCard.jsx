import Tilt from "react-parallax-tilt";
import { motion } from "framer-motion";
import { Heart } from "lucide-react";
import { TYPE_COLORS } from "../lib/constants";

export default function PokemonCard({ pokemon, index, isFavorite, onOpen, onFavorite }) {
  const colorA = TYPE_COLORS[pokemon.types[0]] || TYPE_COLORS.unknown;
  const colorB = TYPE_COLORS[pokemon.types[1]] || "#ffffff";

  return (
    <motion.article
      className="pokemon-card-wrap"
      layout
      initial={{ opacity: 0, y: -80, rotateX: -12 }}
      animate={{ opacity: 1, y: 0, rotateX: 0 }}
      transition={{ type: "spring", stiffness: 90, damping: 15, delay: Math.min(index * 0.025, 0.35) }}
    >
      <Tilt tiltMaxAngleX={9} tiltMaxAngleY={9} glareEnable glareMaxOpacity={0.18}>
        <div className="pokemon-card" style={{ "--type-a": colorA, "--type-b": colorB }}>
          <button className="card-hit" onClick={onOpen} aria-label={`Open ${pokemon.displayName}`} />
          <button
            className={`favorite-button ${isFavorite ? "is-favorite" : ""}`}
            onClick={(event) => {
              event.stopPropagation();
              onFavorite();
            }}
            aria-label={`${isFavorite ? "Remove" : "Add"} ${pokemon.displayName} favorite`}
          >
            <Heart size={18} fill={isFavorite ? "currentColor" : "none"} />
          </button>
          <div className="card-number">#{String(pokemon.id).padStart(4, "0")}</div>
          <div className="sprite-stage">
            <img src={pokemon.image || pokemon.sprite} alt={pokemon.displayName} loading="lazy" />
          </div>
          <div className="card-copy">
            <h3>{pokemon.displayName}</h3>
            <div className="type-row">
              {pokemon.types.map((type) => (
                <span key={type}>{type}</span>
              ))}
            </div>
          </div>
        </div>
      </Tilt>
    </motion.article>
  );
}
