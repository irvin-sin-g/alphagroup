import { FRONT_SERVICIOS } from "../config/urls.js";

export function NavLink({ to, end, className, style, ...props }) {
  const state = { isActive: false };
  return <a {...props} href={FRONT_SERVICIOS + to}
    className={typeof className === "function" ? className(state) : className}
    style={typeof style === "function" ? style(state) : style} />;
}

export function ComplementaryLink({ href, className, style, ...props }) {
  const pathname = new URL(href, window.location.href).pathname;
  const actual = window.location.pathname.replace(/\/$/, "");
  const isActive = actual === pathname || (
    pathname.endsWith("/mi-cuenta/citas") && actual === pathname.replace(/\/mi-cuenta\/citas$/, "/agendar")
  );
  return <a {...props} href={href} aria-current={isActive ? "page" : undefined}
    className={isActive && className ? `${className} active` : className}
    style={typeof style === "function" ? style({ isActive }) : style} />;
}
