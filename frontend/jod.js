// src/app/Header.jsx
import React from "react";
import { useNavigate } from "react-router-dom";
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

export default function Header() {
  const navigate = useNavigate();
  const { user, signOut } = useAuth() || {};

  const navItems = [
    { name: "Home", path: "/" },
    { name: "How It Works", path: "/#how" },
    { name: "Features", path: "/#features" },
    { name: "Contact", path: "/#contact" },
  ];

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
          onClick={() => navigate("/")}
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
          {navItems.map((item) => (
            <a
              key={item.name}
              href={item.path}
              style={{
                color: THEME.text,
                textDecoration: "none",
                opacity: 0.9,
                transition: "opacity 0.2s ease",
              }}
              onMouseOver={(e) => (e.currentTarget.style.opacity = 1)}
              onMouseOut={(e) => (e.currentTarget.style.opacity = 0.9)}
            >
              {item.name}
            </a>
          ))}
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
