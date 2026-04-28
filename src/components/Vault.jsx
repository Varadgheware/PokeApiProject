import { motion } from "framer-motion";
import { Heart, Sparkles } from "lucide-react";
import { EffectCoverflow } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import { TYPE_COLORS } from "../lib/constants";

export default function Vault({ favorites, onOpen, onFavorite }) {
  return (
    <motion.section
      className="vault"
      initial={{ opacity: 0, y: 22 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -16 }}
    >
      <div className="vault-bg" />
      <div className="vault-header">
        <span className="eyebrow">
          <Sparkles size={16} /> My Team Vault
        </span>
        <h2>Favorites as a cinematic carousel.</h2>
        <p>Saved Pokemon persist through refreshes with localStorage.</p>
      </div>

      {favorites.length === 0 ? (
        <div className="empty-state">
          <Heart size={34} />
          <h2>Your vault is empty</h2>
          <p>Favorite cards from the dex to build your team carousel.</p>
        </div>
      ) : (
        <Swiper
          className="vault-swiper"
          modules={[EffectCoverflow]}
          effect="coverflow"
          grabCursor
          centeredSlides
          slidesPerView="auto"
          coverflowEffect={{
            rotate: 18,
            stretch: 0,
            depth: 180,
            modifier: 1.8,
            slideShadows: false
          }}
        >
          {favorites.map((pokemon) => {
            const color = TYPE_COLORS[pokemon.types?.[0]] || TYPE_COLORS.electric;
            return (
              <SwiperSlide className="vault-slide" key={pokemon.name}>
                <article className="vault-card" style={{ "--type": color }}>
                  <img src={pokemon.image || pokemon.sprite} alt={pokemon.displayName} />
                  <span>#{String(pokemon.id).padStart(4, "0")}</span>
                  <h3>{pokemon.displayName}</h3>
                  <div className="type-row">
                    {pokemon.types.map((type) => (
                      <span key={type}>{type}</span>
                    ))}
                  </div>
                  <div className="vault-actions">
                    <button className="pill-button" onClick={() => onOpen(pokemon)}>
                      Inspect
                    </button>
                    <button className="icon-button" aria-label="Remove favorite" onClick={() => onFavorite(pokemon)}>
                      <Heart size={18} fill="currentColor" />
                    </button>
                  </div>
                </article>
              </SwiperSlide>
            );
          })}
        </Swiper>
      )}
    </motion.section>
  );
}
