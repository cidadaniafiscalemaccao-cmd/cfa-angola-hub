import { useEffect } from "react";
import { useLocation, useNavigationType } from "react-router-dom";

/**
 * Instantly scrolls to the top on forward navigations, while letting the
 * browser restore the previous position on back/forward (POP) navigations.
 */
const ScrollToTop = () => {
  const { pathname } = useLocation();
  const navigationType = useNavigationType();

  useEffect(() => {
    if (navigationType === "POP") return;
    window.scrollTo({ top: 0, left: 0, behavior: "auto" });
  }, [pathname, navigationType]);

  return null;
};

export default ScrollToTop;
