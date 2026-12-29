import type { ReactNode } from "react";
import { Link, useLocation } from "@tanstack/react-router";
import { ACADEMY_CONTACT, ACADEMY_NAV } from "@/lib/academy-africa";

const NAV_FOR: Record<string, string> = { "/academy/join": "/academy", "/academy/scholarship": "/academy/programmes", "/academy/corporate": "/academy/contact", "/academy/partner": "/academy/partnerships" };

/** GET Academy Africa frame inside the GET Energy site: its own menu, content and footer. */
export function AcademyShell({ children }: { children: ReactNode }) {
  const path = useLocation({ select: (l) => l.pathname.replace(/\/$/, "") || "/" });
  const current = NAV_FOR[path] ?? path;
  return (
    <div className="gaa">
      <nav className="gaa-sub" aria-label="GET Academy Africa">
        <div className="wrap gaa-subbar">
          <Link to="/academy" className="gaa-name">GET Academy Africa</Link>
          <ul>
            {ACADEMY_NAV.map((n) => (
              <li key={n.to}><Link to={n.to} activeOptions={{ exact: true }} aria-current={current === n.to ? "page" : undefined}>{n.label}</Link></li>
            ))}
          </ul>
          <Link to="/academy/join" className="btn pri gaa-cta">Join the Waiting List</Link>
        </div>
      </nav>
      <div className="gaa-main">{children}</div>
      <div className="gaa-foot">
        <div className="wrap">
          <div className="cols">
            <div>
              <h2>GET Academy Africa</h2>
              <p>A subsidiary of GET Energy Trading Services Ltd. Practical workplace, digital, entrepreneurial and technical skills for Africa's evolving economy.</p>
              <p><Link className="btn pri" to="/academy/join" style={{ borderColor: "#fff" }}>Join the Waiting List</Link></p>
            </div>
            <div>
              <h2>Explore</h2>
              <ul>
                <li><Link to="/academy/programmes">Programmes</Link></li>
                <li><Link to="/academy/workplace">Workplace Productivity</Link></li>
                <li><Link to="/academy/scholarship">Scholarship interest</Link></li>
                <li><Link to="/academy/corporate">Corporate training</Link></li>
              </ul>
            </div>
            <div>
              <h2>Work with us</h2>
              <ul>
                <li><Link to="/academy/partnerships">Partnerships</Link></li>
                <li><Link to="/academy/partner" search={{ as: "teach" }}>Apply to teach</Link></li>
                <li><Link to="/academy/about">About us</Link></li>
                <li><Link to="/academy/contact">Contact</Link></li>
              </ul>
            </div>
          </div>
          <div className="fine">
            <a href={`mailto:${ACADEMY_CONTACT.email}`}>{ACADEMY_CONTACT.email}</a> · <a href={`https://wa.me/${ACADEMY_CONTACT.whatsapp}`} target="_blank" rel="noopener noreferrer">WhatsApp {ACADEMY_CONTACT.whatsappLabel}</a> · <Link to="/academy/privacy">Privacy notice</Link> · <Link to="/login">Staff sign-in</Link> · Images marked “Illustrative image” are not photos of GET Academy learners.
          </div>
        </div>
      </div>
    </div>
  );
}
