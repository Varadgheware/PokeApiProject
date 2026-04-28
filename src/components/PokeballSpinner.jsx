export default function PokeballSpinner({ label = "Loading" }) {
  return (
    <div className="spinner-state">
      <div className="pokeball-spinner" />
      <span>{label}</span>
    </div>
  );
}
