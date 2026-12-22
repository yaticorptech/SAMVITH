import { useLocation, useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import "./PageBack.css";

// One small arrow. It returns to the page before, or goes home when there is none.
export function BackArrow() {
  const navigate = useNavigate();
  useLocation(); // looks again at the history after every move
  // The router numbers its history entries; someone who opened this page directly has nothing to go back to here.
  const canGoBack = window.history.state?.idx > 0;
  const label = canGoBack ? "Back to the previous page" : "Go to the home page";

  return (
    <button type="button" className="back-arrow" onClick={() => (canGoBack ? navigate(-1) : navigate("/"))} aria-label={label} title={label}>
      <ArrowLeft size={18} aria-hidden="true" />
    </button>
  );
}

// The arrow above every page but Home, and the gallery, which sets it beside its own heading.
export default function PageBack() {
  const { pathname } = useLocation();
  if (["/", "/gallery"].includes(pathname.toLowerCase().replace(/(.)\/$/, "$1"))) return null;
  return <div className="page-back"><div><BackArrow /></div></div>;
}
