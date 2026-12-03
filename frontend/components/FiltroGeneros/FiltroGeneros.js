
import styles from "./FiltroGeneros.module.css";

export default function FiltroGeneros({ generos, selecionada, aoMudar }) {
  return (
    <div className={styles.filtro}>
      <button
        type="button"
        className={selecionada === 0 ? styles.ativo : styles.opcao}
        onClick={() => aoMudar(0)}
      >
        Todas
      </button>

      {generos.map((genero) => (
        <button
          key={genero.id}
          type="button"
          className={
            selecionada === genero.id
              ? styles.ativo
              : styles.opcao
          }
          onClick={() => aoMudar(genero.id)}
        >
          {genero.nome}
        </button>
      ))}
    </div>
  );
}
