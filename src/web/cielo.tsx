import fronda from '@/estilos/marca/fronda.svg';
import frondaNoche from '@/estilos/marca/fronda-noche.svg';

const horas = () => <div className="horas"><i /><i /><i /><i /><i /><i /></div>;
const Hojas = ({ dibujo, clase }: { dibujo: { src: string }; clase: string }) => (
  <div className={`frondas ${clase}`}>
    <img src={dibujo.src} alt="" width={470} height={513} />
    <img src={dibujo.src} alt="" width={470} height={513} />
  </div>
);

/** El cielo, el mar, el templo y las hojas. src/motor/hora.ts les pone la hora. */
export const Cielo = () => (
  <>
    <div className="cielo" aria-hidden="true">
      {horas()}
      <i className="estrellas" />
      <i className="sol" />
      <div className="mar">{horas()}<i className="brillo" /></div>
      <i className="cabo"><i className="templo" /></i>
    </div>
    <div className="hojas" aria-hidden="true">
      <Hojas dibujo={fronda} clase="de-dia" />
      <Hojas dibujo={frondaNoche} clase="de-noche" />
    </div>
  </>
);

export const Suelo = () => <div className="tierra" aria-hidden="true"><i className="greca" /></div>;
export const Brotes = () => <div aria-hidden="true"><Hojas dibujo={frondaNoche} clase="brotes" /></div>;

export const Rotulo = () => (
  <>
    <i className="mascara m-cariatide" aria-hidden="true" />
    <i className="mascara m-tattoo" aria-hidden="true" />
  </>
);

/** La Corona Boreal, que en el mito es la corona de Ariadna. */
export const Corona = () => (
  <svg className="corona" aria-hidden="true" viewBox="0 0 200 120">
    <path pathLength={1} d="M12 40L30 78L62 100L98 104L136 92L166 62L176 22" />
    <g>
      <circle cx="12" cy="40" r="2.2" /><circle cx="30" cy="78" r="2.8" /><circle cx="62" cy="100" r="4.4" /><circle cx="98" cy="104" r="2.8" />
      <circle cx="136" cy="92" r="2.4" /><circle cx="166" cy="62" r="2.4" /><circle cx="176" cy="22" r="2" />
    </g>
  </svg>
);
