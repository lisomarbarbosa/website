import { Link, useLocation } from "react-router-dom";
import { useEffect } from "react";

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.error("404 Error: User attempted to access non-existent route:", location.pathname);

    const previousTitle = document.title;
    document.title = "Página não encontrada | Lisomar Barbosa";

    const descriptionMeta = document.querySelector<HTMLMetaElement>(
      'meta[name="description"]'
    );
    const previousDescription = descriptionMeta?.content;
    if (descriptionMeta) {
      descriptionMeta.content = "A página que você procurou não foi encontrada.";
    }

    let robotsMeta = document.querySelector<HTMLMetaElement>(
      'meta[name="robots"]'
    );
    const previousRobots = robotsMeta?.content;
    if (!robotsMeta) {
      robotsMeta = document.createElement("meta");
      robotsMeta.name = "robots";
      document.head.appendChild(robotsMeta);
    }
    robotsMeta.content = "noindex, nofollow";

    return () => {
      document.title = previousTitle;
      if (descriptionMeta && previousDescription !== undefined) {
        descriptionMeta.content = previousDescription;
      }
      if (previousRobots === undefined) {
        robotsMeta.remove();
      } else {
        robotsMeta.content = previousRobots;
      }
    };
  }, [location.pathname]);

  return (
    <>
      <main className="flex min-h-screen items-center justify-center bg-background px-4 text-foreground">
        <div className="text-center">
          <h1 className="mb-4 text-4xl font-bold">Página não encontrada</h1>
          <p className="mb-6 text-lg text-foreground/70">
            O endereço pode estar incorreto ou a página pode ter sido removida.
          </p>
          <Link to="/" className="text-primary underline underline-offset-4">
            Voltar à página inicial
          </Link>
        </div>
      </main>
    </>
  );
};

export default NotFound;