import Giscus from "@giscus/react";
import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";


const REPO = "Pavithra-Rajan/portfolio";
const REPO_ID = "R_kgDOQxTo0w";
const CATEGORY = "Comments";
const CATEGORY_ID = "DIC_kwDOQxTo084DDtgy";

function useIsDark() {
  const [isDark, setIsDark] = useState(() =>
    document.documentElement.classList.contains("dark")
  );

  useEffect(() => {
    const el = document.documentElement;
    const observer = new MutationObserver(() =>
      setIsDark(el.classList.contains("dark"))
    );
    observer.observe(el, { attributes: true, attributeFilter: ["class"] });
    return () => observer.disconnect();
  }, []);

  return isDark;
}

export function Comments() {
  const isDark = useIsDark();
  const { pathname } = useLocation();

  return (
    <section className="mt-12 pt-8 border-t border-border">
      <p className="text-sm text-muted-foreground font-mono mb-6">
        // Comments
      </p>
      <Giscus
        key={pathname}
        repo={REPO}
        repoId={REPO_ID}
        category={CATEGORY}
        categoryId={CATEGORY_ID}
        mapping="pathname"
        strict="1"
        reactionsEnabled="1"
        emitMetadata="0"
        inputPosition="top"
        theme={isDark ? "dark_dimmed" : "light"}
        lang="en"
        loading="lazy"
      />
    </section>
  );
}
