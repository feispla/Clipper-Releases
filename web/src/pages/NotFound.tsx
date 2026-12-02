import { Link } from "wouter";

export function NotFound() {
  return (
    <div className="wrap grid min-h-[50vh] place-items-center py-20 text-center">
      <div>
        <p className="font-display text-[96px] leading-none font-extrabold text-red">404</p>
        <h1 className="mt-2 text-[32px]">Esta jugada no existe</h1>
        <p className="mt-2 text-muted">La página que buscas no está aquí.</p>
        <Link href="/" className="btn mt-6">Volver al inicio</Link>
      </div>
    </div>
  );
}
