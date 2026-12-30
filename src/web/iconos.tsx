const trazo = (d: string, extra?: React.ReactNode) => (
  <svg className="icono" viewBox="0 0 24 24" aria-hidden="true">
    <path d={d} />
    {extra}
  </svg>
);

export const Inicio = () => trazo('M5 20V11a7 7 0 0 1 14 0v9z');
export const Tatuajes = () => trazo('M7 4h10v13H7zM3.5 7v7M20.5 7v7M9 20.5h6');
export const Lupa = () => trazo('M15.4 15.4L21 21', <circle cx="10.5" cy="10.5" r="6.5" />);
export const Instagram = () => trazo('M16.6 7.4h.01', <><rect x="4" y="4" width="16" height="16" rx="4.5" /><circle cx="12" cy="12" r="3.6" /></>);
export const Atras = () => trazo('M15 5l-7 7 7 7');
export const Sigue = () => trazo('M9 5l7 7-7 7');
export const Baja = () => trazo('M6 9.5l6 6 6-6');
export const Pared = () => trazo('M4 4h4v4H4zM10 4h4v4h-4zM16 4h4v4h-4zM4 10h4v4H4zM10 10h4v4h-4zM16 10h4v4h-4zM4 16h4v4H4zM10 16h4v4h-4zM16 16h4v4h-4z');
export const Cerrar = () => trazo('M5 5l14 14M19 5L5 19');
export const Publicar = () => trazo('M5 20V11a7 7 0 0 1 14 0v9z', <path d="M12 10v7M8.5 13.5h7" />);
export const Ojo = () => trazo('M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z', <circle cx="12" cy="12" r="2.8" />);
export const Fotos = () => trazo('M3.5 5.5h13v13h-13zM3.5 15l4-4 3.2 3.2 2.3-2.3 3.5 3.5M20.5 8v13.5H7', <circle cx="12.8" cy="9.2" r="1.2" />);
export const Mas = () => trazo('M12 5v14M5 12h14');
export const Equis = () => trazo('M6 6l12 12M18 6L6 18');
