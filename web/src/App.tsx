import { useEffect } from "react";
import { Route, Switch, useLocation } from "wouter";
import { Header } from "./components/Header";
import { Footer } from "./components/Footer";
import { Home } from "./pages/Home";
import { Descargar } from "./pages/Descargar";
import { Comunidad } from "./pages/Comunidad";
import { MisClips } from "./pages/MisClips";
import { Guia } from "./pages/Guia";
import { NotFound } from "./pages/NotFound";

const TITULOS: Record<string, string> = {
  "/": "VANTS Clipper · Instant Replay, voz y clips en la nube",
  "/descargar": "Descargar · VANTS Clipper",
  "/comunidad": "Clips de la comunidad · VANTS Clipper",
  "/mis-clips": "Mis clips · VANTS Clipper",
  "/guia": "Guía · VANTS Clipper",
};

export function App() {
  const [ruta] = useLocation();
  useEffect(() => {
    document.title = TITULOS[ruta] || "VANTS Clipper";
    window.scrollTo(0, 0);
  }, [ruta]);
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1">
        <Switch>
          <Route path="/" component={Home} />
          <Route path="/descargar" component={Descargar} />
          <Route path="/comunidad" component={Comunidad} />
          <Route path="/mis-clips" component={MisClips} />
          <Route path="/guia" component={Guia} />
          <Route component={NotFound} />
        </Switch>
      </main>
      <Footer />
    </div>
  );
}
