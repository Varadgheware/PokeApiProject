import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float, Html, OrbitControls, Text } from "@react-three/drei";
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { Heart, Shield, Volume2, X } from "lucide-react";
import {
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer
} from "recharts";
import { CORE_TYPES, STAT_LABELS, TYPE_COLORS } from "../lib/constants";
import { fetchSpeciesBundle, fetchTypeRelations, titleCase } from "../lib/pokeApi";

function SpritePlane({ pokemon }) {
  const ref = useRef();
  useFrame(({ clock }) => {
    if (!ref.current) return;
    ref.current.rotation.y = Math.sin(clock.elapsedTime * 1.2) * 0.2;
    ref.current.position.y = Math.sin(clock.elapsedTime * 1.8) * 0.12;
  });

  return (
    <Float speed={1.7} floatIntensity={0.8}>
      <group ref={ref}>
        <Html center transform>
          <img className="hud-3d-sprite" src={pokemon.image || pokemon.sprite} alt="" />
        </Html>
        <Text
          position={[0, -1.65, 0]}
          fontSize={0.16}
          color="#f8fbff"
          anchorX="center"
          anchorY="middle"
        >
          {pokemon.displayName}
        </Text>
      </group>
    </Float>
  );
}

function AudioWave({ src, color }) {
  const canvasRef = useRef(null);
  const audioRef = useRef(null);
  const analyserRef = useRef(null);
  const sourceRef = useRef(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let frame;
    const draw = () => {
      const canvas = canvasRef.current;
      const analyser = analyserRef.current;
      if (!canvas || !analyser) return;
      const ctx = canvas.getContext("2d");
      const data = new Uint8Array(analyser.frequencyBinCount);
      analyser.getByteTimeDomainData(data);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.strokeStyle = color;
      ctx.lineWidth = 3;
      ctx.beginPath();
      data.forEach((value, index) => {
        const x = (index / data.length) * canvas.width;
        const y = (value / 255) * canvas.height;
        index === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      });
      ctx.stroke();
      frame = requestAnimationFrame(draw);
    };
    draw();
    return () => cancelAnimationFrame(frame);
  }, [color]);

  const play = async () => {
    const audio = audioRef.current;
    if (!audio || !src) return;
    if (!analyserRef.current) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      const context = new AudioContext();
      const analyser = context.createAnalyser();
      analyser.fftSize = 128;
      const source = context.createMediaElementSource(audio);
      source.connect(analyser);
      analyser.connect(context.destination);
      analyserRef.current = analyser;
      sourceRef.current = source;
    }
    setReady(true);
    await audio.play();
  };

  return (
    <div className="audio-wave">
      <canvas ref={canvasRef} width="520" height="90" />
      <audio ref={audioRef} src={src} crossOrigin="anonymous" />
      <button className="pill-button" onClick={play} disabled={!src}>
        <Volume2 size={18} />
        <span>{ready ? "Replay cry" : "Play cry"}</span>
      </button>
    </div>
  );
}

