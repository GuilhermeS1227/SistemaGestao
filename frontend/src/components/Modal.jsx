export default function Modal({ titulo, onFechar, largo = false, children }) {
  return (
    <div className="modal-fundo">
      <div className={largo ? "modal modal-largo" : "modal"}>
        <div className="modal-topo">
          <h3>{titulo}</h3>
          <button
            type="button"
            className="modal-fechar"
            onClick={onFechar}
            aria-label="Fechar"
          >
            ×
          </button>
        </div>

        {children}
      </div>
    </div>
  );
}