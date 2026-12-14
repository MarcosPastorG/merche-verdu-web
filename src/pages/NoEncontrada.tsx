import { Link } from 'react-router-dom'

export default function NoEncontrada() {
  return (
    <section className="section nf">
      <div className="container">
        <p className="eyebrow">Error 404</p>
        <h1>Esta página <em>no existe.</em></h1>
        <p className="lead">Puede que el enlace esté mal escrito o que la página ya no esté. Volvemos al principio.</p>
        <Link className="btn btn--primary" to="/">Ir a la portada</Link>
      </div>
    </section>
  )
}
