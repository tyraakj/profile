import { useEffect, useRef } from "react";

const INTERACTIVE_SELECTOR =
  "a, button, [role='button'], .logo-pill";

export default function Cursor() {
  const pointerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const pointer = pointerRef.current;
    if (!pointer) return;
    if (
      window.matchMedia("(pointer: coarse)").matches ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    let rafId = 0;
    let targetX = -100;
    let targetY = -100;
    let currentX = -100;
    let currentY = -100;
    let visible = false;
    let hovered = false;
    let pressed = false;

    const setVisibility = (show: boolean) => {
      visible = show;
      pointer.style.opacity = show ? "1" : "0";
    };

    const applyTransform = () => {
      const scale = pressed ? 0.86 : hovered ? 1.1 : 1;
      pointer.style.transform = `translate3d(${currentX - 2}px, ${currentY - 2}px, 0) scale(${scale})`;
    };

    const tick = () => {
      currentX += (targetX - currentX) * 0.42;
      currentY += (targetY - currentY) * 0.42;
      applyTransform();

      if (Math.abs(targetX - currentX) > 0.15 || Math.abs(targetY - currentY) > 0.15) {
        rafId = requestAnimationFrame(tick);
      } else {
        currentX = targetX;
        currentY = targetY;
        applyTransform();
        rafId = 0;
      }
    };

    const onMove = (e: MouseEvent) => {
      const el = e.target instanceof Element ? e.target : null;
      if (el?.closest("iframe")) {
        setVisibility(false);
        return;
      }

      if (!visible) {
        currentX = e.clientX;
        currentY = e.clientY;
        setVisibility(true);
      }
      targetX = e.clientX;
      targetY = e.clientY;

      const nextHover = Boolean(el?.closest(INTERACTIVE_SELECTOR));
      if (nextHover !== hovered) {
        hovered = nextHover;
        pointer.classList.toggle("is-hover", hovered);
        applyTransform();
      }

      if (!rafId) {
        rafId = requestAnimationFrame(tick);
      }
    };

    const onMouseOver = (e: MouseEvent) => {
      const el = e.target instanceof Element ? e.target : null;
      if (el?.closest("iframe")) {
        setVisibility(false);
      }
    };

    const onMouseOut = (e: MouseEvent) => {
      if (!e.relatedTarget) {
        setVisibility(false);
      }
    };

    const onMouseDown = () => {
      pressed = true;
      pointer.classList.add("is-pressed");
      applyTransform();
    };

    const onMouseUp = () => {
      pressed = false;
      pointer.classList.remove("is-pressed");
      applyTransform();
    };

    const onWindowBlur = () => {
      pressed = false;
      hovered = false;
      pointer.classList.remove("is-pressed", "is-hover");
      setVisibility(false);
    };

    window.addEventListener("mousemove", onMove, { passive: true });
    document.addEventListener("mouseover", onMouseOver, { passive: true });
    document.addEventListener("mouseout", onMouseOut, { passive: true });
    window.addEventListener("mousedown", onMouseDown);
    window.addEventListener("mouseup", onMouseUp);
    window.addEventListener("blur", onWindowBlur);

    return () => {
      window.removeEventListener("mousemove", onMove);
      document.removeEventListener("mouseover", onMouseOver);
      document.removeEventListener("mouseout", onMouseOut);
      window.removeEventListener("mousedown", onMouseDown);
      window.removeEventListener("mouseup", onMouseUp);
      window.removeEventListener("blur", onWindowBlur);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div id="cursor-triangle" ref={pointerRef} aria-hidden="true">
      <svg
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M2.5 2.5L8.2 20L11.8 13.6L19.2 10.2L2.5 2.5Z"
          className="cursor-triangle-shape"
        />
      </svg>
    </div>
  );
}
