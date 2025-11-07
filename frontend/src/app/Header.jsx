import React, { useEffect, useMemo, useState, useCallback } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "./AuthContext"
import { FiLogOut } from "react-icons/fi";
import { FaUserCircle } from "react-icons/fa";

const THEME = {
  pageBg: "#F7F3EE",
  text: "#0A1A2F",
  accent: "#1F3A93",
  accentDark: "#132A73",
  border: "rgba(10,26,47,0.12)",
  white: "#FFFFFF",
  darkBlue: "#1C2743",
  grayIcon: "#9CA3AF",
};

const SECTION_IDS = ["home", "how", "features", "contact"];

export default function Header() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, signOut } = useAuth() || {};
  const [active, setActive] = useState("home");

  const navItems = useMemo(() => ([
    { name: "Home", id: "home", path: "/#home" },
    { name: "How It Works", id: "how", path: "/#how" },
    { name: "Features", id: "features", path: "/#features" },
    { name: "Contact", id: "contact", path: "/#contact" },
  ]), []);

  // smooth scroll ไปยัง id
  const scrollToId = useCallback((id) => {
    const el = document.getElementById(id);
    if (!el) return;
    // ใช้ scrollIntoView + มี scrollMarginTop ใน section อยู่แล้ว
    el.scrollIntoView({ behavior: "smooth", block: "start" });
  }, []);

  // รองรับกรณีเปิดหน้าพร้อม hash (#how, #features ฯลฯ)
  useEffect(() => {
    const hash = location.hash?.replace("#", "");
    if (hash && SECTION_IDS.includes(hash)) {
      // ใช้ setTimeout สั้นๆ เพื่อให้ DOM ติดตั้งเสร็จก่อน
      setTimeout(() => scrollToId(hash), 0);
      setActive(hash);
    }
  }, [location.hash, scrollToId]);

  // Scroll Spy: ไฮไลต์เมนูตาม section ที่อยู่ใน viewport
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        // หาอันที่เห็นมากสุด
        const visible = entries
          .filter(e => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible?.target?.id && SECTION_IDS.includes(visible.target.id)) {
          setActive(visible.target.id);
        }
      },
      {
        // เริ่มไฮไลต์เมื่อ 45% ของกล่องเข้า viewport
        threshold: [0.45],
        rootMargin: "-80px 0px 0px 0px", // ชดเชย header สูง ~80px
      }
    );

    SECTION_IDS.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);

  const handleNavClick = (e, id, path) => {
    e.preventDefault();
    if (window.location.pathname !== "/") {
      // ถ้าอยู่หน้าที่ไม่ใช่ Home ให้ไปหน้า Home ก่อนแล้วค่อยเลื่อน
      navigate(path);
      setTimeout(() => scrollToId(id), 0);
    } else {
      scrollToId(id);
    }
  };

  const handleSignOut = async () => {
    const ok = window.confirm("ต้องการออกจากระบบจริง ๆ ใช่ไหม?");
    if (ok) {
      await signOut?.();
      navigate("/");
    }
  };

  return (
    <header
      style={{
        background: THEME.pageBg,
        position: "sticky",
        top: 0,
        zIndex: 50,
        borderBottom: `1px solid ${THEME.border}`,
        width: "100%",
      }}
    >
      <div
        style={{
          maxWidth: 1200,
          margin: "0 auto",
          padding: "20px 24px",
          display: "grid",
          gridTemplateColumns: "1fr auto 1fr",
          alignItems: "center",
          fontFamily:
            "Inter, system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial",
        }}
      >
        {/* LEFT: Logo */}
        <div
          style={{ display: "flex", alignItems: "center", gap: 10, cursor: "pointer" }}
          onClick={() => {
            navigate("/#home");
            scrollToId("home");
          }}
        >
          <div style={{ width: 10, height: 10, background: THEME.accent, borderRadius: 2 }} />
          <span style={{ fontWeight: 800, fontSize: 18, letterSpacing: 0.4, color: THEME.text }}>
            HEALTH PLANNER
          </span>
        </div>

        {/* CENTER: Nav */}
        <nav
          style={{
            display: "flex",
            alignItems: "center",
            gap: 26,
            fontSize: 16,
            justifySelf: "center",
          }}
        >
          {navItems.map((item) => {
            const isActive = active === item.id;
            return (
              <a
                key={item.name}
                href={item.path}
                onClick={(e) => handleNavClick(e, item.id, item.path)}
                style={{
                  textDecoration: "none",
                  transition: "opacity 0.2s ease, color 0.2s ease, transform 0.1s ease",
                  // สไตล์ตอน active
                  color: isActive ? THEME.accentDark : THEME.text,
                  fontWeight: isActive ? 800 : 500,
                  opacity: isActive ? 1 : 0.9,
                  padding: "6px 8px",
                  borderBottom: isActive ? `2px solid ${THEME.accentDark}` : "2px solid transparent",
                  borderRadius: 2,
                }}
                onMouseOver={(e) => {
                  e.currentTarget.style.opacity = "1";
                  e.currentTarget.style.transform = "translateY(-1px)";
                }}
                onMouseOut={(e) => {
                  e.currentTarget.style.opacity = isActive ? "1" : "0.9";
                  e.currentTarget.style.transform = "translateY(0)";
                }}
              >
                {item.name}
              </a>
            );
          })}
        </nav>

        {/* RIGHT: Auth area */}
        <div style={{ justifySelf: "end", display: "flex", alignItems: "center", gap: 14 }}>
          {!user ? (
            <button
              onClick={() => navigate("/login")}
              style={{
                background: THEME.accent,
                color: THEME.white,
                border: `1px solid ${THEME.accentDark}`,
                padding: "8px 18px",
                borderRadius: 12,
                fontWeight: 600,
                cursor: "pointer",
                boxShadow: "0 2px 4px rgba(0,0,0,0.15)",
                transition: "background 0.2s ease, transform 0.1s ease",
              }}
              onMouseOver={(e) => {
                e.currentTarget.style.background = THEME.accentDark;
                e.currentTarget.style.transform = "scale(1.03)";
              }}
              onMouseOut={(e) => {
                e.currentTarget.style.background = THEME.accent;
                e.currentTarget.style.transform = "scale(1)";
              }}
            >
              Sign In
            </button>
          ) : (
            <>
              <button
                onClick={() => navigate("/plan")}
                title="Profile"
                style={{
                  background: "transparent",
                  border: "none",
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                {user?.photoURL ? (
                  <img
                    src={user.photoURL}
                    alt="profile"
                    style={{
                      width: 35,
                      height: 35,
                      borderRadius: "50%",
                      objectFit: "cover",
                      boxShadow: "0 0 0 2px #fff",
                    }}
                  />
                ) : (
                  <FaUserCircle
                    size={35}
                    color={THEME.accentDark}
                    style={{ transition: "transform 0.2s ease" }}
                    onMouseOver={(e) =>
                      (e.currentTarget.style.transform = "scale(1.1)")
                    }
                    onMouseOut={(e) =>
                      (e.currentTarget.style.transform = "scale(1)")
                    }
                  />
                )}
              </button>

              {/* Logout icon + confirm */}
              <button
                onClick={handleSignOut}
                title="Sign Out"
                style={{
                  background: "transparent",
                  border: "none",
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <FiLogOut
                  size={24}
                  color={THEME.grayIcon}
                  style={{ transition: "transform 0.2s ease" }}
                  onMouseOver={(e) =>
                    (e.currentTarget.style.transform = "scale(1.1)")
                  }
                  onMouseOut={(e) =>
                    (e.currentTarget.style.transform = "scale(1)")
                  }
                />
              </button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