export default function DetailView({ pokemon, isFavorite, onFavorite, onClose }) {
  const color = TYPE_COLORS[pokemon.types[0]] || TYPE_COLORS.electric;
  const speciesQuery = useQuery({
    queryKey: ["species-bundle", pokemon.name],
    queryFn: () => fetchSpeciesBundle(pokemon.name)
  });
  const relationsQuery = useQuery({
    queryKey: ["type-relations", pokemon.types],
    queryFn: () => fetchTypeRelations(pokemon.types)
  });

  const chartData = useMemo(
    () =>
      pokemon.stats.map((stat) => ({
        stat: STAT_LABELS[stat.name] || stat.name,
        value: stat.value,
        fullMark: 180
      })),
    [pokemon.stats]
  );

  const typeBadges = (types, tone) => (
    <div className="matrix-row">
      <strong>{tone}</strong>
      <div>
        {types.length ? (
          types.map((type) => (
            <span key={type} style={{ "--type": TYPE_COLORS[type] }}>
              {titleCase(type)}
            </span>
          ))
        ) : (
          <em>None</em>
        )}
      </div>
    </div>
  );

  return (
    <motion.div
      className="detail-backdrop"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      style={{ "--accent": color }}
    >
      <motion.article
        className="detail-hud"
        layoutId={`pokemon-${pokemon.name}`}
        initial={{ opacity: 0, y: 42, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 28, scale: 0.96 }}
      >
        <button className="icon-button detail-close" aria-label="Close details" onClick={onClose}>
          <X size={20} />
        </button>
        <div className="hud-hero">
          <div className="hud-canvas">
            <Canvas camera={{ position: [0, 0, 4.5], fov: 42 }} dpr={[1, 1.5]}>
              <ambientLight intensity={1.5} />
              <pointLight position={[2, 3, 3]} intensity={2} color={color} />
              <SpritePlane pokemon={pokemon} />
              <OrbitControls enableZoom={false} enablePan={false} autoRotate autoRotateSpeed={0.4} />
            </Canvas>
          </div>
          <div className="hud-title">
            <span>#{String(pokemon.id).padStart(4, "0")}</span>
            <h2>{pokemon.displayName}</h2>
            <p>{speciesQuery.data?.flavor || "Scanning species notes..."}</p>
            <div className="type-row">
              {pokemon.types.map((type) => (
                <span key={type}>{type}</span>
              ))}
            </div>
            <button className={`favorite-wide ${isFavorite ? "is-favorite" : ""}`} onClick={onFavorite}>
              <Heart size={18} fill={isFavorite ? "currentColor" : "none"} />
              <span>{isFavorite ? "Saved in Vault" : "Add to Vault"}</span>
            </button>
          </div>
        </div>

        <div className="hud-grid">
          <section className="hud-panel radar-panel">
            <h3>Base Stat Radar</h3>
            <ResponsiveContainer width="100%" height={260}>
              <RadarChart data={chartData}>
                <PolarGrid stroke="rgba(255,255,255,0.18)" />
                <PolarAngleAxis dataKey="stat" tick={{ fill: "#eaf1ff", fontSize: 11 }} />
                <PolarRadiusAxis angle={90} domain={[0, 180]} tick={false} axisLine={false} />
                <Radar
                  dataKey="value"
                  stroke={color}
                  fill={color}
                  fillOpacity={0.38}
                  animationDuration={950}
                />
              </RadarChart>
            </ResponsiveContainer>
          </section>

          <section className="hud-panel facts-panel">
            <h3>Field Notes</h3>
            <div className="fact-grid">
              <span>Height<strong>{pokemon.height / 10} m</strong></span>
              <span>Weight<strong>{pokemon.weight / 10} kg</strong></span>
              <span>Genus<strong>{speciesQuery.data?.genus || "Scanning"}</strong></span>
              <span>Habitat<strong>{speciesQuery.data?.habitat || "Scanning"}</strong></span>
            </div>
            <h3>Abilities</h3>
            <div className="ability-list">
              {pokemon.abilities.map((ability) => (
                <span key={ability.name}>
                  {ability.displayName}
                  {ability.hidden && <small>hidden</small>}
                </span>
              ))}
            </div>
          </section>

          <section className="hud-panel matrix-panel">
            <h3><Shield size={18} /> Damage Intake Matrix</h3>
            {relationsQuery.data ? (
              <>
                {typeBadges(relationsQuery.data.double, "2x")}
                {typeBadges(relationsQuery.data.half, "0.5x")}
                {typeBadges(relationsQuery.data.zero, "0x")}
              </>
            ) : (
              <div className="mini-loading">Calculating type relations...</div>
            )}
            <div className="all-types-line">
              {CORE_TYPES.map((type) => (
                <i key={type} style={{ "--type": TYPE_COLORS[type] }} />
              ))}
            </div>
          </section>

          <section className="hud-panel audio-panel">
            <h3>Bioacoustic Cry</h3>
            <AudioWave src={pokemon.cries?.latest || pokemon.cries?.legacy} color={color} />
          </section>

          <section className="hud-panel evolution-panel">
            <h3>Evolution Chain</h3>
            <div className="evolution-line">
              {(speciesQuery.data?.evolution || [{ name: pokemon.name, displayName: pokemon.displayName }]).map(
                (stage, index, stages) => (
                  <div className="evolution-node" key={`${stage.name}-${index}`}>
                    <motion.span
                      initial={{ scale: 0.5, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ delay: index * 0.12 }}
                    >
                      {stage.displayName}
                    </motion.span>
                    {index < stages.length - 1 && <b />}
                  </div>
                )
              )}
            </div>
          </section>
        </div>
      </motion.article>
    </motion.div>
  );
}
