function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
(function () {
  /* ═══════════════════════════════════════════════════════════════
     LA MASTERY HUB — Shared Boilerplate
     Defines reusable React components in the global window scope.
     Each module HTML file loads this BEFORE its own content script.
     ═══════════════════════════════════════════════════════════════ */

  const {
    useState,
    useEffect,
    useMemo,
    useRef,
    useCallback
  } = React;

  /* ────────────────────────────────────────────────────────────────
     MODULE REGISTRY
     ──────────────────────────────────────────────────────────────── */
  window.MODULES = [{
    num: 1,
    title: "Foundations",
    file: "module-01-foundations.html",
    ready: true,
    lab: "module-01-problem-lab.html"
  }, {
    num: 2,
    title: "Span & Subspaces",
    file: "module-02-span-subspaces.html",
    ready: true,
    lab: "module-02-problem-lab.html"
  }, {
    num: 3,
    title: "Linear Systems",
    file: "module-03-systems.html",
    ready: true,
    lab: "module-03-problem-lab.html"
  }, {
    num: 4,
    title: "Echelon & Rank",
    file: "module-04-echelon-rank.html",
    ready: true,
    lab: "module-04-problem-lab.html"
  }, {
    num: 5,
    title: "Determinants",
    file: "module-05-determinants.html",
    ready: true,
    lab: "module-05-problem-lab.html"
  }, {
    num: 6,
    title: "Eigenvalues",
    file: "module-06-eigenvalues.html",
    ready: true,
    lab: "module-06-problem-lab.html"
  }, {
    num: 7,
    title: "Eigen Power Tools",
    file: "module-07-eigen-power.html",
    ready: true,
    lab: "module-07-problem-lab.html"
  }, {
    num: 8,
    title: "Decompositions",
    file: "module-08-decompositions.html",
    ready: true,
    lab: "module-08-problem-lab.html"
  }, {
    num: 9,
    title: "Cheat Sheet",
    file: "module-09-cheatsheet.html",
    ready: true
  }, {
    num: 10,
    title: "Mock Test",
    file: "module-10-mocktest.html",
    ready: true
  }];

  /* ────────────────────────────────────────────────────────────────
     TEX RENDERING (LaTeX via KaTeX)
     ──────────────────────────────────────────────────────────────── */
  function Tex({
    src,
    block = false,
    className = ""
  }) {
    const ref = useRef(null);
    useEffect(() => {
      if (!ref.current || !window.katex) return;
      try {
        window.katex.render(src, ref.current, {
          displayMode: !!block,
          throwOnError: false,
          errorColor: "var(--danger)",
          strict: "ignore",
          trust: false
        });
      } catch (e) {
        if (ref.current) ref.current.textContent = src;
      }
    }, [src, block]);
    const Tag = block ? "div" : "span";
    return /*#__PURE__*/React.createElement(Tag, {
      ref: ref,
      className: (block ? "my-2" : "inline") + " " + className
    });
  }
  const T = ({
    src,
    className
  }) => /*#__PURE__*/React.createElement(Tex, {
    src: src,
    block: false,
    className: className
  });
  const BT = ({
    src,
    className
  }) => /*#__PURE__*/React.createElement(Tex, {
    src: src,
    block: true,
    className: className
  });
  window.Tex = Tex;
  window.T = T;
  window.BT = BT;

  /* ────────────────────────────────────────────────────────────────
     THEME TOGGLE
     ──────────────────────────────────────────────────────────────── */
  function ThemeToggle() {
    const [theme, setTheme] = useState(() => {
      if (typeof document === "undefined") return "dark";
      return document.documentElement.classList.contains("light") ? "light" : "dark";
    });
    const toggle = () => {
      const next = theme === "dark" ? "light" : "dark";
      const root = document.documentElement;
      root.classList.add("theme-switching");
      root.classList.remove("dark", "light");
      root.classList.add(next);
      try {
        rebuildLabStorage.setItem("la-hub::theme", next);
      } catch {}
      setTheme(next);
      setTimeout(() => root.classList.remove("theme-switching"), 360);
    };
    return /*#__PURE__*/React.createElement("button", {
      onClick: toggle,
      className: "theme-toggle",
      title: "Switch to " + (theme === "dark" ? "light" : "dark") + " theme",
      "aria-label": "Toggle theme"
    }, /*#__PURE__*/React.createElement("svg", {
      className: "icon-sun",
      viewBox: "0 0 24 24",
      fill: "none",
      stroke: "currentColor",
      strokeWidth: "2",
      strokeLinecap: "round",
      strokeLinejoin: "round"
    }, /*#__PURE__*/React.createElement("circle", {
      cx: "12",
      cy: "12",
      r: "4"
    }), /*#__PURE__*/React.createElement("path", {
      d: "M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"
    })), /*#__PURE__*/React.createElement("svg", {
      className: "icon-moon",
      viewBox: "0 0 24 24",
      fill: "none",
      stroke: "currentColor",
      strokeWidth: "2",
      strokeLinecap: "round",
      strokeLinejoin: "round"
    }, /*#__PURE__*/React.createElement("path", {
      d: "M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"
    })));
  }
  window.ThemeToggle = ThemeToggle;

  /* ────────────────────────────────────────────────────────────────
     SIDEBAR CONTEXT
     ──────────────────────────────────────────────────────────────── */
  const SidebarCtx = React.createContext({
    open: false,
    toggle: () => {},
    currentModule: 0
  });
  function SidebarProvider({
    currentModule,
    children
  }) {
    const isDesktop = () => typeof window !== "undefined" && window.innerWidth >= 1280;
    const [open, setOpen] = useState(() => {
      try {
        const saved = rebuildLabStorage.getItem("la-hub::sidebar");
        return saved !== null ? saved === "open" : isDesktop();
      } catch {
        return false;
      }
    });
    const toggle = useCallback(() => setOpen(o => !o), []);
    useEffect(() => {
      try {
        rebuildLabStorage.setItem("la-hub::sidebar", open ? "open" : "closed");
      } catch {}
      const root = document.getElementById("root");
      if (root) {
        const push = open && window.innerWidth >= 1280;
        root.style.transition = "margin-left 280ms cubic-bezier(.2,.7,.2,1)";
        root.style.marginLeft = push ? "256px" : "0";
      }
    }, [open]);
    useEffect(() => {
      const onResize = () => {
        const root = document.getElementById("root");
        if (root) {
          const push = open && window.innerWidth >= 1280;
          root.style.marginLeft = push ? "256px" : "0";
        }
      };
      window.addEventListener("resize", onResize, {
        passive: true
      });
      return () => window.removeEventListener("resize", onResize);
    }, [open]);
    return /*#__PURE__*/React.createElement(SidebarCtx.Provider, {
      value: {
        open,
        toggle,
        currentModule
      }
    }, children);
  }
  window.SidebarProvider = SidebarProvider;

  /* ────────────────────────────────────────────────────────────────
     SIDEBAR PANEL
     ──────────────────────────────────────────────────────────────── */
  function Sidebar() {
    const {
      open,
      toggle,
      currentModule
    } = React.useContext(SidebarCtx);
    return /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("div", {
      onClick: toggle,
      style: {
        position: "fixed",
        inset: 0,
        zIndex: 44,
        background: "rgba(0,0,0,0.55)",
        backdropFilter: "blur(2px)",
        WebkitBackdropFilter: "blur(2px)",
        opacity: open ? 1 : 0,
        pointerEvents: open ? "auto" : "none",
        transition: "opacity 280ms cubic-bezier(.2,.7,.2,1)"
      },
      className: "xl:hidden"
    }), /*#__PURE__*/React.createElement("aside", {
      style: {
        position: "fixed",
        top: 0,
        left: 0,
        width: 256,
        height: "100vh",
        zIndex: 45,
        background: "var(--bg-elev-1)",
        borderRight: "1px solid var(--border)",
        transform: open ? "translateX(0)" : "translateX(-100%)",
        transition: "transform 280ms cubic-bezier(.2,.7,.2,1)",
        display: "flex",
        flexDirection: "column",
        overflowY: "auto",
        overflowX: "hidden"
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        padding: "14px 12px 12px",
        borderBottom: "1px solid var(--border)",
        flexShrink: 0,
        display: "flex",
        alignItems: "center",
        gap: 10
      }
    }, /*#__PURE__*/React.createElement("a", {
      href: "index.html",
      style: {
        display: "flex",
        alignItems: "center",
        gap: 10,
        textDecoration: "none",
        flex: 1,
        minWidth: 0
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        width: 30,
        height: 30,
        borderRadius: 8,
        background: "var(--grad-hero)",
        color: "#fff",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontWeight: 700,
        fontSize: 11,
        flexShrink: 0
      }
    }, "LA"), /*#__PURE__*/React.createElement("div", {
      style: {
        minWidth: 0
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        fontWeight: 700,
        fontSize: 13,
        color: "var(--text)",
        lineHeight: 1.25
      }
    }, "Mastery Hub"), /*#__PURE__*/React.createElement("div", {
      style: {
        fontSize: 10,
        color: "var(--text-faded)",
        lineHeight: 1.25
      }
    }, "Linear Algebra"))), /*#__PURE__*/React.createElement("button", {
      onClick: toggle,
      title: "Close sidebar",
      style: {
        width: 28,
        height: 28,
        borderRadius: 6,
        background: "var(--bg-elev-3)",
        border: "1px solid var(--border)",
        color: "var(--text-dim)",
        cursor: "pointer",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        flexShrink: 0
      }
    }, /*#__PURE__*/React.createElement("svg", {
      viewBox: "0 0 24 24",
      fill: "none",
      stroke: "currentColor",
      strokeWidth: "2.5",
      strokeLinecap: "round",
      strokeLinejoin: "round",
      style: {
        width: 13,
        height: 13
      }
    }, /*#__PURE__*/React.createElement("path", {
      d: "M18 6L6 18M6 6l12 12"
    })))), /*#__PURE__*/React.createElement("nav", {
      style: {
        padding: "8px",
        flex: 1,
        overflowY: "auto"
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        fontSize: 9,
        letterSpacing: "0.16em",
        color: "var(--text-mute)",
        padding: "8px 8px 5px",
        fontWeight: 700
      }
    }, "MODULES"), window.MODULES.map(m => {
      const currentPath = typeof window !== "undefined" ? window.location.pathname.split("/").pop() : "";
      const onLab = m.lab && currentPath === m.lab;
      const active = m.num === currentModule && !onLab;
      const labActive = m.num === currentModule && onLab;
      return /*#__PURE__*/React.createElement(React.Fragment, {
        key: m.num
      }, /*#__PURE__*/React.createElement("a", {
        href: m.ready ? m.file : "#",
        onClick: e => {
          if (!m.ready) e.preventDefault();
        },
        style: {
          display: "flex",
          alignItems: "center",
          gap: 9,
          padding: "7px 10px",
          borderRadius: 8,
          marginBottom: 2,
          textDecoration: "none",
          opacity: m.ready ? 1 : 0.4,
          cursor: m.ready ? "pointer" : "not-allowed",
          background: active ? "var(--accent-soft)" : "transparent",
          border: "1px solid " + (active ? "var(--accent-border)" : "transparent"),
          color: active ? "var(--accent)" : m.ready ? "var(--text-dim)" : "var(--text-mute)",
          transition: "background 140ms, color 140ms, border-color 140ms"
        },
        onMouseEnter: e => {
          if (!active && m.ready) {
            e.currentTarget.style.background = "var(--bg-elev-2)";
            e.currentTarget.style.color = "var(--text)";
          }
        },
        onMouseLeave: e => {
          if (!active && m.ready) {
            e.currentTarget.style.background = "transparent";
            e.currentTarget.style.color = "var(--text-dim)";
          }
        }
      }, /*#__PURE__*/React.createElement("span", {
        style: {
          fontFamily: "var(--font-mono)",
          fontSize: 10,
          color: "var(--accent-2)",
          minWidth: 22,
          fontWeight: 600,
          letterSpacing: "0.04em"
        }
      }, "M", m.num), /*#__PURE__*/React.createElement("span", {
        style: {
          fontSize: 12.5,
          fontWeight: active ? 600 : 400,
          lineHeight: 1.3
        }
      }, m.title), active && /*#__PURE__*/React.createElement("span", {
        style: {
          marginLeft: "auto",
          width: 6,
          height: 6,
          borderRadius: "50%",
          background: "var(--accent)",
          flexShrink: 0
        }
      })), m.lab && /*#__PURE__*/React.createElement("a", {
        href: m.lab,
        style: {
          display: "flex",
          alignItems: "center",
          gap: 6,
          padding: "4px 10px 4px 36px",
          borderRadius: 6,
          marginBottom: 3,
          textDecoration: "none",
          background: labActive ? "var(--accent-2-soft)" : "transparent",
          border: "1px solid " + (labActive ? "var(--accent-2-border)" : "transparent"),
          color: labActive ? "var(--accent-2)" : "var(--text-faded)",
          transition: "background 140ms, color 140ms, border-color 140ms",
          fontSize: 11
        },
        onMouseEnter: e => {
          if (!labActive) {
            e.currentTarget.style.background = "var(--bg-elev-2)";
            e.currentTarget.style.color = "var(--accent-2)";
          }
        },
        onMouseLeave: e => {
          if (!labActive) {
            e.currentTarget.style.background = "transparent";
            e.currentTarget.style.color = "var(--text-faded)";
          }
        }
      }, /*#__PURE__*/React.createElement("span", {
        style: {
          fontSize: 11,
          opacity: 0.85
        }
      }, "\uD83C\uDFAF"), /*#__PURE__*/React.createElement("span", {
        style: {
          fontWeight: labActive ? 600 : 500,
          letterSpacing: "0.02em"
        }
      }, "Problem Lab"), labActive && /*#__PURE__*/React.createElement("span", {
        style: {
          marginLeft: "auto",
          width: 5,
          height: 5,
          borderRadius: "50%",
          background: "var(--accent-2)",
          flexShrink: 0
        }
      })));
    })), /*#__PURE__*/React.createElement("div", {
      style: {
        padding: "10px 12px",
        borderTop: "1px solid var(--border)",
        flexShrink: 0
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        fontSize: 9.5,
        color: "var(--text-faded)",
        textAlign: "center",
        letterSpacing: "0.05em"
      }
    }, "GATE CS \xB7 GATE DA \xB7 IIITH PGEE"))));
  }
  window.Sidebar = Sidebar;

  /* ────────────────────────────────────────────────────────────────
     TOP NAV
     ──────────────────────────────────────────────────────────────── */
  function TopNav({
    currentModule
  }) {
    const {
      toggle: toggleSidebar
    } = React.useContext(SidebarCtx);
    const [scrolled, setScrolled] = useState(false);
    useEffect(() => {
      const onScroll = () => setScrolled(window.scrollY > 12);
      window.addEventListener("scroll", onScroll, {
        passive: true
      });
      return () => window.removeEventListener("scroll", onScroll);
    }, []);
    return /*#__PURE__*/React.createElement("nav", {
      style: {
        backdropFilter: "blur(14px)",
        WebkitBackdropFilter: "blur(14px)",
        background: "var(--bg-overlay)",
        borderBottom: "1px solid " + (scrolled ? "var(--border)" : "transparent"),
        transition: "border-color var(--t-base) var(--ease-out)"
      },
      className: "sticky top-0 z-50"
    }, /*#__PURE__*/React.createElement("div", {
      className: "max-w-7xl mx-auto px-5 py-3 flex items-center gap-3"
    }, /*#__PURE__*/React.createElement("button", {
      onClick: toggleSidebar,
      className: "theme-toggle",
      title: "Toggle module sidebar",
      "aria-label": "Toggle sidebar",
      style: {
        flexShrink: 0
      }
    }, /*#__PURE__*/React.createElement("svg", {
      viewBox: "0 0 24 24",
      fill: "none",
      stroke: "currentColor",
      strokeWidth: "2",
      strokeLinecap: "round",
      strokeLinejoin: "round",
      style: {
        width: 18,
        height: 18
      }
    }, /*#__PURE__*/React.createElement("path", {
      d: "M3 12h18M3 6h18M3 18h18"
    }))), /*#__PURE__*/React.createElement("a", {
      href: "index.html",
      className: "flex items-center gap-2.5 group"
    }, /*#__PURE__*/React.createElement("div", {
      className: "w-9 h-9 rounded-xl flex items-center justify-center font-bold text-sm",
      style: {
        background: "var(--grad-hero)",
        color: "#fff"
      }
    }, "LA"), /*#__PURE__*/React.createElement("div", {
      className: "hidden sm:block leading-tight"
    }, /*#__PURE__*/React.createElement("div", {
      className: "font-bold tracking-tight text-[15px]"
    }, "Mastery Hub"), /*#__PURE__*/React.createElement("div", {
      className: "text-[11px]",
      style: {
        color: "var(--text-faded)"
      }
    }, "Linear Algebra"))), /*#__PURE__*/React.createElement("div", {
      className: "hidden sm:flex items-center gap-1.5 text-[12px]",
      style: {
        color: "var(--text-dim)"
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        color: "var(--text-faded)"
      }
    }, "\xB7"), window.MODULES.find(m => m.num === currentModule) && /*#__PURE__*/React.createElement("span", {
      className: "px-2.5 py-1 rounded-md",
      style: {
        background: "var(--accent-soft)",
        border: "1px solid var(--accent-border)",
        color: "var(--accent)",
        fontWeight: 600
      }
    }, "M", currentModule, " \xB7 ", (window.MODULES.find(m => m.num === currentModule) || {}).title)), /*#__PURE__*/React.createElement("div", {
      className: "ml-auto flex items-center gap-2"
    }, /*#__PURE__*/React.createElement(ThemeToggle, null))));
  }
  window.TopNav = TopNav;

  /* ────────────────────────────────────────────────────────────────
     PROSE HELPERS
     ──────────────────────────────────────────────────────────────── */
  const H2 = ({
    children
  }) => /*#__PURE__*/React.createElement("h2", {
    className: "text-2xl md:text-3xl font-bold tracking-tight mb-3",
    style: {
      color: "var(--text)"
    }
  }, children);
  const H3 = ({
    children
  }) => /*#__PURE__*/React.createElement("h3", {
    className: "text-xl md:text-[22px] font-semibold tracking-tight mt-7 mb-2",
    style: {
      color: "var(--text)"
    }
  }, children);
  const H4 = ({
    children
  }) => /*#__PURE__*/React.createElement("h4", {
    className: "text-base font-semibold mt-4 mb-1.5",
    style: {
      color: "var(--accent)"
    }
  }, children);
  const P = ({
    children
  }) => /*#__PURE__*/React.createElement("p", {
    className: "text-[17px] leading-[1.8]",
    style: {
      color: "var(--text)"
    }
  }, children);
  const UL = ({
    children
  }) => /*#__PURE__*/React.createElement("ul", {
    className: "list-disc list-outside ml-5 space-y-2 text-[17px] leading-relaxed",
    style: {
      color: "var(--text)"
    }
  }, children);
  const OL = ({
    children
  }) => /*#__PURE__*/React.createElement("ol", {
    className: "list-decimal list-outside ml-5 space-y-2 text-[17px] leading-relaxed",
    style: {
      color: "var(--text)"
    }
  }, children);
  const Li = ({
    children
  }) => /*#__PURE__*/React.createElement("li", {
    className: "marker:text-[var(--accent)]"
  }, children);
  const B = ({
    children
  }) => /*#__PURE__*/React.createElement("strong", {
    className: "font-semibold",
    style: {
      color: "var(--text)"
    }
  }, children);
  const Em = ({
    children
  }) => /*#__PURE__*/React.createElement("em", {
    className: "not-italic font-medium",
    style: {
      color: "var(--accent)"
    }
  }, children);
  const Code = ({
    children
  }) => /*#__PURE__*/React.createElement("code", {
    className: "font-mono text-[13.5px] px-1.5 py-0.5 rounded",
    style: {
      background: "var(--bg-elev-3)",
      color: "var(--accent-2)",
      border: "1px solid var(--border)"
    }
  }, children);
  window.H2 = H2;
  window.H3 = H3;
  window.H4 = H4;
  window.P = P;
  window.UL = UL;
  window.OL = OL;
  window.Li = Li;
  window.B = B;
  window.Em = Em;
  window.Code = Code;

  /* ────────────────────────────────────────────────────────────────
     CALLOUT
     ──────────────────────────────────────────────────────────────── */
  function Callout({
    kind = "info",
    title,
    children
  }) {
    const styles = {
      info: {
        bg: "var(--accent-soft)",
        bd: "var(--accent-border)",
        fg: "var(--accent)",
        icon: "🧭",
        label: "INSIGHT"
      },
      trap: {
        bg: "var(--warn-soft)",
        bd: "var(--warn-border)",
        fg: "var(--warn)",
        icon: "⚠",
        label: "GATE TRAP"
      },
      proof: {
        bg: "var(--accent-2-soft)",
        bd: "var(--accent-2-border)",
        fg: "var(--accent-2)",
        icon: "🔧",
        label: "PROOF"
      },
      ml: {
        bg: "var(--accent-3-soft)",
        bd: "var(--accent-3-border)",
        fg: "var(--accent-3)",
        icon: "🧠",
        label: "ML / AI BRIDGE"
      },
      recall: {
        bg: "var(--pink-soft)",
        bd: "var(--pink-border)",
        fg: "var(--pink)",
        icon: "📌",
        label: "RECALL"
      },
      danger: {
        bg: "var(--danger-soft)",
        bd: "var(--danger-border)",
        fg: "var(--danger)",
        icon: "⛔",
        label: "WATCH OUT"
      }
    };
    const s = styles[kind] || styles.info;
    return /*#__PURE__*/React.createElement("div", {
      className: "my-5 rounded-xl p-5",
      style: {
        background: s.bg,
        border: "1px solid " + s.bd
      }
    }, /*#__PURE__*/React.createElement("div", {
      className: "text-[11px] tracking-[0.18em] font-semibold mb-2 flex items-center gap-2",
      style: {
        color: s.fg
      }
    }, /*#__PURE__*/React.createElement("span", {
      className: "text-base"
    }, s.icon), title ? s.label + " · " + title : s.label), /*#__PURE__*/React.createElement("div", {
      className: "space-y-3 text-[16px] leading-relaxed",
      style: {
        color: "var(--text)"
      }
    }, children));
  }
  window.Callout = Callout;

  /* ────────────────────────────────────────────────────────────────
     CONCEPT CARD
     ──────────────────────────────────────────────────────────────── */
  function ConceptCard({
    id,
    label,
    title,
    why,
    moduleLabel,
    children
  }) {
    return /*#__PURE__*/React.createElement("section", {
      id: id,
      className: "max-w-5xl mx-auto px-5 py-8 fade-up"
    }, /*#__PURE__*/React.createElement("div", {
      className: "card p-6 md:p-9",
      style: {
        boxShadow: "var(--shadow-glow-accent)"
      }
    }, /*#__PURE__*/React.createElement("div", {
      className: "flex flex-wrap items-baseline gap-3 mb-3"
    }, /*#__PURE__*/React.createElement("span", {
      className: "text-xs tracking-[0.22em] font-semibold px-2.5 py-1 rounded-md",
      style: {
        color: "var(--accent)",
        border: "1px solid var(--accent-border)",
        background: "var(--accent-soft)"
      }
    }, "CONCEPT ", label), /*#__PURE__*/React.createElement("span", {
      className: "text-sm",
      style: {
        color: "var(--text-faded)"
      }
    }, "\xB7"), /*#__PURE__*/React.createElement("span", {
      className: "text-sm",
      style: {
        color: "var(--text-dim)"
      }
    }, moduleLabel || "Module")), /*#__PURE__*/React.createElement("h2", {
      className: "text-2xl md:text-3xl font-bold tracking-tight mb-3",
      style: {
        color: "var(--text)"
      }
    }, title), why && /*#__PURE__*/React.createElement("div", {
      className: "text-[17px] leading-relaxed mb-6 border-l-2 pl-4 italic font-serif",
      style: {
        borderColor: "var(--accent-border)",
        color: "var(--text-dim)"
      }
    }, why), /*#__PURE__*/React.createElement("div", {
      className: "space-y-5"
    }, children)));
  }
  window.ConceptCard = ConceptCard;

  /* ────────────────────────────────────────────────────────────────
     INTERACTIVE FRAME
     ──────────────────────────────────────────────────────────────── */
  function InteractiveFrame({
    name,
    whatAmISeeing,
    tryThis,
    children
  }) {
    return /*#__PURE__*/React.createElement("div", {
      className: "my-6 rounded-2xl overflow-hidden",
      style: {
        border: "1px solid var(--border-strong)",
        background: "var(--bg-elev-1)",
        boxShadow: "var(--shadow-glow-2)"
      }
    }, /*#__PURE__*/React.createElement("div", {
      className: "px-5 py-3 flex flex-wrap items-center gap-3",
      style: {
        borderBottom: "1px solid var(--border)",
        background: "linear-gradient(90deg, var(--accent-2-soft), var(--accent-soft))"
      }
    }, /*#__PURE__*/React.createElement("div", {
      className: "text-xs tracking-[0.2em] font-semibold flex items-center gap-1.5",
      style: {
        color: "var(--accent-2)"
      }
    }, /*#__PURE__*/React.createElement("svg", {
      viewBox: "0 0 24 24",
      fill: "none",
      stroke: "currentColor",
      strokeWidth: "2",
      strokeLinecap: "round",
      strokeLinejoin: "round",
      style: {
        width: 14,
        height: 14
      }
    }, /*#__PURE__*/React.createElement("path", {
      d: "M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"
    })), "INTERACTIVE"), /*#__PURE__*/React.createElement("div", {
      className: "font-semibold",
      style: {
        color: "var(--text)"
      }
    }, name)), /*#__PURE__*/React.createElement("div", {
      className: "p-5 md:p-6"
    }, children), /*#__PURE__*/React.createElement("div", {
      className: "grid md:grid-cols-2",
      style: {
        borderTop: "1px solid var(--border)"
      }
    }, /*#__PURE__*/React.createElement("div", {
      className: "p-4",
      style: {
        borderRight: "1px solid var(--border)"
      }
    }, /*#__PURE__*/React.createElement("div", {
      className: "text-[10px] tracking-[0.2em] font-semibold mb-1",
      style: {
        color: "var(--accent-2)"
      }
    }, "WHAT AM I SEEING?"), /*#__PURE__*/React.createElement("div", {
      className: "text-[15px] leading-relaxed",
      style: {
        color: "var(--text-dim)"
      }
    }, whatAmISeeing)), /*#__PURE__*/React.createElement("div", {
      className: "p-4"
    }, /*#__PURE__*/React.createElement("div", {
      className: "text-[10px] tracking-[0.2em] font-semibold mb-1",
      style: {
        color: "var(--accent)"
      }
    }, "TRY THIS"), /*#__PURE__*/React.createElement("div", {
      className: "text-[15px] leading-relaxed",
      style: {
        color: "var(--text-dim)"
      }
    }, tryThis))));
  }
  window.InteractiveFrame = InteractiveFrame;

  /* ────────────────────────────────────────────────────────────────
     PYQ
     ──────────────────────────────────────────────────────────────── */
  function PYQ({
    year,
    exam,
    marks,
    question,
    solution
  }) {
    const [open, setOpen] = useState(false);
    return /*#__PURE__*/React.createElement("div", {
      className: "my-5 rounded-xl p-5",
      style: {
        background: "var(--danger-soft)",
        border: "1px solid var(--danger-border)"
      }
    }, /*#__PURE__*/React.createElement("div", {
      className: "flex flex-wrap items-center gap-2 mb-3"
    }, /*#__PURE__*/React.createElement("span", {
      className: "text-xs px-2 py-1 rounded-md font-mono",
      style: {
        background: "var(--danger-soft)",
        color: "var(--danger)",
        border: "1px solid var(--danger-border)"
      }
    }, "GATE ", year), exam && /*#__PURE__*/React.createElement("span", {
      className: "text-xs px-2 py-1 rounded-md",
      style: {
        background: "var(--bg-elev-3)",
        color: "var(--text-dim)",
        border: "1px solid var(--border)"
      }
    }, exam), marks && /*#__PURE__*/React.createElement("span", {
      className: "text-xs px-2 py-1 rounded-md",
      style: {
        background: "var(--bg-elev-3)",
        color: "var(--text-dim)",
        border: "1px solid var(--border)"
      }
    }, marks, " marks"), /*#__PURE__*/React.createElement("span", {
      className: "text-[10px] tracking-[0.2em] font-semibold ml-auto",
      style: {
        color: "var(--danger)"
      }
    }, "PYQ")), /*#__PURE__*/React.createElement("div", {
      className: "text-[17px] leading-relaxed",
      style: {
        color: "var(--text)"
      }
    }, question), /*#__PURE__*/React.createElement("button", {
      onClick: () => setOpen(o => !o),
      className: "mt-4 text-sm px-3 py-1.5 rounded-md transition-colors",
      style: {
        background: "var(--danger-soft)",
        color: "var(--danger)",
        border: "1px solid var(--danger-border)"
      },
      onMouseEnter: e => e.target.style.background = "var(--danger-border)",
      onMouseLeave: e => e.target.style.background = "var(--danger-soft)"
    }, open ? "Hide solution ▲" : "Reveal full solution ▼"), open && /*#__PURE__*/React.createElement("div", {
      className: "mt-4 rounded-lg p-4 space-y-3 text-[16px] leading-relaxed fade-up",
      style: {
        background: "var(--bg-elev-1)",
        border: "1px solid var(--border)",
        color: "var(--text)"
      }
    }, solution));
  }
  window.PYQ = PYQ;

  /* ────────────────────────────────────────────────────────────────
     PROGRESS PILL (rebuildLabStorage)
     ──────────────────────────────────────────────────────────────── */
  const PROGRESS_STATES = [{
    key: "not",
    label: "Not Started",
    color: "var(--text-mute)"
  }, {
    key: "wip",
    label: "In Progress",
    color: "var(--warn)"
  }, {
    key: "done",
    label: "Done",
    color: "var(--accent-2)"
  }, {
    key: "revise",
    label: "Needs Revision",
    color: "var(--danger)"
  }, {
    key: "master",
    label: "Mastered",
    color: "var(--accent-3)"
  }];
  function ProgressPill({
    conceptId
  }) {
    const key = "la-hub::progress::" + conceptId;
    const [state, setStateRaw] = useState("not");
    useEffect(() => {
      try {
        const v = rebuildLabStorage.getItem(key);
        if (v) setStateRaw(v);
      } catch {}
    }, [key]);
    const set = k => {
      setStateRaw(k);
      try {
        rebuildLabStorage.setItem(key, k);
      } catch {}
    };
    return /*#__PURE__*/React.createElement("div", {
      className: "my-5 rounded-xl p-3 flex flex-wrap items-center gap-2",
      style: {
        border: "1px solid var(--border)",
        background: "var(--bg-elev-1)"
      }
    }, /*#__PURE__*/React.createElement("div", {
      className: "text-xs mr-2",
      style: {
        color: "var(--text-dim)"
      }
    }, "Status:"), PROGRESS_STATES.map(s => /*#__PURE__*/React.createElement("button", {
      key: s.key,
      onClick: () => set(s.key),
      className: "text-xs px-3 py-1.5 rounded-full flex items-center gap-1.5 transition-all",
      style: {
        border: "1px solid " + (state === s.key ? "var(--border-strong)" : "var(--border)"),
        background: state === s.key ? "var(--bg-elev-3)" : "transparent",
        color: state === s.key ? "var(--text)" : "var(--text-dim)"
      }
    }, /*#__PURE__*/React.createElement("span", {
      className: "w-1.5 h-1.5 rounded-full",
      style: {
        background: s.color
      }
    }), s.label)));
  }
  window.ProgressPill = ProgressPill;

  /* ────────────────────────────────────────────────────────────────
     HERO (configurable per module)
     ──────────────────────────────────────────────────────────────── */
  function Hero({
    moduleNum,
    totalModules,
    eyebrow,
    title,
    tagline,
    intro,
    concepts,
    stats
  }) {
    return /*#__PURE__*/React.createElement("section", {
      className: "relative overflow-hidden"
    }, /*#__PURE__*/React.createElement("div", {
      className: "grid-bg absolute inset-0",
      style: {
        opacity: 0.45
      }
    }), /*#__PURE__*/React.createElement("div", {
      className: "absolute inset-0",
      style: {
        background: "radial-gradient(800px 400px at 20% 0%, var(--accent-soft), transparent 60%), radial-gradient(600px 400px at 80% 20%, var(--accent-2-soft), transparent 60%)"
      }
    }), /*#__PURE__*/React.createElement("div", {
      className: "relative max-w-5xl mx-auto px-5 py-16 md:py-24"
    }, /*#__PURE__*/React.createElement("div", {
      className: "inline-flex items-center gap-2 text-xs px-3 py-1.5 rounded-full mb-6",
      style: {
        background: "var(--accent-soft)",
        border: "1px solid var(--accent-border)",
        color: "var(--accent)"
      }
    }, /*#__PURE__*/React.createElement("span", {
      className: "pulse-dot"
    }), " ", eyebrow || "MODULE " + moduleNum + " OF " + (totalModules || 8)), /*#__PURE__*/React.createElement("h1", {
      className: "text-4xl md:text-6xl font-extrabold tracking-tight mb-5 leading-[1.04]",
      style: {
        color: "var(--text)"
      }
    }, title, tagline && /*#__PURE__*/React.createElement("span", {
      className: "block gradient-text mt-1"
    }, tagline)), /*#__PURE__*/React.createElement("p", {
      className: "text-lg md:text-xl max-w-3xl leading-relaxed",
      style: {
        color: "var(--text-dim)"
      }
    }, intro), concepts && concepts.length > 0 && /*#__PURE__*/React.createElement("div", {
      className: "mt-9 grid md:grid-cols-2 gap-3"
    }, concepts.map(c => /*#__PURE__*/React.createElement("a", {
      key: c.id,
      href: "#" + c.id,
      className: "group rounded-xl p-4 transition-colors",
      style: {
        border: "1px solid var(--border)",
        background: "var(--bg-elev-1)"
      },
      onMouseEnter: e => {
        e.currentTarget.style.borderColor = "var(--accent-border)";
        e.currentTarget.style.background = "var(--accent-soft)";
      },
      onMouseLeave: e => {
        e.currentTarget.style.borderColor = "var(--border)";
        e.currentTarget.style.background = "var(--bg-elev-1)";
      }
    }, /*#__PURE__*/React.createElement("div", {
      className: "flex items-center gap-3"
    }, /*#__PURE__*/React.createElement("div", {
      className: "text-2xl font-mono",
      style: {
        color: "var(--accent)"
      }
    }, c.label), /*#__PURE__*/React.createElement("div", {
      className: "flex-1"
    }, /*#__PURE__*/React.createElement("div", {
      className: "font-semibold",
      style: {
        color: "var(--text)"
      }
    }, c.title), /*#__PURE__*/React.createElement("div", {
      className: "text-sm",
      style: {
        color: "var(--text-dim)"
      }
    }, c.desc)), /*#__PURE__*/React.createElement("div", {
      style: {
        color: "var(--text-faded)"
      }
    }, "\u2192"))))), stats && /*#__PURE__*/React.createElement("div", {
      className: "mt-8 flex flex-wrap gap-3 text-sm"
    }, /*#__PURE__*/React.createElement("div", {
      className: "flex items-center gap-2",
      style: {
        color: "var(--text-dim)"
      }
    }, /*#__PURE__*/React.createElement("span", {
      className: "pulse-dot"
    }), " ", stats))));
  }
  window.Hero = Hero;

  /* ────────────────────────────────────────────────────────────────
     MODULE FOOTER (Next module link + checklist)
     ──────────────────────────────────────────────────────────────── */
  function ModuleFooter({
    moduleNum,
    nextModuleTitle,
    nextModuleFile,
    checklist
  }) {
    return /*#__PURE__*/React.createElement("section", {
      className: "max-w-5xl mx-auto px-5 py-16"
    }, /*#__PURE__*/React.createElement("div", {
      className: "card p-6 md:p-9",
      style: {
        boxShadow: "var(--shadow-glow-2)"
      }
    }, /*#__PURE__*/React.createElement("div", {
      className: "text-xs tracking-[0.22em] font-semibold mb-3",
      style: {
        color: "var(--accent-2)"
      }
    }, "END OF MODULE ", moduleNum), /*#__PURE__*/React.createElement("h3", {
      className: "text-2xl md:text-3xl font-bold mb-3",
      style: {
        color: "var(--text)"
      }
    }, "You now have the building blocks."), /*#__PURE__*/React.createElement("p", {
      className: "leading-relaxed max-w-2xl mb-6",
      style: {
        color: "var(--text-dim)"
      }
    }, "When the items below feel automatic, you're ready for the next module."), checklist && /*#__PURE__*/React.createElement("div", {
      className: "grid md:grid-cols-2 gap-3 mb-6"
    }, checklist.map((t, i) => /*#__PURE__*/React.createElement("div", {
      key: i,
      className: "flex items-start gap-3 rounded-lg p-3",
      style: {
        border: "1px solid var(--border)",
        background: "var(--bg-elev-1)"
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        color: "var(--accent-2)",
        marginTop: 1
      }
    }, "\u2713"), /*#__PURE__*/React.createElement("span", {
      className: "text-sm",
      style: {
        color: "var(--text)"
      }
    }, t)))), nextModuleFile && /*#__PURE__*/React.createElement("a", {
      href: nextModuleFile,
      className: "inline-flex items-center gap-3 px-6 py-3 rounded-xl font-semibold transition-opacity",
      style: {
        background: "var(--grad-hero)",
        color: "#fff"
      },
      onMouseEnter: e => e.currentTarget.style.opacity = 0.9,
      onMouseLeave: e => e.currentTarget.style.opacity = 1
    }, "\u2192 Next Module: ", nextModuleTitle)), /*#__PURE__*/React.createElement("div", {
      className: "text-center text-xs mt-10",
      style: {
        color: "var(--text-faded)"
      }
    }, "Built for GATE CS \xB7 GATE DA \xB7 IIITH PGEE preparation"));
  }
  window.ModuleFooter = ModuleFooter;

  /* ────────────────────────────────────────────────────────────────
     VECTOR CANVAS HELPER (2D)
     ──────────────────────────────────────────────────────────────── */
  function VectorCanvas({
    width = 460,
    height = 460,
    range = 6,
    vectors = [],
    extras = null,
    onDrag = null,
    draggable = []
  }) {
    const cx = width / 2,
      cy = height / 2;
    const scale = width / 2 / range;
    const svgRef = useRef(null);
    const [dragging, setDragging] = useState(null);
    const toPx = (x, y) => [cx + x * scale, cy - y * scale];
    const fromPx = (clientX, clientY) => {
      const rect = svgRef.current.getBoundingClientRect();
      const sx = width / rect.width,
        sy = height / rect.height;
      const x = ((clientX - rect.left) * sx - cx) / scale;
      const y = -((clientY - rect.top) * sy - cy) / scale;
      const clamp = v => Math.max(-range + 0.1, Math.min(range - 0.1, v));
      return [clamp(x), clamp(y)];
    };
    const onMouseDown = e => {
      if (!onDrag || !draggable.length) return;
      const [x, y] = fromPx(e.clientX, e.clientY);
      let best = null,
        bestDist = Infinity;
      draggable.forEach(d => {
        const dist = Math.hypot(x - d.vec[0], y - d.vec[1]);
        if (dist < bestDist) {
          bestDist = dist;
          best = d;
        }
      });
      if (bestDist < 0.6 && best) setDragging(best.id);
    };
    const onMove = e => {
      if (!dragging || !onDrag) return;
      const t = e.touches ? e.touches[0] : e;
      const [x, y] = fromPx(t.clientX, t.clientY);
      onDrag(dragging, [+x.toFixed(2), +y.toFixed(2)]);
    };
    const onUp = () => setDragging(null);
    const colorPalette = ["var(--accent)", "var(--accent-2)", "var(--accent-3)", "var(--warn)", "var(--pink)", "var(--danger)", "var(--info)"];
    return /*#__PURE__*/React.createElement("svg", {
      ref: svgRef,
      viewBox: "0 0 " + width + " " + height,
      className: "vector-svg touch-none select-none w-full",
      style: {
        maxWidth: width + "px"
      },
      onMouseDown: onMouseDown,
      onMouseMove: onMove,
      onMouseUp: onUp,
      onMouseLeave: onUp,
      onTouchStart: e => {
        const t = e.touches[0];
        if (!onDrag || !draggable.length) return;
        const [x, y] = fromPx(t.clientX, t.clientY);
        let best = null,
          bestDist = Infinity;
        draggable.forEach(d => {
          const dist = Math.hypot(x - d.vec[0], y - d.vec[1]);
          if (dist < bestDist) {
            bestDist = dist;
            best = d;
          }
        });
        if (bestDist < 0.8 && best) setDragging(best.id);
      },
      onTouchMove: onMove,
      onTouchEnd: onUp
    }, /*#__PURE__*/React.createElement("defs", null, colorPalette.map((c, i) => /*#__PURE__*/React.createElement("marker", {
      key: i,
      id: "vc-arr-" + i,
      viewBox: "0 0 10 10",
      refX: "8",
      refY: "5",
      markerWidth: "7",
      markerHeight: "7",
      orient: "auto-start-reverse"
    }, /*#__PURE__*/React.createElement("path", {
      d: "M0,0 L10,5 L0,10 z",
      fill: c
    })))), Array.from({
      length: 2 * range + 1
    }, (_, i) => i - range).filter(i => i !== 0).map(i => {
      const [x1, y1] = toPx(i, -range),
        [x2, y2] = toPx(i, range);
      const [x3, y3] = toPx(-range, i),
        [x4, y4] = toPx(range, i);
      return /*#__PURE__*/React.createElement("g", {
        key: i
      }, /*#__PURE__*/React.createElement("line", {
        x1: x1,
        y1: y1,
        x2: x2,
        y2: y2,
        stroke: "var(--canvas-grid)"
      }), /*#__PURE__*/React.createElement("line", {
        x1: x3,
        y1: y3,
        x2: x4,
        y2: y4,
        stroke: "var(--canvas-grid)"
      }));
    }), /*#__PURE__*/React.createElement("line", {
      x1: 0,
      y1: cy,
      x2: width,
      y2: cy,
      stroke: "var(--canvas-axis)",
      strokeWidth: "1"
    }), /*#__PURE__*/React.createElement("line", {
      x1: cx,
      y1: 0,
      x2: cx,
      y2: height,
      stroke: "var(--canvas-axis)",
      strokeWidth: "1"
    }), /*#__PURE__*/React.createElement("text", {
      x: width - 12,
      y: cy - 6,
      textAnchor: "end",
      fontSize: "11",
      fill: "var(--canvas-text)"
    }, "x"), /*#__PURE__*/React.createElement("text", {
      x: cx + 8,
      y: 14,
      fontSize: "11",
      fill: "var(--canvas-text)"
    }, "y"), extras, vectors.map((v, i) => {
      const colorIdx = v.colorIdx != null ? v.colorIdx : i % colorPalette.length;
      const color = v.color || colorPalette[colorIdx];
      const [px, py] = toPx(v.vec[0], v.vec[1]);
      return /*#__PURE__*/React.createElement("g", {
        key: "vec-" + i
      }, /*#__PURE__*/React.createElement("line", {
        x1: cx,
        y1: cy,
        x2: px,
        y2: py,
        stroke: color,
        strokeWidth: v.thick || 2.5,
        strokeDasharray: v.dashed ? "5 4" : "none",
        opacity: v.opacity != null ? v.opacity : 1,
        markerEnd: "url(#vc-arr-" + colorIdx + ")"
      }), v.label && /*#__PURE__*/React.createElement("text", {
        x: px + 10 * Math.sign(v.vec[0] || 1),
        y: py - 8 * Math.sign(v.vec[1] || 1),
        fontSize: "13",
        fontWeight: "700",
        fill: color
      }, v.label), v.dot !== false && /*#__PURE__*/React.createElement("circle", {
        cx: px,
        cy: py,
        r: "4.5",
        fill: color,
        stroke: "var(--canvas-bg)",
        strokeWidth: "2"
      }));
    }));
  }
  window.VectorCanvas = VectorCanvas;

  /* ────────────────────────────────────────────────────────────────
     ERROR BOUNDARY
     ──────────────────────────────────────────────────────────────── */
  class ErrorBoundary extends React.Component {
    constructor(props) {
      super(props);
      this.state = {
        error: null
      };
    }
    static getDerivedStateFromError(error) {
      return {
        error
      };
    }
    componentDidCatch(error, info) {
      console.error("Render error:", error, info);
    }
    render() {
      if (this.state.error) {
        return /*#__PURE__*/React.createElement("div", {
          style: {
            padding: 32,
            margin: 24,
            borderRadius: 12,
            background: "var(--bg-elev-1)",
            color: "var(--danger)",
            border: "1px solid var(--danger-border)",
            fontFamily: "var(--font-mono)"
          }
        }, /*#__PURE__*/React.createElement("h2", {
          style: {
            fontSize: 18,
            marginBottom: 12
          }
        }, "Render error"), /*#__PURE__*/React.createElement("pre", {
          style: {
            whiteSpace: "pre-wrap",
            fontSize: 12,
            color: "var(--text)"
          }
        }, String(this.state.error && this.state.error.stack || this.state.error)));
      }
      return this.props.children;
    }
  }
  window.ErrorBoundary = ErrorBoundary;

  /* ────────────────────────────────────────────────────────────────
     LOADING HIDER (called when App mounts)
     ──────────────────────────────────────────────────────────────── */
  window.hideLoading = function () {
    const l = document.getElementById("loading");
    if (l) {
      l.classList.add("hide");
      setTimeout(() => l.remove(), 500);
    }
  };

  /* ────────────────────────────────────────────────────────────────
     NUMBER INPUT (themed)
     ──────────────────────────────────────────────────────────────── */
  function NumInput({
    value,
    onChange,
    step = 0.1,
    width = 64
  }) {
    return /*#__PURE__*/React.createElement("input", {
      type: "number",
      step: step,
      value: value,
      onChange: e => onChange(+e.target.value),
      style: {
        width
      }
    });
  }
  window.NumInput = NumInput;

  /* ────────────────────────────────────────────────────────────────
     MOUNT HELPER
     ──────────────────────────────────────────────────────────────── */
  window.mountApp = function (AppComponent, currentModule) {
    const start = () => {
      const RootComponent = () => /*#__PURE__*/React.createElement(SidebarProvider, {
        currentModule: currentModule || 0
      }, /*#__PURE__*/React.createElement(Sidebar, null), /*#__PURE__*/React.createElement(AppComponent, null));
      ReactDOM.createRoot(document.getElementById("root")).render(/*#__PURE__*/React.createElement(ErrorBoundary, null, /*#__PURE__*/React.createElement(RootComponent, null)));
    };
    if (window.katex) start();else {
      const check = setInterval(() => {
        if (window.katex) {
          clearInterval(check);
          start();
        }
      }, 80);
      setTimeout(() => {
        clearInterval(check);
        start();
      }, 4000);
    }
  };
})();

/* ===== MODULE 1 CONTENT ===== */

(function () {
  const {
    useState,
    useEffect,
    useMemo,
    useRef,
    useCallback
  } = React;

  /* ════════════════════════════════════════════════════════════════
     PROBLEM LAB — SHARED COMPONENTS & STATE
     ════════════════════════════════════════════════════════════════ */

  const MODULE_NUM = 1;

  /* rebuildLabStorage helpers ─────────────────────────────────────────── */
  const lsGet = (k, fallback) => {
    try {
      const v = rebuildLabStorage.getItem(k);
      return v ? JSON.parse(v) : fallback;
    } catch {
      return fallback;
    }
  };
  const lsSet = (k, v) => {
    try {
      rebuildLabStorage.setItem(k, JSON.stringify(v));
    } catch {}
  };
  function useConceptProgress(conceptNum, totalProblems) {
    const aKey = "gate_la_m" + MODULE_NUM + "_c" + conceptNum + "_attempted";
    const cKey = "gate_la_m" + MODULE_NUM + "_c" + conceptNum + "_correct";
    const hKey = "gate_la_m" + MODULE_NUM + "_c" + conceptNum + "_hints";
    const [attempted, setAttempted] = useState(() => lsGet(aKey, []));
    const [correct, setCorrect] = useState(() => lsGet(cKey, []));
    const [hints, setHints] = useState(() => lsGet(hKey, {}));
    const markAttempt = (pid, didCorrect) => {
      setAttempted(prev => {
        if (prev.includes(pid)) return prev;
        const next = [...prev, pid];
        lsSet(aKey, next);
        return next;
      });
      if (didCorrect) {
        setCorrect(prev => {
          if (prev.includes(pid)) return prev;
          const next = [...prev, pid];
          lsSet(cKey, next);
          return next;
        });
      }
    };
    const useHint = pid => {
      setHints(prev => {
        const next = {
          ...prev,
          [pid]: (prev[pid] || 0) + 1
        };
        lsSet(hKey, next);
        return next;
      });
    };
    return {
      attempted,
      correct,
      hints,
      markAttempt,
      useHint,
      totalProblems
    };
  }

  /* ────────────────────────────────────────────────────────────────
     BADGES (Difficulty, Type, Time, Tags)
     ──────────────────────────────────────────────────────────────── */
  function DiffBadge({
    level
  }) {
    const labels = {
      easy: "EASY",
      medium: "MEDIUM",
      hard: "HARD",
      killer: "KILLER"
    };
    return /*#__PURE__*/React.createElement("span", {
      className: "text-[10.5px] tracking-[0.15em] font-bold px-2 py-1 rounded-md pl-difficulty-" + level
    }, labels[level]);
  }
  function TypeBadge({
    type
  }) {
    if (type === "pyq") return /*#__PURE__*/React.createElement("span", {
      className: "text-[10.5px] tracking-[0.15em] font-bold px-2 py-1 rounded-md pl-type-pyq"
    }, "\u2605 GATE PYQ");
    return /*#__PURE__*/React.createElement("span", {
      className: "text-[10.5px] tracking-[0.15em] font-bold px-2 py-1 rounded-md pl-type-" + type
    }, type === "mcq" ? "MCQ" : "NAT");
  }
  function MetaPill({
    children,
    mono = false
  }) {
    return /*#__PURE__*/React.createElement("span", {
      className: "text-[11px] px-2 py-1 rounded-md " + (mono ? "font-mono " : ""),
      style: {
        background: "var(--bg-elev-3)",
        color: "var(--text-dim)",
        border: "1px solid var(--border)"
      }
    }, children);
  }
  function ConceptTag({
    children
  }) {
    return /*#__PURE__*/React.createElement("span", {
      className: "text-[11px] px-2 py-1 rounded-md font-mono",
      style: {
        background: "var(--accent-soft)",
        color: "var(--accent)",
        border: "1px solid var(--accent-border)"
      }
    }, children);
  }

  /* ────────────────────────────────────────────────────────────────
     LAYER HEADER
     ──────────────────────────────────────────────────────────────── */
  function LayerHeader({
    num,
    title,
    subtitle
  }) {
    return /*#__PURE__*/React.createElement("div", {
      className: "mt-10 mb-5"
    }, /*#__PURE__*/React.createElement("div", {
      className: "pl-layer-header"
    }, /*#__PURE__*/React.createElement("div", {
      className: "pl-layer-num"
    }, "L", num), /*#__PURE__*/React.createElement("div", {
      className: "pl-layer-title"
    }, title)), subtitle && /*#__PURE__*/React.createElement("div", {
      className: "text-[14px] ml-12",
      style: {
        color: "var(--text-dim)"
      }
    }, subtitle));
  }

  /* ────────────────────────────────────────────────────────────────
     PATTERN CARD (Layer 1)
     ──────────────────────────────────────────────────────────────── */
  function PatternCard({
    idx,
    pattern
  }) {
    return /*#__PURE__*/React.createElement("div", {
      className: "rounded-xl p-5 mb-4 pl-prose",
      style: {
        background: "var(--bg-elev-1)",
        border: "1px solid var(--border)"
      }
    }, /*#__PURE__*/React.createElement("div", {
      className: "flex flex-wrap items-baseline gap-3 mb-3"
    }, /*#__PURE__*/React.createElement("span", {
      className: "text-[10.5px] tracking-[0.18em] font-bold px-2 py-1 rounded-md",
      style: {
        background: "var(--accent-soft)",
        color: "var(--accent)",
        border: "1px solid var(--accent-border)"
      }
    }, "PATTERN ", idx), /*#__PURE__*/React.createElement("span", {
      className: "text-[17px] font-semibold",
      style: {
        color: "var(--text)"
      }
    }, pattern.name), /*#__PURE__*/React.createElement("span", {
      className: "ml-auto text-[11px] px-2 py-1 rounded-md font-mono",
      style: {
        background: "var(--bg-elev-3)",
        color: "var(--text-dim)",
        border: "1px solid var(--border)"
      }
    }, "\u23F1 ~", pattern.timeBudget, "s"), /*#__PURE__*/React.createElement("span", {
      className: "text-[11px] px-2 py-1 rounded-md",
      style: {
        background: pattern.frequency === "Very Frequent" ? "rgba(239,68,68,0.12)" : pattern.frequency === "Frequent" ? "rgba(249,115,22,0.12)" : pattern.frequency === "Occasional" ? "rgba(234,179,8,0.12)" : "rgba(148,163,184,0.12)",
        color: pattern.frequency === "Very Frequent" ? "#ef4444" : pattern.frequency === "Frequent" ? "#f97316" : pattern.frequency === "Occasional" ? "#eab308" : "#94a3b8",
        border: "1px solid currentColor"
      }
    }, pattern.frequency)), /*#__PURE__*/React.createElement("div", {
      className: "grid md:grid-cols-2 gap-3 text-[13.5px] leading-relaxed"
    }, /*#__PURE__*/React.createElement("div", {
      className: "rounded-lg p-3",
      style: {
        background: "var(--bg-elev-2)",
        border: "1px solid var(--border)"
      }
    }, /*#__PURE__*/React.createElement("div", {
      className: "text-[10px] tracking-[0.18em] font-semibold mb-1",
      style: {
        color: "var(--accent-2)"
      }
    }, "SURFACE APPEARANCE"), /*#__PURE__*/React.createElement("div", {
      style: {
        color: "var(--text)"
      }
    }, pattern.surface)), /*#__PURE__*/React.createElement("div", {
      className: "rounded-lg p-3",
      style: {
        background: "var(--bg-elev-2)",
        border: "1px solid var(--border)"
      }
    }, /*#__PURE__*/React.createElement("div", {
      className: "text-[10px] tracking-[0.18em] font-semibold mb-1",
      style: {
        color: "var(--pink)"
      }
    }, "WHAT IT'S ACTUALLY TESTING"), /*#__PURE__*/React.createElement("div", {
      style: {
        color: "var(--text)"
      }
    }, pattern.testing))), /*#__PURE__*/React.createElement("div", {
      className: "mt-3 rounded-lg p-3",
      style: {
        background: "var(--bg-elev-2)",
        border: "1px solid var(--border)"
      }
    }, /*#__PURE__*/React.createElement("div", {
      className: "text-[10px] tracking-[0.18em] font-semibold mb-2",
      style: {
        color: "var(--warn)"
      }
    }, "SIGNAL WORDS"), /*#__PURE__*/React.createElement("div", {
      className: "flex flex-wrap gap-2"
    }, pattern.signals.map((s, i) => /*#__PURE__*/React.createElement("code", {
      key: i,
      className: "font-mono text-[12px] px-2 py-1 rounded",
      style: {
        background: "var(--bg-elev-3)",
        color: "var(--warn)",
        border: "1px solid var(--warn-border)"
      }
    }, s)))), /*#__PURE__*/React.createElement("div", {
      className: "mt-3 rounded-lg p-3",
      style: {
        background: "var(--accent-soft)",
        border: "1px solid var(--accent-border)"
      }
    }, /*#__PURE__*/React.createElement("div", {
      className: "text-[10px] tracking-[0.18em] font-semibold mb-1",
      style: {
        color: "var(--accent)"
      }
    }, "FIRST MOVE (TOP-RANKER REFLEX)"), /*#__PURE__*/React.createElement("div", {
      className: "text-[14px]",
      style: {
        color: "var(--text)"
      }
    }, pattern.firstMove)));
  }

  /* ────────────────────────────────────────────────────────────────
     PROBLEM CARD (Layer 2)
     ──────────────────────────────────────────────────────────────── */
  function ProblemCard({
    p,
    idx,
    progress
  }) {
    const [selected, setSelected] = useState(null);
    const [natValue, setNatValue] = useState("");
    const [submitted, setSubmitted] = useState(false);
    const [isCorrect, setIsCorrect] = useState(false);
    const [attempts, setAttempts] = useState(0);
    const [hintsShown, setHintsShown] = useState(0);
    const [showFullSolution, setShowFullSolution] = useState(false);
    const [flashKey, setFlashKey] = useState(0);
    const isPYQ = p.type === "pyq";
    const checkAnswer = () => {
      let ok = false;
      if (p.kind === "mcq") {
        ok = selected === p.answer;
      } else {
        const userVal = parseFloat(natValue);
        if (!isNaN(userVal)) {
          const tol = p.tolerance != null ? p.tolerance : 0.01;
          ok = Math.abs(userVal - p.answer) <= tol;
        }
      }
      setIsCorrect(ok);
      setSubmitted(true);
      setAttempts(a => a + 1);
      setFlashKey(k => k + 1);
      progress.markAttempt(p.id, ok);
      if (!ok && attempts + 1 >= 2) setShowFullSolution(true);
    };
    const tryAgain = () => {
      setSubmitted(false);
      setIsCorrect(false);
      setSelected(null);
      setNatValue("");
    };
    const revealHint = () => {
      if (hintsShown < (p.hints?.length || 0)) {
        setHintsShown(hintsShown + 1);
        progress.useHint(p.id);
      }
    };
    const isCompleted = progress.correct.includes(p.id);
    return /*#__PURE__*/React.createElement("div", {
      key: flashKey,
      className: "rounded-xl p-5 mb-5 " + (submitted ? isCorrect ? "pl-correct" : "pl-wrong" : ""),
      style: {
        background: "var(--bg-elev-1)",
        border: "1px solid " + (isCompleted ? "rgba(34,197,94,0.4)" : "var(--border)")
      }
    }, /*#__PURE__*/React.createElement("div", {
      className: "flex flex-wrap items-center gap-2 mb-3"
    }, /*#__PURE__*/React.createElement("span", {
      className: "text-[10.5px] tracking-[0.18em] font-bold px-2 py-1 rounded-md font-mono",
      style: {
        background: "var(--bg-elev-3)",
        color: "var(--text-dim)",
        border: "1px solid var(--border)"
      }
    }, "Q", idx), /*#__PURE__*/React.createElement(DiffBadge, {
      level: p.difficulty
    }), /*#__PURE__*/React.createElement(TypeBadge, {
      type: isPYQ ? "pyq" : p.kind
    }), isPYQ && p.pyqYear && /*#__PURE__*/React.createElement(MetaPill, {
      mono: true
    }, "GATE CS ", p.pyqYear), /*#__PURE__*/React.createElement(MetaPill, null, p.marks, "-mark style"), /*#__PURE__*/React.createElement(MetaPill, {
      mono: true
    }, "\u23F1 ~", p.timeTarget, "s"), isCompleted && /*#__PURE__*/React.createElement("span", {
      className: "text-[10.5px] tracking-[0.18em] font-bold px-2 py-1 rounded-md ml-auto",
      style: {
        background: "rgba(34,197,94,0.15)",
        color: "#22c55e",
        border: "1px solid rgba(34,197,94,0.4)"
      }
    }, "\u2713 SOLVED")), /*#__PURE__*/React.createElement("div", {
      className: "flex flex-wrap gap-2 mb-3"
    }, p.tags.map((t, i) => /*#__PURE__*/React.createElement(ConceptTag, {
      key: i
    }, t))), p.kind === "mcq" && /*#__PURE__*/React.createElement("div", {
      className: "pl-neg-banner mb-3"
    }, "\u26A0 Negative marking: \u22121/3 mark for wrong answer"), p.skipSignal && /*#__PURE__*/React.createElement("div", {
      className: "mb-3"
    }, /*#__PURE__*/React.createElement("span", {
      className: p.skipSignal.type === "attempt" ? "pl-skip-attempt" : "pl-skip-skip"
    }, p.skipSignal.type === "attempt" ? "✓ " : "💡 ", p.skipSignal.text)), /*#__PURE__*/React.createElement("div", {
      className: "text-[15px] leading-relaxed mb-4 p-4 rounded-lg pl-prose",
      style: {
        background: "var(--bg-elev-2)",
        color: "var(--text)",
        border: "1px solid var(--border)"
      }
    }, p.statement), p.kind === "mcq" ? /*#__PURE__*/React.createElement("div", {
      className: "space-y-2 mb-3"
    }, p.options.map((opt, i) => {
      const letter = String.fromCharCode(65 + i);
      let cls = "pl-option-btn";
      if (!submitted && selected === letter) cls += " selected";
      if (submitted) {
        if (letter === p.answer) cls += " correct";else if (letter === selected) cls += " wrong-choice";
      }
      return /*#__PURE__*/React.createElement("button", {
        key: i,
        className: cls,
        disabled: submitted,
        onClick: () => setSelected(letter)
      }, /*#__PURE__*/React.createElement("span", {
        className: "pl-option-letter"
      }, letter), /*#__PURE__*/React.createElement("span", {
        className: "flex-1"
      }, opt), submitted && letter === p.answer && /*#__PURE__*/React.createElement("span", {
        style: {
          color: "#22c55e"
        }
      }, "\u2713"), submitted && letter === selected && letter !== p.answer && /*#__PURE__*/React.createElement("span", {
        style: {
          color: "#fb7185"
        }
      }, "\u2717"));
    })) : /*#__PURE__*/React.createElement("div", {
      className: "mb-3"
    }, /*#__PURE__*/React.createElement("label", {
      className: "text-[12px] mb-1 block",
      style: {
        color: "var(--text-dim)"
      }
    }, "Numerical Answer (NAT \u2014 no options)"), /*#__PURE__*/React.createElement("input", {
      type: "number",
      step: "any",
      className: "pl-nat-input",
      value: natValue,
      disabled: submitted,
      onChange: e => setNatValue(e.target.value),
      placeholder: "Enter your answer..."
    })), !submitted && /*#__PURE__*/React.createElement("div", {
      className: "flex items-center gap-3"
    }, /*#__PURE__*/React.createElement("button", {
      className: "pl-submit-btn",
      disabled: p.kind === "mcq" ? !selected : natValue === "",
      onClick: checkAnswer
    }, "Submit Answer"), hintsShown > 0 && /*#__PURE__*/React.createElement("span", {
      className: "text-[11px]",
      style: {
        color: "var(--text-dim)"
      }
    }, "Hints used: ", hintsShown, "/", p.hints?.length || 0), p.hints && p.hints.length > 0 && hintsShown < p.hints.length && /*#__PURE__*/React.createElement("button", {
      className: "text-[13px] px-3 py-1.5 rounded-md transition-colors",
      style: {
        border: "1px solid var(--accent-2-border)",
        color: "var(--accent-2)",
        background: "var(--accent-2-soft)"
      },
      onClick: revealHint
    }, "Show Hint ", hintsShown + 1)), hintsShown > 0 && !submitted && /*#__PURE__*/React.createElement("div", {
      className: "mt-4 space-y-2"
    }, p.hints.slice(0, hintsShown).map((h, i) => /*#__PURE__*/React.createElement("div", {
      key: i,
      className: "pl-hint-box pl-prose"
    }, /*#__PURE__*/React.createElement("div", {
      className: "text-[10px] tracking-[0.18em] font-semibold mb-1",
      style: {
        color: "var(--accent-2)"
      }
    }, "HINT ", i + 1, " \xB7 ", h.label), /*#__PURE__*/React.createElement("div", {
      className: "text-[14px]"
    }, h.text)))), submitted && /*#__PURE__*/React.createElement("div", {
      className: "mt-4"
    }, /*#__PURE__*/React.createElement("div", {
      className: "flex flex-wrap items-center gap-3 mb-3"
    }, isCorrect ? /*#__PURE__*/React.createElement("span", {
      className: "text-[12px] tracking-[0.15em] font-bold px-3 py-1.5 rounded-md",
      style: {
        background: "rgba(34,197,94,0.15)",
        color: "#22c55e",
        border: "1px solid rgba(34,197,94,0.4)"
      }
    }, "\u2713 CORRECT") : /*#__PURE__*/React.createElement("span", {
      className: "text-[12px] tracking-[0.15em] font-bold px-3 py-1.5 rounded-md",
      style: {
        background: "rgba(239,68,68,0.15)",
        color: "#fb7185",
        border: "1px solid rgba(239,68,68,0.4)"
      }
    }, "\u2717 INCORRECT"), !isCorrect && /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("button", {
      className: "text-[13px] px-3 py-1.5 rounded-md",
      style: {
        border: "1px solid var(--accent-border)",
        color: "var(--accent)",
        background: "var(--accent-soft)"
      },
      onClick: tryAgain
    }, "Try Again"), p.hints && p.hints.length > 0 && hintsShown < p.hints.length && !showFullSolution && /*#__PURE__*/React.createElement("button", {
      className: "text-[13px] px-3 py-1.5 rounded-md",
      style: {
        border: "1px solid var(--accent-2-border)",
        color: "var(--accent-2)",
        background: "var(--accent-2-soft)"
      },
      onClick: () => {
        revealHint();
        setSubmitted(false);
      }
    }, "Show Hint"), !showFullSolution && attempts >= 2 && /*#__PURE__*/React.createElement("button", {
      className: "text-[13px] px-3 py-1.5 rounded-md",
      style: {
        border: "1px solid var(--danger-border)",
        color: "var(--danger)",
        background: "var(--danger-soft)"
      },
      onClick: () => setShowFullSolution(true)
    }, "Show Full Solution"), !showFullSolution && /*#__PURE__*/React.createElement("button", {
      className: "text-[13px] px-3 py-1.5 rounded-md",
      style: {
        border: "1px solid var(--border-strong)",
        color: "var(--text-dim)",
        background: "var(--bg-elev-2)"
      },
      onClick: () => setShowFullSolution(true)
    }, "Reveal Solution"))), (isCorrect || showFullSolution) && /*#__PURE__*/React.createElement(SolutionPanel, {
      p: p,
      wasCorrect: isCorrect
    })));
  }

  /* ────────────────────────────────────────────────────────────────
     SOLUTION PANEL
     ──────────────────────────────────────────────────────────────── */
  function SolutionPanel({
    p,
    wasCorrect
  }) {
    return /*#__PURE__*/React.createElement("div", {
      className: "rounded-xl p-5 mt-3 pl-prose",
      style: {
        background: "var(--bg-elev-2)",
        border: "1px solid var(--accent-border)"
      }
    }, /*#__PURE__*/React.createElement("div", {
      className: "text-[10.5px] tracking-[0.2em] font-bold mb-3",
      style: {
        color: "var(--accent)"
      }
    }, "\uD83E\uDDE0 THINKING CHAIN \u2014 How a top ranker actually solves this"), /*#__PURE__*/React.createElement("div", {
      className: "space-y-3"
    }, p.solution.steps.map((s, i) => /*#__PURE__*/React.createElement("div", {
      key: i,
      className: "flex gap-3"
    }, /*#__PURE__*/React.createElement("div", {
      className: "flex-shrink-0 w-7 h-7 rounded-md flex items-center justify-center text-[12px] font-bold",
      style: {
        background: "var(--accent-soft)",
        color: "var(--accent)",
        border: "1px solid var(--accent-border)"
      }
    }, i + 1), /*#__PURE__*/React.createElement("div", {
      className: "flex-1"
    }, /*#__PURE__*/React.createElement("div", {
      className: "text-[11.5px] tracking-[0.18em] font-semibold mb-0.5",
      style: {
        color: "var(--accent-2)"
      }
    }, s.label), /*#__PURE__*/React.createElement("div", {
      className: "text-[14px] leading-relaxed",
      style: {
        color: "var(--text)",
        whiteSpace: "pre-line"
      }
    }, s.body))))), /*#__PURE__*/React.createElement("div", {
      className: "grid md:grid-cols-2 gap-3 mt-5"
    }, /*#__PURE__*/React.createElement("div", {
      className: "rounded-lg p-3",
      style: {
        background: "var(--accent-3-soft)",
        border: "1px solid var(--accent-3-border)"
      }
    }, /*#__PURE__*/React.createElement("div", {
      className: "text-[10px] tracking-[0.18em] font-semibold mb-1",
      style: {
        color: "var(--accent-3)"
      }
    }, "\u2713 GATE CHECK"), /*#__PURE__*/React.createElement("div", {
      className: "text-[13.5px]",
      style: {
        color: "var(--text)"
      }
    }, p.solution.gateCheck)), /*#__PURE__*/React.createElement("div", {
      className: "rounded-lg p-3",
      style: {
        background: "var(--warn-soft)",
        border: "1px solid var(--warn-border)"
      }
    }, /*#__PURE__*/React.createElement("div", {
      className: "text-[10px] tracking-[0.18em] font-semibold mb-1",
      style: {
        color: "var(--warn)"
      }
    }, "\u26A1 SPEED VERSION"), /*#__PURE__*/React.createElement("div", {
      className: "text-[13.5px]",
      style: {
        color: "var(--text)"
      }
    }, p.solution.speed))), /*#__PURE__*/React.createElement("div", {
      className: "mt-4 rounded-lg p-3",
      style: {
        background: "var(--danger-soft)",
        border: "1px solid var(--danger-border)"
      }
    }, /*#__PURE__*/React.createElement("div", {
      className: "text-[10px] tracking-[0.18em] font-semibold mb-1",
      style: {
        color: "var(--danger)"
      }
    }, "\u26A0 WHAT MADE THIS HARD"), /*#__PURE__*/React.createElement("div", {
      className: "text-[13.5px]",
      style: {
        color: "var(--text)"
      }
    }, p.solution.whatMadeHard)), /*#__PURE__*/React.createElement("div", {
      className: "mt-3 rounded-lg p-3",
      style: {
        background: "var(--pink-soft)",
        border: "1px solid var(--pink-border)"
      }
    }, /*#__PURE__*/React.createElement("div", {
      className: "text-[10px] tracking-[0.18em] font-semibold mb-1",
      style: {
        color: "var(--pink)"
      }
    }, "\uD83D\uDD01 GENERALIZATION"), /*#__PURE__*/React.createElement("div", {
      className: "text-[13.5px]",
      style: {
        color: "var(--text)"
      }
    }, p.solution.generalization)), p.solution.linkedConcept && /*#__PURE__*/React.createElement("div", {
      className: "mt-3 rounded-lg p-3",
      style: {
        background: "var(--info-soft)",
        border: "1px solid var(--info-border)"
      }
    }, /*#__PURE__*/React.createElement("div", {
      className: "text-[10px] tracking-[0.18em] font-semibold mb-1",
      style: {
        color: "var(--info)"
      }
    }, "\uD83D\uDD17 LINKED CONCEPT"), /*#__PURE__*/React.createElement("div", {
      className: "text-[13.5px]",
      style: {
        color: "var(--text)"
      }
    }, p.solution.linkedConcept)), p.kind === "mcq" && p.solution.negAdvisory && /*#__PURE__*/React.createElement("div", {
      className: "mt-3 rounded-lg p-3",
      style: {
        background: "rgba(69,26,3,0.4)",
        border: "1px solid rgba(251,191,36,0.3)"
      }
    }, /*#__PURE__*/React.createElement("div", {
      className: "text-[10px] tracking-[0.18em] font-semibold mb-1",
      style: {
        color: "#fbbf24"
      }
    }, "\uD83D\uDCCA NEGATIVE-MARKING ADVISORY"), /*#__PURE__*/React.createElement("div", {
      className: "text-[13.5px]",
      style: {
        color: "var(--text)"
      }
    }, p.solution.negAdvisory)));
  }

  /* ────────────────────────────────────────────────────────────────
     TECHNIQUE CARD (Layer 3)
     ──────────────────────────────────────────────────────────────── */
  function TechniqueCard({
    tech
  }) {
    const typeColors = {
      "Speed Shortcut": {
        bg: "rgba(34,211,238,0.1)",
        fg: "#22d3ee",
        bd: "rgba(34,211,238,0.35)"
      },
      "Trap Avoidance": {
        bg: "rgba(251,191,36,0.1)",
        fg: "#fbbf24",
        bd: "rgba(251,191,36,0.35)"
      },
      "Structural Insight": {
        bg: "rgba(167,139,250,0.1)",
        fg: "#a78bfa",
        bd: "rgba(167,139,250,0.35)"
      },
      "Verification Method": {
        bg: "rgba(52,211,153,0.1)",
        fg: "#34d399",
        bd: "rgba(52,211,153,0.35)"
      }
    };
    const c = typeColors[tech.type] || typeColors["Speed Shortcut"];
    return /*#__PURE__*/React.createElement("div", {
      className: "pl-tech-card mb-4 pl-prose"
    }, /*#__PURE__*/React.createElement("div", {
      className: "flex flex-wrap items-baseline gap-3 mb-3"
    }, /*#__PURE__*/React.createElement("div", {
      className: "text-[17px] font-semibold",
      style: {
        color: "var(--text)"
      }
    }, tech.name), /*#__PURE__*/React.createElement("span", {
      className: "text-[10.5px] tracking-[0.15em] font-bold px-2 py-1 rounded-md",
      style: {
        background: c.bg,
        color: c.fg,
        border: "1px solid " + c.bd
      }
    }, tech.type.toUpperCase()), /*#__PURE__*/React.createElement("span", {
      className: "ml-auto text-[11px] px-2 py-1 rounded-md",
      style: {
        background: tech.freq === "Very Frequent" ? "rgba(239,68,68,0.12)" : tech.freq === "Frequent" ? "rgba(249,115,22,0.12)" : tech.freq === "Occasional" ? "rgba(234,179,8,0.12)" : "rgba(148,163,184,0.12)",
        color: tech.freq === "Very Frequent" ? "#ef4444" : tech.freq === "Frequent" ? "#f97316" : tech.freq === "Occasional" ? "#eab308" : "#94a3b8",
        border: "1px solid currentColor"
      }
    }, tech.freq)), /*#__PURE__*/React.createElement("div", {
      className: "mb-3"
    }, /*#__PURE__*/React.createElement("div", {
      className: "text-[10px] tracking-[0.18em] font-semibold mb-1",
      style: {
        color: "var(--accent)"
      }
    }, "WHEN TO USE"), /*#__PURE__*/React.createElement("div", {
      className: "text-[14px]",
      style: {
        color: "var(--text)"
      }
    }, tech.when)), /*#__PURE__*/React.createElement("div", {
      className: "mb-3"
    }, /*#__PURE__*/React.createElement("div", {
      className: "text-[10px] tracking-[0.18em] font-semibold mb-1",
      style: {
        color: "var(--accent-2)"
      }
    }, "HOW IT WORKS"), /*#__PURE__*/React.createElement("ol", {
      className: "list-decimal list-outside ml-5 space-y-1.5 text-[14px]",
      style: {
        color: "var(--text)"
      }
    }, tech.steps.map((s, i) => /*#__PURE__*/React.createElement("li", {
      key: i
    }, s)))), /*#__PURE__*/React.createElement("div", {
      className: "grid md:grid-cols-2 gap-3 mb-3"
    }, /*#__PURE__*/React.createElement("div", {
      className: "rounded-lg p-3",
      style: {
        background: "var(--accent-3-soft)",
        border: "1px solid var(--accent-3-border)"
      }
    }, /*#__PURE__*/React.createElement("div", {
      className: "text-[10px] tracking-[0.18em] font-semibold mb-1",
      style: {
        color: "var(--accent-3)"
      }
    }, "\u26A1 SPEED CLAIM"), /*#__PURE__*/React.createElement("div", {
      className: "text-[13.5px]",
      style: {
        color: "var(--text)"
      }
    }, tech.speed)), /*#__PURE__*/React.createElement("div", {
      className: "rounded-lg p-3",
      style: {
        background: "var(--bg-elev-2)",
        border: "1px solid var(--border)"
      }
    }, /*#__PURE__*/React.createElement("div", {
      className: "text-[10px] tracking-[0.18em] font-semibold mb-1",
      style: {
        color: "var(--accent-2)"
      }
    }, "\uD83D\uDD2C MICRO-EXAMPLE"), /*#__PURE__*/React.createElement("div", {
      className: "text-[13px] font-mono whitespace-pre-line",
      style: {
        color: "var(--text)"
      }
    }, tech.example))), /*#__PURE__*/React.createElement("div", {
      className: "pl-danger-zone"
    }, /*#__PURE__*/React.createElement("div", {
      className: "text-[10px] tracking-[0.18em] font-semibold mb-1",
      style: {
        color: "#fb7185"
      }
    }, "\u26D4 DANGER ZONE \u2014 when this technique FAILS"), /*#__PURE__*/React.createElement("div", {
      className: "text-[13.5px]",
      style: {
        color: "var(--text)"
      }
    }, tech.danger)));
  }

  /* ────────────────────────────────────────────────────────────────
     MISTAKE CARD (Layer 4) with Spot-the-Error mode
     ──────────────────────────────────────────────────────────────── */
  function MistakeCard({
    mistake,
    idx
  }) {
    const [mode, setMode] = useState("read"); // "read" | "spot"
    const [clickedLine, setClickedLine] = useState(null);
    const [showFull, setShowFull] = useState(false);
    return /*#__PURE__*/React.createElement("div", {
      className: "pl-mistake-card mb-4 pl-prose"
    }, /*#__PURE__*/React.createElement("div", {
      className: "flex flex-wrap items-baseline gap-3 mb-3"
    }, /*#__PURE__*/React.createElement("span", {
      className: "text-[10.5px] tracking-[0.15em] font-bold px-2 py-1 rounded-md",
      style: {
        background: "var(--danger-soft)",
        color: "var(--danger)",
        border: "1px solid var(--danger-border)"
      }
    }, "MISTAKE ", idx), /*#__PURE__*/React.createElement("div", {
      className: "text-[17px] font-semibold",
      style: {
        color: "var(--text)"
      }
    }, mistake.name), /*#__PURE__*/React.createElement("span", {
      className: "text-[11px] px-2 py-1 rounded-md ml-auto",
      style: {
        background: mistake.frequency === "Very Common" ? "rgba(239,68,68,0.12)" : mistake.frequency === "Common" ? "rgba(249,115,22,0.12)" : "rgba(148,163,184,0.12)",
        color: mistake.frequency === "Very Common" ? "#ef4444" : mistake.frequency === "Common" ? "#f97316" : "#94a3b8",
        border: "1px solid currentColor"
      }
    }, mistake.frequency)), /*#__PURE__*/React.createElement("div", {
      className: "flex gap-2 mb-3"
    }, /*#__PURE__*/React.createElement("button", {
      className: "pl-tab-pill " + (mode === "read" ? "active" : ""),
      onClick: () => setMode("read")
    }, "\uD83D\uDCD6 Read"), /*#__PURE__*/React.createElement("button", {
      className: "pl-tab-pill " + (mode === "spot" ? "active" : ""),
      onClick: () => {
        setMode("spot");
        setClickedLine(null);
        setShowFull(false);
      }
    }, "\uD83C\uDFAF Spot the Error")), mode === "read" && /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("div", {
      className: "mb-3"
    }, /*#__PURE__*/React.createElement("div", {
      className: "text-[10px] tracking-[0.18em] font-semibold mb-1",
      style: {
        color: "var(--danger)"
      }
    }, "WRONG SOLUTION (looks plausible)"), /*#__PURE__*/React.createElement("div", {
      className: "pl-wrong-solution"
    }, mistake.wrong.map((line, i) => /*#__PURE__*/React.createElement("div", {
      key: i,
      className: i === mistake.errorLine ? "error-found" : "",
      style: {
        padding: "2px 4px"
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        color: "var(--text-faded)",
        marginRight: 8
      }
    }, (i + 1).toString().padStart(2, " "), "."), line)))), /*#__PURE__*/React.createElement("div", {
      className: "grid md:grid-cols-2 gap-3"
    }, /*#__PURE__*/React.createElement("div", {
      className: "rounded-lg p-3",
      style: {
        background: "var(--bg-elev-2)",
        border: "1px solid var(--danger-border)"
      }
    }, /*#__PURE__*/React.createElement("div", {
      className: "text-[10px] tracking-[0.18em] font-semibold mb-1",
      style: {
        color: "var(--danger)"
      }
    }, "\uD83D\uDCCD ERROR LOCATION"), /*#__PURE__*/React.createElement("div", {
      className: "text-[13.5px]",
      style: {
        color: "var(--text)"
      }
    }, "Line ", mistake.errorLine + 1, ": ", mistake.errorDescription)), /*#__PURE__*/React.createElement("div", {
      className: "rounded-lg p-3",
      style: {
        background: "var(--bg-elev-2)",
        border: "1px solid var(--warn-border)"
      }
    }, /*#__PURE__*/React.createElement("div", {
      className: "text-[10px] tracking-[0.18em] font-semibold mb-1",
      style: {
        color: "var(--warn)"
      }
    }, "\uD83E\uDDE0 ROOT CAUSE"), /*#__PURE__*/React.createElement("div", {
      className: "text-[13.5px]",
      style: {
        color: "var(--text)"
      }
    }, mistake.rootCause))), /*#__PURE__*/React.createElement("div", {
      className: "mt-3 rounded-lg p-3",
      style: {
        background: "var(--accent-3-soft)",
        border: "1px solid var(--accent-3-border)"
      }
    }, /*#__PURE__*/React.createElement("div", {
      className: "text-[10px] tracking-[0.18em] font-semibold mb-1",
      style: {
        color: "var(--accent-3)"
      }
    }, "\u2705 CORRECT REASONING"), /*#__PURE__*/React.createElement("div", {
      className: "text-[13.5px]",
      style: {
        color: "var(--text)"
      }
    }, mistake.correct)), /*#__PURE__*/React.createElement("div", {
      className: "mt-3 rounded-lg p-3",
      style: {
        background: "var(--accent-soft)",
        border: "1px solid var(--accent-border)"
      }
    }, /*#__PURE__*/React.createElement("div", {
      className: "text-[10px] tracking-[0.18em] font-semibold mb-1",
      style: {
        color: "var(--accent)"
      }
    }, "\uD83D\uDEE1 PREVENTION RULE (memorize this)"), /*#__PURE__*/React.createElement("div", {
      className: "text-[13.5px] italic",
      style: {
        color: "var(--text)"
      }
    }, mistake.prevention)), /*#__PURE__*/React.createElement("div", {
      className: "mt-3 flex gap-2 text-[12px]",
      style: {
        color: "var(--text-dim)"
      }
    }, /*#__PURE__*/React.createElement("span", {
      className: "px-2 py-1 rounded-md",
      style: {
        background: "var(--bg-elev-2)",
        border: "1px solid var(--border)"
      }
    }, "\uD83D\uDCB8 GATE Cost: ", mistake.gateCost))), mode === "spot" && /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("div", {
      className: "mb-2 text-[13px]",
      style: {
        color: "var(--text-dim)"
      }
    }, "\uD83D\uDC49 Click the line where you think the reasoning breaks."), /*#__PURE__*/React.createElement("div", {
      className: "pl-wrong-solution"
    }, mistake.wrong.map((line, i) => {
      let cls = "pl-wrong-line";
      if (clickedLine === i) {
        if (i === mistake.errorLine) cls += " error-found";else cls += "";
      }
      if (showFull && i === mistake.errorLine) cls += " error-found";
      return /*#__PURE__*/React.createElement("div", {
        key: i,
        className: cls,
        onClick: () => {
          if (clickedLine === null) {
            setClickedLine(i);
            setShowFull(true);
          }
        }
      }, /*#__PURE__*/React.createElement("span", {
        style: {
          color: "var(--text-faded)",
          marginRight: 8
        }
      }, (i + 1).toString().padStart(2, " "), "."), line, showFull && i === mistake.errorLine && /*#__PURE__*/React.createElement("span", {
        style: {
          color: "#fb7185",
          marginLeft: 8,
          fontWeight: 600
        }
      }, "\u2190 ERROR HERE"));
    })), clickedLine !== null && /*#__PURE__*/React.createElement("div", {
      className: "mt-3 rounded-lg p-3",
      style: {
        background: clickedLine === mistake.errorLine ? "var(--accent-3-soft)" : "var(--danger-soft)",
        border: "1px solid " + (clickedLine === mistake.errorLine ? "var(--accent-3-border)" : "var(--danger-border)")
      }
    }, clickedLine === mistake.errorLine ? /*#__PURE__*/React.createElement("div", {
      className: "text-[13.5px]",
      style: {
        color: "#22c55e"
      }
    }, "\u2713 Correct! You spotted the error on line ", mistake.errorLine + 1, ": ", mistake.errorDescription) : /*#__PURE__*/React.createElement("div", {
      className: "text-[13.5px]",
      style: {
        color: "var(--danger)"
      }
    }, "\u2717 Not quite. The actual error is on line ", mistake.errorLine + 1, ": ", mistake.errorDescription))));
  }

  /* ────────────────────────────────────────────────────────────────
     DRILL MODE (Layer 5)
     ──────────────────────────────────────────────────────────────── */
  function DrillMode({
    conceptNum,
    conceptTitle,
    problems
  }) {
    const TARGETS = {
      easy: 40,
      medium: 75,
      hard: 120,
      killer: 150
    };
    const lsKey = "gate_la_m" + MODULE_NUM + "_c" + conceptNum + "_drill_best";
    const streakKey = "gate_la_m" + MODULE_NUM + "_c" + conceptNum + "_drill_streak";
    const [phase, setPhase] = useState("idle"); // idle | running | review
    const [drill, setDrill] = useState([]);
    const [currentIdx, setCurrentIdx] = useState(0);
    const [results, setResults] = useState([]);
    const [timeLeft, setTimeLeft] = useState(0);
    const [questionStart, setQuestionStart] = useState(0);
    const [selected, setSelected] = useState(null);
    const [natVal, setNatVal] = useState("");
    const [feedback, setFeedback] = useState(null);
    const [paused, setPaused] = useState(false);
    const [bestRecord] = useState(() => lsGet(lsKey, null));
    const [streak] = useState(() => lsGet(streakKey, 0));
    const startDrill = () => {
      const shuffled = [...problems].sort(() => Math.random() - 0.5).slice(0, 5);
      setDrill(shuffled);
      setCurrentIdx(0);
      setResults([]);
      setSelected(null);
      setNatVal("");
      setFeedback(null);
      const first = shuffled[0];
      setTimeLeft(TARGETS[first.difficulty] || 60);
      setQuestionStart(Date.now());
      setPhase("running");
    };
    useEffect(() => {
      if (phase !== "running" || paused || feedback) return;
      if (timeLeft <= 0) {
        submitDrill(false, "timeout");
        return;
      }
      const t = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
      return () => clearTimeout(t);
    }, [phase, timeLeft, paused, feedback]);
    const submitDrill = (didAnswer, mode) => {
      const p = drill[currentIdx];
      const elapsed = Math.round((Date.now() - questionStart) / 1000);
      let isCorrect = false;
      if (didAnswer) {
        if (p.kind === "mcq") isCorrect = selected === p.answer;else {
          const v = parseFloat(natVal);
          if (!isNaN(v)) {
            const tol = p.tolerance != null ? p.tolerance : 0.01;
            isCorrect = Math.abs(v - p.answer) <= tol;
          }
        }
      }
      setResults(r => [...r, {
        problem: p,
        correct: isCorrect,
        time: elapsed,
        target: TARGETS[p.difficulty] || 60,
        answer: p.kind === "mcq" ? selected : natVal,
        mode
      }]);
      setFeedback({
        correct: isCorrect,
        answer: p.answer
      });
    };
    const nextQuestion = () => {
      if (currentIdx + 1 >= drill.length) {
        finalize();
        return;
      }
      const nextI = currentIdx + 1;
      setCurrentIdx(nextI);
      setSelected(null);
      setNatVal("");
      setFeedback(null);
      setTimeLeft(TARGETS[drill[nextI].difficulty] || 60);
      setQuestionStart(Date.now());
    };
    const finalize = () => {
      setPhase("review");
      const correctCount = results.filter(r => r.correct).length;
      const total = results.length;
      const acc = total > 0 ? Math.round(correctCount / total * 100) : 0;
      const avgTime = total > 0 ? Math.round(results.reduce((s, r) => s + r.time, 0) / total) : 0;
      const nm = results.reduce((s, r) => {
        if (r.problem.kind !== "mcq") return s;
        if (r.correct) return s + (r.problem.marks === 2 ? 2 : 1);
        if (r.answer == null) return s;
        return s - (r.problem.marks === 2 ? 2 / 3 : 1 / 3);
      }, 0);
      if (!bestRecord || acc > bestRecord.accuracy || acc === bestRecord.accuracy && avgTime < bestRecord.avgTime) {
        lsSet(lsKey, {
          score: correctCount,
          accuracy: acc,
          avgTime,
          when: Date.now()
        });
      }
      const lastStreak = results.length > 0 ? results[results.length - 1].correct : false;
      const newStreak = lastStreak ? streak + correctCount : 0;
      lsSet(streakKey, Math.max(streak, newStreak));
    };
    const progressPct = phase === "running" && drill[currentIdx] ? timeLeft / (TARGETS[drill[currentIdx].difficulty] || 60) * 100 : 0;
    const progressClass = progressPct < 25 ? "danger" : progressPct < 50 ? "warning" : "";
    if (phase === "idle") {
      return /*#__PURE__*/React.createElement("div", {
        className: "rounded-xl p-6",
        style: {
          background: "var(--bg-elev-1)",
          border: "1px solid var(--border)"
        }
      }, /*#__PURE__*/React.createElement("div", {
        className: "flex items-center gap-3 mb-3"
      }, /*#__PURE__*/React.createElement("div", {
        className: "text-[24px]"
      }, "\u23F1"), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
        className: "text-[18px] font-semibold",
        style: {
          color: "var(--text)"
        }
      }, "Drill Mode \u2014 ", conceptTitle), /*#__PURE__*/React.createElement("div", {
        className: "text-[13px]",
        style: {
          color: "var(--text-dim)"
        }
      }, "5 rapid-fire questions \xB7 timed \xB7 instant feedback only"))), /*#__PURE__*/React.createElement("div", {
        className: "grid md:grid-cols-4 gap-3 my-4 text-[12px]"
      }, /*#__PURE__*/React.createElement("div", {
        className: "rounded-md p-3",
        style: {
          background: "var(--bg-elev-2)",
          border: "1px solid var(--border)"
        }
      }, /*#__PURE__*/React.createElement("div", {
        style: {
          color: "var(--text-dim)"
        }
      }, "Easy target"), /*#__PURE__*/React.createElement("div", {
        className: "font-mono font-semibold mt-1",
        style: {
          color: "#22c55e"
        }
      }, "40 sec")), /*#__PURE__*/React.createElement("div", {
        className: "rounded-md p-3",
        style: {
          background: "var(--bg-elev-2)",
          border: "1px solid var(--border)"
        }
      }, /*#__PURE__*/React.createElement("div", {
        style: {
          color: "var(--text-dim)"
        }
      }, "Medium target"), /*#__PURE__*/React.createElement("div", {
        className: "font-mono font-semibold mt-1",
        style: {
          color: "#eab308"
        }
      }, "75 sec")), /*#__PURE__*/React.createElement("div", {
        className: "rounded-md p-3",
        style: {
          background: "var(--bg-elev-2)",
          border: "1px solid var(--border)"
        }
      }, /*#__PURE__*/React.createElement("div", {
        style: {
          color: "var(--text-dim)"
        }
      }, "Hard target"), /*#__PURE__*/React.createElement("div", {
        className: "font-mono font-semibold mt-1",
        style: {
          color: "#f97316"
        }
      }, "120 sec")), /*#__PURE__*/React.createElement("div", {
        className: "rounded-md p-3",
        style: {
          background: "var(--bg-elev-2)",
          border: "1px solid var(--border)"
        }
      }, /*#__PURE__*/React.createElement("div", {
        style: {
          color: "var(--text-dim)"
        }
      }, "Killer target"), /*#__PURE__*/React.createElement("div", {
        className: "font-mono font-semibold mt-1",
        style: {
          color: "#ef4444"
        }
      }, "150 sec"))), bestRecord && /*#__PURE__*/React.createElement("div", {
        className: "rounded-lg p-3 mb-3",
        style: {
          background: "var(--accent-3-soft)",
          border: "1px solid var(--accent-3-border)"
        }
      }, /*#__PURE__*/React.createElement("div", {
        className: "text-[11px] tracking-[0.18em] font-semibold mb-1",
        style: {
          color: "var(--accent-3)"
        }
      }, "\uD83C\uDFC6 PERSONAL BEST"), /*#__PURE__*/React.createElement("div", {
        className: "text-[13.5px]",
        style: {
          color: "var(--text)"
        }
      }, "Score: ", bestRecord.score, "/5 \xB7 Accuracy: ", bestRecord.accuracy, "% \xB7 Avg time: ", bestRecord.avgTime, "s")), streak > 0 && /*#__PURE__*/React.createElement("div", {
        className: "rounded-lg p-3 mb-3",
        style: {
          background: "var(--warn-soft)",
          border: "1px solid var(--warn-border)"
        }
      }, /*#__PURE__*/React.createElement("div", {
        className: "text-[11px] tracking-[0.18em] font-semibold mb-1",
        style: {
          color: "var(--warn)"
        }
      }, "\uD83D\uDD25 STREAK"), /*#__PURE__*/React.createElement("div", {
        className: "text-[13.5px]",
        style: {
          color: "var(--text)"
        }
      }, "Best streak: ", streak, " consecutive correct under time")), /*#__PURE__*/React.createElement("button", {
        className: "pl-submit-btn",
        onClick: startDrill
      }, "\u25B6 Start Drill (5 questions)"));
    }
    if (phase === "running") {
      const p = drill[currentIdx];
      return /*#__PURE__*/React.createElement("div", {
        className: "rounded-xl p-6",
        style: {
          background: "var(--bg-elev-1)",
          border: "1px solid var(--border)"
        }
      }, /*#__PURE__*/React.createElement("div", {
        className: "flex items-center justify-between mb-3"
      }, /*#__PURE__*/React.createElement("div", {
        className: "flex items-center gap-3"
      }, /*#__PURE__*/React.createElement("div", {
        className: "text-[12px] tracking-[0.15em] font-bold px-2 py-1 rounded-md",
        style: {
          background: "var(--bg-elev-3)",
          color: "var(--text-dim)",
          border: "1px solid var(--border)"
        }
      }, "Q ", currentIdx + 1, " / ", drill.length), /*#__PURE__*/React.createElement(DiffBadge, {
        level: p.difficulty
      })), /*#__PURE__*/React.createElement("div", {
        className: "text-[14px] font-mono font-bold",
        style: {
          color: timeLeft < 20 ? "#ef4444" : timeLeft < 40 ? "#eab308" : "#22c55e"
        }
      }, "\u23F1 ", timeLeft, "s")), /*#__PURE__*/React.createElement("div", {
        className: "pl-progress-bar mb-4"
      }, /*#__PURE__*/React.createElement("div", {
        className: "pl-progress-fill " + progressClass,
        style: {
          width: progressPct + "%"
        }
      })), /*#__PURE__*/React.createElement("div", {
        className: "text-[15px] leading-relaxed mb-4 p-4 rounded-lg",
        style: {
          background: "var(--bg-elev-2)",
          color: "var(--text)",
          border: "1px solid var(--border)"
        }
      }, p.statement), !feedback && p.kind === "mcq" && /*#__PURE__*/React.createElement("div", {
        className: "space-y-2 mb-3"
      }, p.options.map((opt, i) => {
        const letter = String.fromCharCode(65 + i);
        return /*#__PURE__*/React.createElement("button", {
          key: i,
          className: "pl-option-btn " + (selected === letter ? "selected" : ""),
          onClick: () => setSelected(letter)
        }, /*#__PURE__*/React.createElement("span", {
          className: "pl-option-letter"
        }, letter), /*#__PURE__*/React.createElement("span", {
          className: "flex-1"
        }, opt));
      })), !feedback && p.kind === "nat" && /*#__PURE__*/React.createElement("input", {
        type: "number",
        step: "any",
        className: "pl-nat-input mb-3",
        value: natVal,
        onChange: e => setNatVal(e.target.value),
        placeholder: "Enter your answer..."
      }), !feedback && /*#__PURE__*/React.createElement("div", {
        className: "flex gap-2"
      }, /*#__PURE__*/React.createElement("button", {
        className: "pl-submit-btn",
        disabled: p.kind === "mcq" ? !selected : natVal === "",
        onClick: () => submitDrill(true, "answered")
      }, "Submit"), /*#__PURE__*/React.createElement("button", {
        className: "text-[13px] px-3 py-1.5 rounded-md",
        style: {
          border: "1px solid var(--border-strong)",
          color: "var(--text-dim)",
          background: "var(--bg-elev-2)"
        },
        onClick: () => submitDrill(false, "skipped")
      }, "Skip")), feedback && /*#__PURE__*/React.createElement("div", {
        className: "rounded-lg p-3 mb-3",
        style: {
          background: feedback.correct ? "var(--accent-3-soft)" : "var(--danger-soft)",
          border: "1px solid " + (feedback.correct ? "var(--accent-3-border)" : "var(--danger-border)")
        }
      }, /*#__PURE__*/React.createElement("div", {
        className: "text-[13.5px] font-semibold mb-1",
        style: {
          color: feedback.correct ? "#22c55e" : "#fb7185"
        }
      }, feedback.correct ? "✓ Correct" : "✗ Incorrect", " \u2014 Answer: ", String(feedback.answer)), /*#__PURE__*/React.createElement("div", {
        className: "flex gap-2 mt-2"
      }, /*#__PURE__*/React.createElement("button", {
        className: "pl-submit-btn",
        onClick: nextQuestion
      }, currentIdx + 1 >= drill.length ? "Finish Drill →" : "Next Question →"))));
    }

    /* phase === "review" */
    const correctCount = results.filter(r => r.correct).length;
    const total = results.length;
    const acc = total > 0 ? Math.round(correctCount / total * 100) : 0;
    const accByDiff = {};
    ["easy", "medium", "hard", "killer"].forEach(d => {
      const dr = results.filter(r => r.problem.difficulty === d);
      if (dr.length > 0) {
        accByDiff[d] = Math.round(dr.filter(r => r.correct).length / dr.length * 100);
      }
    });
    const nm = results.reduce((s, r) => {
      if (r.problem.kind !== "mcq") return s + (r.correct ? r.problem.marks : 0);
      if (r.correct) return s + (r.problem.marks === 2 ? 2 : 1);
      if (r.answer == null || r.mode === "skipped" || r.mode === "timeout") return s;
      return s - (r.problem.marks === 2 ? 2 / 3 : 1 / 3);
    }, 0);
    const totalMarks = results.reduce((s, r) => s + (r.problem.marks || 1), 0);
    const reviseConcepts = [...new Set(results.filter(r => !r.correct).flatMap(r => r.problem.tags))];
    return /*#__PURE__*/React.createElement("div", {
      className: "rounded-xl p-6",
      style: {
        background: "var(--bg-elev-1)",
        border: "1px solid var(--border)"
      }
    }, /*#__PURE__*/React.createElement("div", {
      className: "text-[20px] font-bold mb-1",
      style: {
        color: "var(--text)"
      }
    }, "\uD83D\uDCCA Drill Report Card"), /*#__PURE__*/React.createElement("div", {
      className: "text-[13px] mb-4",
      style: {
        color: "var(--text-dim)"
      }
    }, "5-question drill \xB7 ", conceptTitle), /*#__PURE__*/React.createElement("div", {
      className: "grid md:grid-cols-3 gap-3 mb-4"
    }, /*#__PURE__*/React.createElement("div", {
      className: "rounded-lg p-4",
      style: {
        background: "var(--bg-elev-2)",
        border: "1px solid var(--border)"
      }
    }, /*#__PURE__*/React.createElement("div", {
      className: "text-[11px] tracking-[0.18em] font-semibold mb-1",
      style: {
        color: "var(--text-dim)"
      }
    }, "SCORE"), /*#__PURE__*/React.createElement("div", {
      className: "text-[24px] font-bold",
      style: {
        color: "var(--accent)"
      }
    }, correctCount, "/", total)), /*#__PURE__*/React.createElement("div", {
      className: "rounded-lg p-4",
      style: {
        background: "var(--bg-elev-2)",
        border: "1px solid var(--border)"
      }
    }, /*#__PURE__*/React.createElement("div", {
      className: "text-[11px] tracking-[0.18em] font-semibold mb-1",
      style: {
        color: "var(--text-dim)"
      }
    }, "ACCURACY"), /*#__PURE__*/React.createElement("div", {
      className: "text-[24px] font-bold",
      style: {
        color: acc >= 80 ? "#22c55e" : acc >= 60 ? "#eab308" : "#ef4444"
      }
    }, acc, "%")), /*#__PURE__*/React.createElement("div", {
      className: "rounded-lg p-4",
      style: {
        background: "var(--bg-elev-2)",
        border: "1px solid var(--border)"
      }
    }, /*#__PURE__*/React.createElement("div", {
      className: "text-[11px] tracking-[0.18em] font-semibold mb-1",
      style: {
        color: "var(--text-dim)"
      }
    }, "NEG-MARKING SIM"), /*#__PURE__*/React.createElement("div", {
      className: "text-[24px] font-bold",
      style: {
        color: nm >= totalMarks * 0.7 ? "#22c55e" : nm >= 0 ? "#eab308" : "#ef4444"
      }
    }, nm.toFixed(2), " / ", totalMarks))), /*#__PURE__*/React.createElement("div", {
      className: "rounded-lg p-4 mb-4",
      style: {
        background: "var(--bg-elev-2)",
        border: "1px solid var(--border)"
      }
    }, /*#__PURE__*/React.createElement("div", {
      className: "text-[11px] tracking-[0.18em] font-semibold mb-3",
      style: {
        color: "var(--accent-2)"
      }
    }, "\u23F1 TIME vs TARGET (per question)"), /*#__PURE__*/React.createElement("div", {
      className: "space-y-2"
    }, results.map((r, i) => {
      const pct = Math.min(100, r.time / r.target * 100);
      const cls = pct > 100 ? "danger" : pct > 75 ? "warning" : "";
      return /*#__PURE__*/React.createElement("div", {
        key: i,
        className: "flex items-center gap-3 text-[12px]"
      }, /*#__PURE__*/React.createElement("div", {
        className: "w-16 font-mono",
        style: {
          color: "var(--text-dim)"
        }
      }, "Q", i + 1), /*#__PURE__*/React.createElement(DiffBadge, {
        level: r.problem.difficulty
      }), /*#__PURE__*/React.createElement("div", {
        className: "flex-1 pl-progress-bar"
      }, /*#__PURE__*/React.createElement("div", {
        className: "pl-progress-fill " + cls,
        style: {
          width: pct + "%"
        }
      })), /*#__PURE__*/React.createElement("div", {
        className: "font-mono w-20 text-right",
        style: {
          color: "var(--text)"
        }
      }, r.time, "s / ", r.target, "s"), /*#__PURE__*/React.createElement("div", {
        style: {
          color: r.correct ? "#22c55e" : "#fb7185"
        }
      }, r.correct ? "✓" : "✗"));
    }))), Object.keys(accByDiff).length > 0 && /*#__PURE__*/React.createElement("div", {
      className: "rounded-lg p-4 mb-4",
      style: {
        background: "var(--bg-elev-2)",
        border: "1px solid var(--border)"
      }
    }, /*#__PURE__*/React.createElement("div", {
      className: "text-[11px] tracking-[0.18em] font-semibold mb-2",
      style: {
        color: "var(--accent)"
      }
    }, "ACCURACY BY DIFFICULTY"), /*#__PURE__*/React.createElement("div", {
      className: "flex flex-wrap gap-2"
    }, Object.entries(accByDiff).map(([d, a]) => /*#__PURE__*/React.createElement("div", {
      key: d,
      className: "flex items-center gap-2 text-[12px] px-2 py-1 rounded-md",
      style: {
        background: "var(--bg-elev-3)",
        border: "1px solid var(--border)"
      }
    }, /*#__PURE__*/React.createElement(DiffBadge, {
      level: d
    }), /*#__PURE__*/React.createElement("span", {
      className: "font-mono",
      style: {
        color: a >= 80 ? "#22c55e" : a >= 60 ? "#eab308" : "#ef4444"
      }
    }, a, "%"))))), reviseConcepts.length > 0 && /*#__PURE__*/React.createElement("div", {
      className: "rounded-lg p-4 mb-4",
      style: {
        background: "var(--warn-soft)",
        border: "1px solid var(--warn-border)"
      }
    }, /*#__PURE__*/React.createElement("div", {
      className: "text-[11px] tracking-[0.18em] font-semibold mb-2",
      style: {
        color: "var(--warn)"
      }
    }, "\uD83D\uDD01 CONCEPTS TO REVISIT"), /*#__PURE__*/React.createElement("div", {
      className: "flex flex-wrap gap-2"
    }, reviseConcepts.map((c, i) => /*#__PURE__*/React.createElement(ConceptTag, {
      key: i
    }, c)))), /*#__PURE__*/React.createElement("div", {
      className: "flex gap-2"
    }, /*#__PURE__*/React.createElement("button", {
      className: "pl-submit-btn",
      onClick: startDrill
    }, "\u21BB Restart Drill"), /*#__PURE__*/React.createElement("button", {
      className: "text-[13px] px-3 py-1.5 rounded-md",
      style: {
        border: "1px solid var(--border-strong)",
        color: "var(--text-dim)",
        background: "var(--bg-elev-2)"
      },
      onClick: () => setPhase("idle")
    }, "\u2190 Back")));
  }

  /* ────────────────────────────────────────────────────────────────
     PYQ WALKTHROUGH (labeled GATE CS PYQ — explanation only)
     ──────────────────────────────────────────────────────────────── */
  function PYQWalkthrough({
    year,
    marks,
    statement,
    solution
  }) {
    const [open, setOpen] = useState(false);
    return /*#__PURE__*/React.createElement("div", {
      className: "rounded-xl p-5 mb-5 pl-prose",
      style: {
        background: "rgba(245,158,11,0.05)",
        border: "1px solid rgba(245,158,11,0.35)"
      }
    }, /*#__PURE__*/React.createElement("div", {
      className: "flex flex-wrap items-center gap-2 mb-3"
    }, /*#__PURE__*/React.createElement("span", {
      className: "pl-type-pyq text-[10.5px] tracking-[0.15em] font-bold px-2 py-1 rounded-md"
    }, "\u2605 GATE CS ", year, " \u2014 PYQ WALKTHROUGH"), /*#__PURE__*/React.createElement(MetaPill, null, marks, "-mark")), /*#__PURE__*/React.createElement("div", {
      className: "text-[15px] leading-relaxed mb-3 p-4 rounded-lg",
      style: {
        background: "var(--bg-elev-2)",
        color: "var(--text)",
        border: "1px solid var(--border)"
      }
    }, statement), /*#__PURE__*/React.createElement("button", {
      onClick: () => setOpen(o => !o),
      className: "text-[13px] px-3 py-1.5 rounded-md",
      style: {
        border: "1px solid rgba(245,158,11,0.35)",
        color: "#f59e0b",
        background: "rgba(245,158,11,0.10)"
      }
    }, open ? "▲ Hide walkthrough" : "▼ Show full walkthrough"), open && /*#__PURE__*/React.createElement("div", {
      className: "mt-4 space-y-3"
    }, solution.map((s, i) => /*#__PURE__*/React.createElement("div", {
      key: i,
      className: "rounded-lg p-3",
      style: {
        background: "var(--bg-elev-2)",
        border: "1px solid var(--border)"
      }
    }, /*#__PURE__*/React.createElement("div", {
      className: "text-[11px] tracking-[0.18em] font-semibold mb-1",
      style: {
        color: "var(--accent)"
      }
    }, s.label), /*#__PURE__*/React.createElement("div", {
      className: "text-[14px]",
      style: {
        color: "var(--text)",
        whiteSpace: "pre-line"
      }
    }, s.body)))));
  }

  /* ────────────────────────────────────────────────────────────────
     CONCEPT NAVIGATOR (Tabs to pick which concept lab)
     ──────────────────────────────────────────────────────────────── */
  function ConceptNavigator({
    concepts,
    active,
    setActive,
    progressMap
  }) {
    return /*#__PURE__*/React.createElement("div", {
      className: "sticky top-[60px] z-40 py-3 px-4 mb-4 rounded-xl flex flex-wrap gap-2",
      style: {
        background: "var(--bg-overlay)",
        backdropFilter: "blur(14px)",
        border: "1px solid var(--border)"
      }
    }, concepts.map(c => {
      const p = progressMap[c.num];
      const done = p ? p.correct.length : 0;
      const total = p ? p.totalProblems : 0;
      return /*#__PURE__*/React.createElement("button", {
        key: c.num,
        className: "pl-tab-pill " + (active === c.num ? "active" : ""),
        onClick: () => {
          setActive(c.num);
          document.getElementById("concept-lab-" + c.num)?.scrollIntoView({
            behavior: "smooth",
            block: "start"
          });
        }
      }, /*#__PURE__*/React.createElement("span", {
        style: {
          fontWeight: 600
        }
      }, "C1.", c.num), /*#__PURE__*/React.createElement("span", {
        className: "opacity-70 ml-2"
      }, c.shortName), /*#__PURE__*/React.createElement("span", {
        className: "ml-2 font-mono text-[11px] opacity-80"
      }, done, "/", total, " \u2713"));
    }));
  }

  /* ════════════════════════════════════════════════════════════════
     ════════════════════════════════════════════════════════════════
     CONCEPT 1.1 — WHY STUDY LINEAR ALGEBRA?
     ════════════════════════════════════════════════════════════════
     ════════════════════════════════════════════════════════════════ */

  const C11_PATTERNS = [{
    name: "The Four-Family Classifier",
    surface: "A scenario is given (a circuit, an image, a graph, a dataset, a neural net layer). You're asked which mathematical structure or technique applies.",
    testing: "Whether you can map any real-world problem to one of the 4 LA families: (1) Ax = b systems, (2) linear transformations, (3) hidden structure (eigenvalue/SVD), (4) optimization (gradient/Hessian).",
    signals: ["\"which technique applies\"", "\"reduces to\"", "\"can be modelled as\"", "\"the operation is\""],
    firstMove: "Ignore the domain words. Ask: am I (a) solving for an unknown vector (Ax = b), (b) acting on a vector (Tv), (c) extracting structure (eigen/SVD), or (d) finding an extremum (gradient)? One of those four covers every problem.",
    timeBudget: 30,
    frequency: "Frequent"
  }, {
    name: "The Disguised Eigenvalue Problem",
    surface: "A problem about long-term behaviour, equilibrium, stationary distribution, principal direction, or dominant component.",
    testing: "Whether you recognize that \"long-run\", \"steady-state\", \"dominant\", \"principal\", and \"importance ranking\" are all eigenvalue/eigenvector keywords.",
    signals: ["\"long-run probability\"", "\"steady state\"", "\"dominant direction\"", "\"principal component\"", "\"importance score\""],
    firstMove: "When you see any of those keywords, immediately think: this is an eigenvalue problem in disguise. The 'state vector' is the eigenvector for λ = 1 (Markov) or the top λ (PCA/PageRank).",
    timeBudget: 25,
    frequency: "Frequent"
  }, {
    name: "The Vector-Space Object Identification",
    surface: "Given a list of mathematical objects (functions, matrices, sequences, polynomials), identify which form a vector space.",
    testing: "Whether you understand that 'vector' is a structural concept, not 'arrow in space' — anything you can add and scale by a scalar (closed under both) is a vector.",
    signals: ["\"which of the following is a vector space\"", "\"closed under\"", "\"can be added and scaled\""],
    firstMove: "Test only two axioms first: closure under addition and closure under scalar multiplication. If either fails, eliminate. The zero element is the third quick check.",
    timeBudget: 40,
    frequency: "Occasional"
  }, {
    name: "The Linear-Structure Detector",
    surface: "A process or formula is described in plain English (\"output equals the sum of weighted inputs plus a constant\"). You must say whether the underlying map is linear.",
    testing: "Whether you can recognize linearity from a process description, without algebra. Linear ⇔ output is a fixed linear combination of inputs plus possibly a translation (affine).",
    signals: ["\"weighted sum\"", "\"each output depends on every input in proportion\"", "\"is preserved under addition\"", "\"y = Wx + b\""],
    firstMove: "Ask: does scaling every input by c scale the output by c (up to the constant)? Does adding two inputs give the sum of outputs? If both yes → linear (or affine). If either no → not linear.",
    timeBudget: 35,
    frequency: "Occasional"
  }, {
    name: "The Cross-Domain Same-Tool Match",
    surface: "Two seemingly unrelated problems are described. You must identify which LA operation solves both.",
    testing: "Whether you've internalized that PageRank, PCA, vibration mode analysis, and Markov stationarity are all the SAME problem (top eigenvector of a structured matrix).",
    signals: ["\"both require\"", "\"the underlying technique\"", "\"the same mathematical step\""],
    firstMove: "List the 'verbs' in both scenarios. If both involve 'dominant', 'principal', 'long-run', or 'rank-1 approximation', the tool is almost certainly eigenvalue/SVD.",
    timeBudget: 45,
    frequency: "Rare"
  }];
  const C11_PROBLEMS = [/* ===== EASY 1 ===== */
  {
    id: "c11-e1",
    difficulty: "easy",
    kind: "mcq",
    marks: 1,
    timeTarget: 30,
    tags: ["Four Families", "Classification"],
    skipSignal: {
      type: "attempt",
      text: "Attempt even at 50% confidence — distractors are eliminable"
    },
    statement: /*#__PURE__*/React.createElement("span", null, "You are asked to find the unknown currents in an electrical circuit with 4 nodes and 6 resistors. Kirchhoff's laws are applied to get 6 equations in 6 unknowns. Which of the four big LA families does this problem belong to?"),
    options: ["Linear transformations of space", "Systems of linear equations (Ax = b)", "Finding hidden structure (eigenvalues / SVD)", "Optimization in many variables"],
    answer: "B",
    hints: [{
      label: "Conceptual redirect",
      text: "What is the question really asking? An unknown vector that satisfies given equations."
    }, {
      label: "Key step",
      text: "6 equations × 6 unknowns is the canonical form of a linear system."
    }, {
      label: "Near-complete",
      text: "Set this up as Ax = b where A is the 6×6 coefficient matrix and b is the right-hand side of the KCL equations. Solve for x."
    }],
    solution: {
      steps: [{
        label: "TRIGGER",
        body: "I saw 'find unknown currents satisfying given equations' — that is the literal definition of 'solve Ax = b'."
      }, {
        label: "KEY STEP",
        body: "Don't be distracted by the word 'circuit'. The mathematical content is: n linear equations in n unknowns → systems family."
      }, {
        label: "COMPUTATION",
        body: "No computation needed — this is a classification question. Family (B): Systems of linear equations."
      }, {
        label: "VERIFICATION",
        body: "Ask 'what would I produce?' — a vector of currents. That's Ax = b, not a transformation matrix, not an eigenvalue, not an optimum."
      }],
      gateCheck: "If the question would be answered by a NUMBER, an UNKNOWN VECTOR, or 'no solution / unique / infinite' — it's a Systems question.",
      speed: "Keyword 'Kirchhoff' or 'Ohm' or 'mesh' → Systems family. 5 seconds to classify.",
      whatMadeHard: "The word 'currents' and 'resistors' makes students hesitate and look for circuit theory — but mathematically it is a linear system.",
      generalization: "Same family covers: balancing chemical equations, traffic flow, least-squares fit, and steady-state heat equations.",
      linkedConcept: "Module 3 — Linear Systems (the entire module is dedicated to this family).",
      negAdvisory: "Attempt: even partial knowledge of the 4 families eliminates eigenvalue and optimization. Between (A) transformations and (B) systems, the presence of '6 equations 6 unknowns' breaks the tie."
    }
  }, /* ===== EASY 2 ===== */
  {
    id: "c11-e2",
    difficulty: "easy",
    kind: "mcq",
    marks: 1,
    timeTarget: 35,
    tags: ["Eigenvalue Disguise", "Hidden Structure"],
    skipSignal: {
      type: "attempt",
      text: "Attempt even at 50% — 'long-run' is a fingerprint keyword"
    },
    statement: /*#__PURE__*/React.createElement("span", null, "A random web surfer starts on some page and clicks links uniformly at random. After many steps, the probability of being on each page settles to a fixed distribution. Which LA tool computes that distribution directly?"),
    options: ["Gaussian elimination on a 4×4 system", "Determinant of the link matrix", "Eigenvector of the link-transition matrix for eigenvalue 1", "Trace of the adjacency matrix"],
    answer: "C",
    hints: [{
      label: "Conceptual redirect",
      text: "The word 'settles' is doing the work. A distribution that doesn't change under the next click is invariant under the matrix."
    }, {
      label: "Key step",
      text: "If applying M doesn't change v, then Mv = v = 1·v. That's an eigenvector equation with eigenvalue 1."
    }, {
      label: "Near-complete",
      text: "Long-run distribution = stationary distribution = eigenvector of M for λ = 1. This is PageRank in one sentence."
    }],
    solution: {
      steps: [{
        label: "TRIGGER",
        body: "I saw 'after many steps, settles to a fixed distribution' — fingerprint of an eigenvalue problem."
      }, {
        label: "KEY STEP",
        body: "'Settled' means the vector v doesn't change when multiplied by M. That equation, Mv = v, IS Mv = 1·v — eigenvector for λ = 1."
      }, {
        label: "COMPUTATION",
        body: "Family (3): Hidden structure — eigenvalue / eigenvector. Specifically, the dominant eigenvector of a stochastic matrix."
      }, {
        label: "VERIFICATION",
        body: "PageRank, Markov chain stationary distribution, and population equilibrium are all the same template: M v = v."
      }],
      gateCheck: "Keywords 'long-run', 'steady-state', 'stationary', 'after many steps' → eigenvalue. Always.",
      speed: "5-second pattern match: 'distribution that stops changing' → top eigenvector. Done.",
      whatMadeHard: "Distractors invoke familiar terms (Gaussian elimination, determinant). Students who don't recognize the keyword 'settles' default to elimination.",
      generalization: "PCA, image compression (top singular vector), vibration mode analysis, importance ranking in citation networks — all the same template.",
      linkedConcept: "Module 6 — Eigenvalues. Module 7 — Power Iteration, Markov Stationarity.",
      negAdvisory: "Attempt: even without knowing PageRank, 'settles' eliminates everything except eigenvalues."
    }
  }, /* ===== MEDIUM 1 ===== */
  {
    id: "c11-m1",
    difficulty: "medium",
    kind: "mcq",
    marks: 2,
    timeTarget: 60,
    tags: ["Linear Structure", "Linearity Test"],
    skipSignal: {
      type: "attempt",
      text: "Attempt at 60%+ — eliminate using the additivity test"
    },
    statement: /*#__PURE__*/React.createElement("span", null, "Consider a function f: \u211D\xB2 \u2192 \u211D defined by f(x, y) = 3x + 5y + 7. Which of the following is correct?"),
    options: ["f is a linear map; it can be written as a 1×2 matrix times a vector.", "f is affine but not linear; the constant +7 breaks linearity.", "f is non-linear because there are two variables.", "f is linear if we work over ℝ² and ignore the constant."],
    answer: "B",
    hints: [{
      label: "Conceptual redirect",
      text: "Apply the two tests: f(cv) = cf(v) and f(u + v) = f(u) + f(v). Use v = (0,0) as a fast probe."
    }, {
      label: "Key step",
      text: "f(0, 0) = 7 ≠ 0. A linear map MUST send 0 to 0. The +7 fingerprint is non-zero at the origin."
    }, {
      label: "Near-complete",
      text: "Non-zero output at origin → not linear. But it preserves lines and ratios → affine."
    }],
    solution: {
      steps: [{
        label: "TRIGGER",
        body: "Saw a candidate linear map with a free constant — instant check: f(0) ?= 0."
      }, {
        label: "KEY STEP",
        body: "Linear ⇔ f(0) = 0 AND f(cu + v) = cf(u) + f(v). The +7 makes f(0,0) = 7, killing linearity immediately."
      }, {
        label: "COMPUTATION",
        body: "But the map is affine: it's a linear map (3x + 5y) plus a translation. Geometrically, lines map to lines, parallelism preserved."
      }, {
        label: "VERIFICATION",
        body: "f(2·(1,1)) = f(2,2) = 6+10+7 = 23. 2·f(1,1) = 2·15 = 30. 23 ≠ 30 — not linear, confirmed."
      }],
      gateCheck: "Any time you see y = Ax + b with b ≠ 0, the map is affine, NOT linear. Memorize this.",
      speed: "Plug in (0,0). If output ≠ 0, not linear. 8 seconds.",
      whatMadeHard: "Option (A) is the trap — students conflate 'linear in x and y' (which means degree-1) with 'a linear map' (which requires f(0) = 0). Different definitions.",
      generalization: "Neural-net layers Wx + b are affine, not linear. The bias b breaks linearity. This is why activations follow each layer — to compose meaningfully.",
      linkedConcept: "Module 2 — Subspaces and the role of 0. Module 8 — Neural network forward pass as affine + nonlinearity.",
      negAdvisory: "Attempt: probing with x=0, y=0 eliminates (A) and (D). Between (B) and (C), affine vocabulary breaks the tie."
    }
  }, /* ===== MEDIUM 2 ===== */
  {
    id: "c11-m2",
    difficulty: "medium",
    kind: "mcq",
    marks: 2,
    timeTarget: 70,
    tags: ["Family Disguise", "Optimization"],
    skipSignal: {
      type: "attempt",
      text: "Attempt — distinguishing optimization from systems is high-yield"
    },
    statement: /*#__PURE__*/React.createElement("span", null, "To fit a straight line y = mx + c through 100 noisy data points (x\u1D62, y\u1D62), one finds m and c minimizing the total squared error \u03A3 (y\u1D62 \u2212 m\xB7x\u1D62 \u2212 c)\xB2. Which of the four big LA families is this MOST directly?"),
    options: ["Systems of linear equations — there are equations for m and c.", "Linear transformations — m and c define a transformation.", "Optimization in many variables — minimizing a function of (m, c).", "Eigenvalue / hidden structure — the variance of residuals."],
    answer: "C",
    hints: [{
      label: "Conceptual redirect",
      text: "What verb appears in the problem? 'Minimize'. That word names the family."
    }, {
      label: "Key step",
      text: "Even though the closed-form solution uses Ax = b (the 'normal equations'), the PROBLEM is stated as: minimize Σ(error)². That is optimization."
    }, {
      label: "Near-complete",
      text: "Family (4). Note: the SOLUTION method touches (1) — but the question asks the family of the problem, not the method."
    }],
    solution: {
      steps: [{
        label: "TRIGGER",
        body: "Verb is 'minimize'. That is the optimization family verb."
      }, {
        label: "KEY STEP",
        body: "The trap: the closed-form least-squares solution comes from solving normal equations (AᵀA)x = Aᵀb. So the SOLUTION lives in family (1). But the QUESTION is to minimize an objective — family (4)."
      }, {
        label: "COMPUTATION",
        body: "No numerical computation. Classification: Optimization in many variables."
      }, {
        label: "VERIFICATION",
        body: "Take the gradient w.r.t. m and c, set to zero — that's the optimization viewpoint. The fact that the gradient produces a linear system is the bridge to (1)."
      }],
      gateCheck: "If the prompt verb is 'minimize / maximize / find the best' — it's optimization (family 4), regardless of solution method.",
      speed: "Spot 'minimize' → family 4. 5 seconds.",
      whatMadeHard: "Distractor (A) is tempting because the SOLUTION uses linear systems. GATE often tests this distinction.",
      generalization: "Same family: training a neural net, ridge regression, support vector machines. All begin as optimization, even if linear solvers appear inside.",
      linkedConcept: "M4 — Least Squares uses rank and projection. M6 — eigenvalues of the Hessian decide minimum vs saddle.",
      negAdvisory: "Attempt: family (D) eliminable (no 'variance' or 'principal'). Between (A) and (C), the question's verb decides."
    }
  }, /* ===== MEDIUM 3 ===== */
  {
    id: "c11-m3",
    difficulty: "medium",
    kind: "nat",
    marks: 2,
    timeTarget: 60,
    tags: ["Vector Space", "Closure"],
    statement: /*#__PURE__*/React.createElement("span", null, "Among the following 5 sets, how many are vector spaces over \u211D (using standard addition and scalar multiplication)? ", /*#__PURE__*/React.createElement("br", null), "(i) All 3\xD73 real matrices.", /*#__PURE__*/React.createElement("br", null), "(ii) All 3\xD73 real matrices with determinant equal to 1.", /*#__PURE__*/React.createElement("br", null), "(iii) All polynomials of degree exactly 5.", /*#__PURE__*/React.createElement("br", null), "(iv) All polynomials of degree at most 5.", /*#__PURE__*/React.createElement("br", null), "(v) The set ", /*#__PURE__*/React.createElement(T, {
      src: "\\{(x, y) \\in \\mathbb{R}^2 : x + y = 0\\}"
    }), "."),
    answer: 3,
    tolerance: 0,
    hints: [{
      label: "Conceptual redirect",
      text: "Test closure under addition and scalar multiplication for each. The presence of 0 is the third clue."
    }, {
      label: "Key step",
      text: "'Exactly degree k' is almost never closed — k = 5 polynomials can add to a degree < 5 polynomial (if leading terms cancel)."
    }, {
      label: "Near-complete",
      text: "(i) yes (matrices form a vector space). (ii) no — det = 1 is not closed under addition or scaling. (iii) no — sum can drop degree. (iv) yes — 'at most' includes lower-degree polynomials. (v) yes — line through origin."
    }],
    solution: {
      steps: [{
        label: "TRIGGER",
        body: "Vector-space classification — test the 2 closure axioms (addition, scalar multiplication) and the presence of the zero element."
      }, {
        label: "KEY STEP",
        body: "(i) ✓ Matrices add and scale to matrices, the zero matrix is included. (ii) ✗ 2I has det = 8, not 1. (iii) ✗ x^5 + (-x^5 + x) = x — degree dropped. (iv) ✓ 'at most' closed under both. (v) ✓ A line through origin is a 1D subspace of ℝ²."
      }, {
        label: "COMPUTATION",
        body: "Count: (i), (iv), (v). That's 3."
      }, {
        label: "VERIFICATION",
        body: "Every set that is a vector space MUST contain 0. (ii) excludes the zero matrix (det = 0 ≠ 1). (iii) excludes 0 polynomial (degree undefined or −∞)."
      }],
      gateCheck: "Quick veto rule: if the set excludes 0, it's NOT a vector space. Apply this first.",
      speed: "Veto-by-0 eliminates (ii) and (iii) in 5 seconds. Confirm (i), (iv), (v) in 15 seconds.",
      whatMadeHard: "(iii) is the trap — 'degree exactly 5' SOUNDS like it should be closed. But cancellation of leading terms is the killer.",
      generalization: "Standard GATE pattern: mix obvious vector spaces with traps that have a 'degree exactly' or 'determinant fixed' constraint.",
      linkedConcept: "Module 2 — Subspaces, the formal vector-space axioms."
    }
  }, /* ===== HARD 1 ===== */
  {
    id: "c11-h1",
    difficulty: "hard",
    kind: "mcq",
    marks: 2,
    timeTarget: 90,
    tags: ["Cross-Domain Eigenvalue", "Hidden Structure"],
    skipSignal: {
      type: "attempt",
      text: "Attempt — keyword pattern matching wins here"
    },
    statement: /*#__PURE__*/React.createElement("span", null, "Consider these three problems:", /*#__PURE__*/React.createElement("br", null), "(P) Compute the importance of pages in a hyperlinked web graph.", /*#__PURE__*/React.createElement("br", null), "(Q) Find the direction along which a 1000-point cloud in \u211D\xB3 has the most spread.", /*#__PURE__*/React.createElement("br", null), "(R) Approximate a large grayscale image by a smaller number of \\\"layers\\\".", /*#__PURE__*/React.createElement("br", null), "Which single LA tool sits at the core of ALL three?"),
    options: ["Gaussian elimination", "Eigenvalue / eigenvector of a matrix derived from the data", "LU decomposition", "Cramer's rule"],
    answer: "B",
    hints: [{
      label: "Conceptual redirect",
      text: "Each problem extracts a 'dominant direction' or 'dominant component'. What math object encodes 'dominant'?"
    }, {
      label: "Key step",
      text: "PageRank = dominant eigenvector of M. PCA = top eigenvector of covariance. Image SVD = top singular vectors = eigenvectors of AᵀA."
    }, {
      label: "Near-complete",
      text: "All three are the same problem: dominant eigenvector / singular vector of a structured matrix."
    }],
    solution: {
      steps: [{
        label: "TRIGGER",
        body: "Three superficially different problems — each asks for a 'dominant' or 'most-important' direction. That's the eigenvalue/SVD fingerprint."
      }, {
        label: "KEY STEP",
        body: "(P) Stationary distribution = eigenvector of M for λ=1. (Q) Top eigenvector of XᵀX = first principal component. (R) Top-k SVD = top-k eigenvectors of AᵀA."
      }, {
        label: "COMPUTATION",
        body: "All reduce to: find the eigenvector(s) of a matrix derived from the problem data. Answer: (B)."
      }, {
        label: "VERIFICATION",
        body: "Power iteration solves all three — the same numerical method. That alone proves the unified core."
      }],
      gateCheck: "Whenever three problems are 'dominant / principal / most important', they are eigenvalue problems. Test the keyword.",
      speed: "10-second scan: all three have 'dominant' or 'most' — eigenvalue family. Done.",
      whatMadeHard: "(A), (C), (D) are basic systems-solving methods, all incorrect. The trap is to pick LU because 'large matrix'.",
      generalization: "This is the M6/M7 'Why eigenvalues matter' big idea: many unrelated-seeming problems collapse to the same eigen-equation.",
      linkedConcept: "Module 6 — Eigenvalues. Module 7 — Power iteration, SVD.",
      negAdvisory: "Attempt: (A), (C), (D) all eliminable as 'solve Ax = b' methods, which is the wrong family."
    }
  }, /* ===== HARD 2 ===== */
  {
    id: "c11-h2",
    difficulty: "hard",
    kind: "mcq",
    marks: 2,
    timeTarget: 90,
    tags: ["Family Identification", "Compute the right thing"],
    skipSignal: {
      type: "skip",
      text: "Skip if <70% — multiple families are involved, easy to misclassify"
    },
    statement: /*#__PURE__*/React.createElement("span", null, "A computer-graphics engineer takes a 3D model with 5000 vertices and:", /*#__PURE__*/React.createElement("br", null), "Step 1 \u2014 applies a rotation about the y-axis.", /*#__PURE__*/React.createElement("br", null), "Step 2 \u2014 projects the result to a 2D screen.", /*#__PURE__*/React.createElement("br", null), "Step 3 \u2014 colors pixels using lighting calculations involving dot products.", /*#__PURE__*/React.createElement("br", null), "What is the primary LA family used in steps 1 and 2 (combined)?"),
    options: ["Systems of linear equations — each vertex satisfies the projection equation.", "Linear transformations of space — rotation and projection are both linear maps.", "Finding hidden structure — projection reduces dimension.", "Optimization — projection minimizes vertex distance."],
    answer: "B",
    hints: [{
      label: "Conceptual redirect",
      text: "What changes in steps 1 and 2? Vectors move. What changes them? A matrix acting on them. That's a transformation, not a system."
    }, {
      label: "Key step",
      text: "Rotation is a linear map (R), projection is a linear map (P). Their composition (P∘R) is one linear map applied to every vertex."
    }, {
      label: "Near-complete",
      text: "Family (2). The output is Tv for known T applied to each vertex v. No unknown vector is solved for — vertices are known inputs."
    }],
    solution: {
      steps: [{
        label: "TRIGGER",
        body: "'Apply a rotation' and 'project' — verbs describing actions ON vectors. That's the transformation family."
      }, {
        label: "KEY STEP",
        body: "Distinguish: in family (1) you SOLVE for an unknown vector. In family (2) the vector is KNOWN, and a known matrix acts on it. Here vertices are known, transformation matrices are known — direct multiplication."
      }, {
        label: "COMPUTATION",
        body: "Combined operation: v' = P R v, where P is the projection matrix and R is the rotation matrix. Family (2)."
      }, {
        label: "VERIFICATION",
        body: "Test: is there any unknown to solve? No. Is there an eigenvalue extracted? No. Is there a minimization? No. The action is direct: v → Tv."
      }],
      gateCheck: "If the verb is 'apply', 'rotate', 'project', 'transform' — family (2). If it's 'solve', 'find x such that' — family (1).",
      speed: "Verb scan: 'apply', 'project' → family 2. 8 seconds.",
      whatMadeHard: "Distractor (A) tempts students who see equations everywhere. (D) tempts students who know projections minimize distance — true, but the engineer isn't minimizing here, they're applying a fixed projection.",
      generalization: "Same family: any deep-learning forward pass (matrix multiplies of activations), 3D graphics pipelines, robotics kinematics.",
      linkedConcept: "M2 — Matrix as transformation. M8 — orthogonal matrices (rotations).",
      negAdvisory: "Attempt: (A) and (D) are eliminable with the 'verb' test. Between (B) and (C), 'reduces dimension' is incidental; the action is the transformation."
    }
  }, /* ===== HARD 3 ===== */
  {
    id: "c11-h3",
    difficulty: "hard",
    kind: "nat",
    marks: 2,
    timeTarget: 100,
    tags: ["Linearity Test", "Vector Space"],
    statement: /*#__PURE__*/React.createElement("span", null, "Among these 6 maps T: \u211D\xB2 \u2192 \u211D\xB2 (where x = (x\u2081, x\u2082)), how many are linear?", /*#__PURE__*/React.createElement("br", null), "(i) T(x) = (2x\u2081, 3x\u2082)", /*#__PURE__*/React.createElement("br", null), "(ii) T(x) = (x\u2081 + x\u2082, x\u2081 \u2212 x\u2082)", /*#__PURE__*/React.createElement("br", null), "(iii) T(x) = (x\u2081\xB2, x\u2082)", /*#__PURE__*/React.createElement("br", null), "(iv) T(x) = (x\u2081 + 1, x\u2082)", /*#__PURE__*/React.createElement("br", null), "(v) T(x) = (|x\u2081|, x\u2082)", /*#__PURE__*/React.createElement("br", null), "(vi) T(x) = (0, 0)"),
    answer: 3,
    tolerance: 0,
    hints: [{
      label: "Conceptual redirect",
      text: "Two-test rule: T(cv) = cT(v) AND T(u+v) = T(u) + T(v). Or one combined test: T(au + bv) = aT(u) + bT(v)."
    }, {
      label: "Key step",
      text: "Easiest probe: does T(0) = 0? If not — not linear. Then check scaling with c = −1."
    }, {
      label: "Near-complete",
      text: "(i) yes — scaling. (ii) yes — matrix [[1,1],[1,-1]]. (iii) no — squaring is non-linear. (iv) no — T(0) = (1,0) ≠ 0. (v) no — T(−1,0) = (1,0) but −T(1,0) = (−1,0). (vi) yes — zero map."
    }],
    solution: {
      steps: [{
        label: "TRIGGER",
        body: "6 candidate maps — apply the two-test linearity check or the T(0) shortcut to each."
      }, {
        label: "KEY STEP",
        body: "Veto with T(0) first: (iv) fails immediately. Then check scaling with c = −1: (v) fails (absolute value kills sign). (iii) fails on c-test ((cx)² = c²x²). The rest pass."
      }, {
        label: "COMPUTATION",
        body: "Linear: (i), (ii), (vi). Count: 3."
      }, {
        label: "VERIFICATION",
        body: "Linear maps must have a matrix representation. (i) = diag(2,3). (ii) = [[1,1],[1,-1]]. (vi) = 0 matrix. Confirmed."
      }],
      gateCheck: "T(0) = 0 is necessary (not sufficient). Failing this kills linearity. Then check scaling (c = -1 is fast) and additivity.",
      speed: "T(0) check eliminates (iv). c = −1 check eliminates (v) and (iii). 30 seconds for the full sweep.",
      whatMadeHard: "(vi) the zero map is a common doubt — yes, it's linear. (v) absolute value tricks students who don't test negative inputs.",
      generalization: "Standard pattern: present a list of maps, identify which are linear. Always start with T(0).",
      linkedConcept: "Module 2 — Matrix as the unique representation of a linear map."
    }
  }, /* ===== KILLER ===== */
  {
    id: "c11-k1",
    difficulty: "killer",
    kind: "mcq",
    marks: 2,
    timeTarget: 130,
    tags: ["Synthesis", "Cross-Module", "Family Mapping"],
    skipSignal: {
      type: "skip",
      text: "Skip if <60% — synthesis question, many plausible distractors"
    },
    statement: /*#__PURE__*/React.createElement("span", null, "A data scientist takes a dataset X (matrix of size 1000\xD750), and performs the following sequence:", /*#__PURE__*/React.createElement("br", null), "Step A \u2014 centers X by subtracting column means.", /*#__PURE__*/React.createElement("br", null), "Step B \u2014 forms the matrix C = (1/n) X\u1D40X (50\xD750 covariance).", /*#__PURE__*/React.createElement("br", null), "Step C \u2014 finds the unit vector v that maximizes v\u1D40 C v subject to \u2016v\u2016 = 1.", /*#__PURE__*/React.createElement("br", null), "Which statement BEST describes the mathematical content of Step C alone?"),
    options: ["Step C is a systems-of-equations problem (Ax = b): solve C v = b for known b.", "Step C is a linear-transformation problem: apply C to a vector v.", "Step C is an eigenvalue problem: v is the eigenvector of C for the LARGEST eigenvalue, i.e. the first principal component.", "Step C is unrelated to LA — it's pure calculus (Lagrange multipliers only)."],
    answer: "C",
    hints: [{
      label: "Conceptual redirect",
      text: "Step C maximizes a quadratic form on the unit sphere. There's a classic theorem about this."
    }, {
      label: "Key step",
      text: "The maximum of vᵀMv subject to ‖v‖ = 1 is the LARGEST eigenvalue of M, achieved by its eigenvector. This is the Rayleigh quotient theorem."
    }, {
      label: "Near-complete",
      text: "C is symmetric positive semi-definite (covariance matrix). Its largest eigenvector is PC1. Step C = PCA's defining operation."
    }],
    solution: {
      steps: [{
        label: "TRIGGER",
        body: "Saw 'maximize vᵀMv subject to ‖v‖ = 1' — instant recognition of the Rayleigh quotient."
      }, {
        label: "KEY STEP",
        body: "Set up Lagrangian L = vᵀCv − λ(vᵀv − 1). ∇L = 2Cv − 2λv = 0 ⇒ Cv = λv. This IS the eigenvalue equation. Maximum value of vᵀCv at the optimum is λ — and we want the largest such λ."
      }, {
        label: "COMPUTATION",
        body: "Step C is exactly: find the eigenvector for the largest eigenvalue of the covariance matrix. That's PC1. Hidden-structure family."
      }, {
        label: "VERIFICATION",
        body: "This is PCA in one step. The fact that Lagrange multipliers appear (as in distractor D) is exactly how you DERIVE the eigenvalue interpretation — they don't replace it."
      }],
      gateCheck: "Quadratic form maximization on unit ball → top eigenvector. This is the canonical LA-meets-optimization bridge.",
      speed: "Pattern 'max vᵀMv s.t. ‖v‖=1' → top eigenvalue. 5 seconds.",
      whatMadeHard: "Distractor (A) catches students who see Cv = λv and read it as Cv = b. Distractor (D) tempts students who only see the calculus and miss that the calculus PRODUCES the eigenvalue equation. (B) is the most subtle — it's not just applying C, it's finding the special v that satisfies Cv = λv.",
      generalization: "PageRank, vibration analysis, latent semantic indexing, max-cut spectral relaxations — all are 'extremize quadratic form' → top eigenvalue.",
      linkedConcept: "Module 6 — Eigenvalues. Module 7 — Rayleigh quotient. Module 8 — Symmetric PSD matrices and PCA.",
      negAdvisory: "Attempt: (D) eliminable (LA is involved). (A) eliminable (no b is given). Between (B) and (C), the key is 'maximize' — that's the eigenvalue extremization, not pure application."
    }
  }];
  const C11_TECHNIQUES = [{
    name: "Four-Family Classifier",
    type: "Speed Shortcut",
    when: "Any problem stated in plain English where you must pick the underlying LA technique. Single most common 1-mark conceptual question.",
    steps: ["Read only the VERB and the OBJECT. Ignore the domain (electricity, ML, graphs, etc.).", "Match verb to family: 'solve / find x such that' → Systems (1). 'Apply / rotate / project / transform' → Transformations (2). 'Long-run / dominant / principal / most important' → Hidden Structure (3). 'Minimize / maximize / best fit' → Optimization (4).", "If two families seem to apply, the question's verb decides; the solution-method family is secondary."],
    speed: "30-second classification on any LA word problem.",
    example: "Q: 'Find the unknown forces in a truss.'\nVerb: 'find unknown' → Family 1 (Systems).\nDomain word 'truss' is irrelevant.",
    danger: "Optimization problems frequently REDUCE to systems (e.g., normal equations). Don't confuse the family of the PROBLEM with the family of the SOLUTION METHOD. The question's verb tells you the problem family.",
    freq: "Frequent"
  }, {
    name: "T(0) Linearity Veto",
    type: "Trap Avoidance",
    when: "Any map T: V → W candidate for being linear. Especially y = Ax + b style.",
    steps: ["Compute T(0).", "If T(0) ≠ 0 → IMMEDIATELY conclude T is not linear (it might still be affine).", "If T(0) = 0 → must do further tests: scaling with c = −1, additivity with two non-zero vectors."],
    speed: "Eliminates affine maps in under 5 seconds. Faster than computing the full T(u+v) test.",
    example: "T(x) = 3x + 7.\nT(0) = 7 ≠ 0. Not linear. Done.",
    danger: "T(0) = 0 is NECESSARY but NOT SUFFICIENT for linearity. T(x) = x³ has T(0) = 0 but is not linear (3 is not 1). After this test, always verify scaling and additivity.",
    freq: "Frequent"
  }, {
    name: "Vector-Space Zero-Element Quick Test",
    type: "Speed Shortcut",
    when: "Asked whether a subset of a known vector space is itself a vector space (or subspace).",
    steps: ["Check: does the candidate set contain the zero element?", "If NO → not a vector space. Done.", "If YES → check closure under addition (u + v in set) and scalar multiplication (cu in set)."],
    speed: "Vetos like 'matrices with determinant = 1' in 5 seconds (no zero matrix).",
    example: "Set: 3×3 matrices with det = 1.\nZero matrix has det = 0 ≠ 1.\nNot a vector space.",
    danger: "Some sets contain 0 but still fail closure. Example: integers contain 0 but aren't a vector space over ℝ (scalar 0.5 · 1 = 0.5 not an integer). Always verify both closures after the zero test.",
    freq: "Occasional"
  }, {
    name: "Disguised-Eigenvalue Keyword Scan",
    type: "Structural Insight",
    when: "Word problems involving long-run behaviour, equilibrium, dominance, ranking, principal direction, or stationarity.",
    steps: ["Underline keywords: 'long-run', 'stationary', 'dominant', 'principal', 'most important', 'best rank-1 approximation', 'steady-state'.", "Each of these keywords means: extract the top eigenvector/eigenvalue of a structured matrix.", "Identify what the matrix is: link matrix (PageRank), transition matrix (Markov), covariance (PCA), adjacency (graph centrality), data matrix (SVD)."],
    speed: "Re-classifies a 3-minute problem as a 10-second classification.",
    example: "Q: 'In the long run, what fraction of customers ends up at each store?' → 'long run' triggers eigenvalue.\nObject: transition matrix M.\nSolution: solve Mv = v for v ≥ 0, Σv = 1.",
    danger: "If the question asks about FINITE-step behaviour (not 'long-run'), eigenvalues alone aren't enough — you may need full matrix powers or transient analysis. Don't apply eigenvalues blindly to 'after 3 steps' questions.",
    freq: "Frequent"
  }, {
    name: "Verb-Object Mapping Template",
    type: "Structural Insight",
    when: "Reading any word problem to extract its LA structure.",
    steps: ["Find the main verb. Find the main object.", "Apply the table: 'solve' + 'unknown vector' → Ax=b. 'apply' + 'known transformation' → Tv. 'find' + 'principal/dominant direction' → eigenvector. 'minimize' + 'function' → optimization.", "Sanity check: would you compute a number, a vector, a matrix, a function, or a 'pick one of {0, 1, ∞}'? That tells you the output type — which must match the family."],
    speed: "Sub-30-second mapping of any word problem.",
    example: "'Find the angle between two vectors a, b' → verb 'find', object 'angle (a number)'. Not a family problem at all — direct formula cos θ = (a·b)/(‖a‖‖b‖). Recognized instantly.",
    danger: "Some problems have NESTED verbs ('solve the eigenvalue problem'). Use the innermost verb governing the unknown. 'Solve eigenvalue problem' = find eigenvector = Hidden Structure family, not Systems.",
    freq: "Frequent"
  }];
  const C11_MISTAKES = [{
    name: "The 'Linear in x and y' Confusion",
    wrong: ["Problem: Is f(x, y) = 3x + 5y + 7 a linear map ℝ² → ℝ?", "Solution: The expression 3x + 5y + 7 has no x², no xy, no sin(x).", "Therefore each variable appears to the first power.", "By the definition of 'linear function' from high school, f is linear.", "Hence the answer is YES, f is a linear map."],
    errorLine: 3,
    errorDescription: "Conflating 'linear function' (high-school: degree-1 polynomial, allowed constants) with 'linear map' (LA: must satisfy f(0)=0 and additivity).",
    rootCause: "Two definitions of 'linear' in mathematics. High school: any first-degree polynomial in the variables. Linear algebra: a map satisfying f(au+bv) = af(u) + bf(v), which forces f(0) = 0. The +7 is allowed in the former, forbidden in the latter.",
    correct: "Apply the LA-definition test: f(0,0) = 7 ≠ 0. So f is NOT a linear map. It is an AFFINE map: f = (linear map) + constant translation.",
    prevention: "Before claiming any map is linear, always compute f(0). If non-zero, it's affine, not linear.",
    gateCost: "2 marks lost + 0.67 marks negative = net 2.67 mark loss",
    frequency: "Very Common"
  }, {
    name: "Eigenvalue Over-Classification",
    wrong: ["Problem: Solve the steady-state heat equation in a 1D rod with fixed boundary temperatures.", "Solution: The phrase 'steady-state' immediately signals an eigenvalue problem.", "So I will form the operator matrix and find its dominant eigenvector.", "The dominant eigenvector gives the steady-state temperature distribution."],
    errorLine: 1,
    errorDescription: "'Steady-state' here means time-independent EQUILIBRIUM with fixed boundary conditions — a linear system Ax = b, not an eigenvalue problem.",
    rootCause: "The keyword 'steady-state' has TWO meanings: (i) in Markov chains and PageRank, it's a stationary distribution = eigenvector for λ=1. (ii) in physics with boundary conditions, it's the solution of Ax = b after time-derivatives vanish.",
    correct: "Discretize the rod into N nodes. The steady-state PDE −u″ = 0 with boundary u(0) = T₁, u(L) = T₂ becomes Au = b where A is the tridiagonal Laplacian and b encodes the boundary. Solve Au = b — a Systems problem.",
    prevention: "Before invoking eigenvalues, ask: is there a forcing term b on the right-hand side? If yes → Systems. Pure homogeneous problems (Mv = v, no forcing) → eigenvalues.",
    gateCost: "Full 2-mark question lost, wasted 5+ minutes setting up wrong operator.",
    frequency: "Common"
  }, {
    name: "Vector Space 'Degree Exactly k' Trap",
    wrong: ["Problem: Is the set of all polynomials of degree exactly 5 a vector space?", "Solution: Polynomials of any fixed degree clearly form a structured set.", "Addition of two such polynomials yields a degree-5 polynomial.", "Scaling by a non-zero constant yields a degree-5 polynomial.", "So all closure axioms hold — it IS a vector space."],
    errorLine: 2,
    errorDescription: "Addition of two degree-5 polynomials can result in a polynomial of degree LESS THAN 5 if the leading coefficients cancel.",
    rootCause: "Student didn't probe the edge case where leading terms annihilate. Example: (x⁵ + x) + (−x⁵ + 2) = x + 2, degree 1.",
    correct: "Test with p(x) = x⁵, q(x) = −x⁵. Both degree 5. But p + q = 0, the zero polynomial, which has UNDEFINED degree (or −∞). So the set is NOT closed under addition. Not a vector space.",
    prevention: "Whenever 'exactly degree k' or 'exactly rank k' appears, suspect a closure failure via cancellation. Probe with v + (−v) of the same leading term.",
    gateCost: "1-mark loss + 0.33 neg = 1.33 marks. Multiplies if this concept appears in a 2-mark synthesis question.",
    frequency: "Common"
  }, {
    name: "Family-of-Method vs Family-of-Problem Confusion",
    wrong: ["Problem: Which LA family does least-squares line fitting belong to?", "Solution: The closed-form least-squares solution is found by solving AᵀAx = Aᵀb.", "This is a system of linear equations.", "Therefore the family is Systems of Linear Equations."],
    errorLine: 3,
    errorDescription: "The problem ASKS for minimization of squared error — that is the optimization family. The SOLUTION METHOD reduces to a system, but the problem family is set by the question's verb, not its solution.",
    rootCause: "Student conflates 'how do I compute the answer' with 'what kind of problem is this'. GATE distinguishes these explicitly.",
    correct: "The PROBLEM is: minimize Σ(yᵢ − mxᵢ − c)² over (m, c). That is Optimization (family 4). The SOLUTION lives in family (1) (Ax = b) — but that's a different question.",
    prevention: "When classifying a problem, look at the verb in the QUESTION, not the verb in the solution recipe. 'Minimize' / 'maximize' / 'best fit' → optimization, regardless of solver.",
    gateCost: "2 marks lost. Negative marking applies if this is MCQ.",
    frequency: "Common"
  }];
  const C11_PYQS = [];
  function ConceptLab11({
    progress
  }) {
    return /*#__PURE__*/React.createElement(ConceptLab, {
      num: 1,
      title: "Why Study Linear Algebra? \u2014 Classification & Recognition",
      why: /*#__PURE__*/React.createElement(React.Fragment, null, "This concept feels conceptual, but GATE CS tests it as PRECISION: can you classify a word problem into the right family in under 30 seconds? Every wasted minute on the wrong family is a 2-mark loss elsewhere. Train the classifier here."),
      patterns: C11_PATTERNS,
      problems: C11_PROBLEMS,
      techniques: C11_TECHNIQUES,
      mistakes: C11_MISTAKES,
      pyqs: C11_PYQS,
      progress: progress
    });
  }

  /* ════════════════════════════════════════════════════════════════
     ════════════════════════════════════════════════════════════════
     CONCEPT 1.2 — VECTORS: WHAT THEY REALLY ARE
     ════════════════════════════════════════════════════════════════
     ════════════════════════════════════════════════════════════════ */

  const C12_PATTERNS = [{
    name: "Vector-Arithmetic Plain Compute",
    surface: "Two or three vectors given numerically; asked to compute a linear combination, dot product, magnitude, or unit vector.",
    testing: "Whether component-wise rules are mechanical and error-free. Often a 1-mark warmup.",
    signals: ["\"compute u + 2v\"", "\"find ‖u‖\"", "\"determine the unit vector in the direction of\""],
    firstMove: "Re-read the operation, write out the component formula once at the top of the page, then plug numbers without rewriting.",
    timeBudget: 30,
    frequency: "Frequent"
  }, {
    name: "Negative-Scalar Direction Flip",
    surface: "A vector is multiplied by a negative scalar; you must reason about direction or check a claim about parallelism / equality.",
    testing: "Whether you recognize that cv with c < 0 reverses direction. Common trap: 'v and −v are parallel' — true. 'v and −v are equal' — false.",
    signals: ["\"in the direction opposite to\"", "\"parallel but not equal\"", "\"both lie on the same line\""],
    firstMove: "Visualize: cv lies on the line through origin and v. If c > 0, same direction. If c < 0, opposite direction. If c = 0, the zero vector (no direction).",
    timeBudget: 30,
    frequency: "Occasional"
  }, {
    name: "Zero-Vector Edge Case",
    surface: "A problem involves a zero or potentially-zero vector — asks about magnitude, direction, parallelism, or independence.",
    testing: "Whether you know the zero vector has magnitude 0, no defined direction, is parallel to every vector, and ANY set containing 0 is automatically dependent.",
    signals: ["\"contains the zero vector\"", "\"if v = 0, then ...\"", "\"v could be the zero vector\""],
    firstMove: "Always treat the zero vector as a special case. Magnitude = 0. Direction = undefined. Cannot be a unit vector. Always dependent in any set.",
    timeBudget: 25,
    frequency: "Frequent"
  }, {
    name: "Geometric Description ↔ Algebraic Form",
    surface: "Given a geometric description (\"vector of length 5 making angle 30° with x-axis\") OR an algebraic list, convert to the other.",
    testing: "Whether you can fluidly translate between (‖v‖, θ) polar form and (v₁, v₂) Cartesian form.",
    signals: ["\"of length\"", "\"angle of\"", "\"making\"", "\"in the direction of\""],
    firstMove: "Polar→Cartesian: (‖v‖ cos θ, ‖v‖ sin θ). Cartesian→Polar: ‖v‖ = √(v₁²+v₂²), θ = atan2(v₂, v₁). Both memorized cold.",
    timeBudget: 40,
    frequency: "Occasional"
  }, {
    name: "Magnitude / Norm Computation",
    surface: "Given a vector in ℝⁿ, compute its magnitude (length) or unit vector.",
    testing: "Whether the Pythagorean extension to n dimensions is automatic: ‖v‖ = √(v₁² + v₂² + ... + vₙ²).",
    signals: ["\"magnitude\"", "\"length\"", "\"norm\"", "\"‖v‖\"", "\"unit vector in the direction of\""],
    firstMove: "Always sum squares first, then square root. For unit vector: v / ‖v‖. NEVER compute ‖v‖² and forget the square root.",
    timeBudget: 30,
    frequency: "Frequent"
  }];
  const C12_PROBLEMS = [/* ===== EASY 1 ===== */
  {
    id: "c12-e1",
    difficulty: "easy",
    kind: "nat",
    marks: 1,
    timeTarget: 30,
    tags: ["Vector Arithmetic"],
    statement: /*#__PURE__*/React.createElement("span", null, "For ", /*#__PURE__*/React.createElement(T, {
      src: "\\mathbf{u} = (2, -1, 3)"
    }), " and ", /*#__PURE__*/React.createElement(T, {
      src: "\\mathbf{v} = (1, 4, -2)"
    }), ", compute the second (y) component of ", /*#__PURE__*/React.createElement(T, {
      src: "2\\mathbf{u} - 3\\mathbf{v}"
    }), "."),
    answer: -14,
    tolerance: 0,
    hints: [{
      label: "Conceptual redirect",
      text: "Compute component-wise. The y-component of cu is c·u₂. The y-component of cu+dv is cu₂+dv₂."
    }, {
      label: "Key step",
      text: "y-component of 2u: 2·(−1) = −2. y-component of −3v: −3·4 = −12. Sum: −14."
    }, {
      label: "Near-complete",
      text: "y-component = 2·u₂ − 3·v₂ = 2(−1) − 3(4) = −2 − 12 = −14."
    }],
    solution: {
      steps: [{
        label: "TRIGGER",
        body: "Asked for the y-component (index 2) of a linear combination — direct component-wise compute."
      }, {
        label: "KEY STEP",
        body: "(2u − 3v)₂ = 2·u₂ − 3·v₂. Substitute u₂ = −1 and v₂ = 4."
      }, {
        label: "COMPUTATION",
        body: "2(−1) − 3(4) = −2 − 12 = −14."
      }, {
        label: "VERIFICATION",
        body: "Cross-check x: 2(2) − 3(1) = 4 − 3 = 1. Cross-check z: 2(3) − 3(−2) = 6 + 6 = 12. Full result (1, −14, 12) — middle entry confirmed."
      }],
      gateCheck: "Sum-of-signed-products. Track signs carefully — negative coefficient × negative component is positive.",
      speed: "Component-wise mental math: 2(−1) = −2, then −3(4) = −12, total −14. 8 seconds.",
      whatMadeHard: "Nothing — this is a calibration question. Loss here = arithmetic carelessness.",
      generalization: "Same template for any linear combination of n-dim vectors.",
      linkedConcept: "Concept 1.3 — Linear Combinations."
    }
  }, /* ===== EASY 2 ===== */
  {
    id: "c12-e2",
    difficulty: "easy",
    kind: "nat",
    marks: 1,
    timeTarget: 30,
    tags: ["Magnitude", "Norm"],
    statement: /*#__PURE__*/React.createElement("span", null, "Find the magnitude of the vector ", /*#__PURE__*/React.createElement(T, {
      src: "\\mathbf{v} = (3, 4, 0, 12)"
    }), " in ", /*#__PURE__*/React.createElement(T, {
      src: "\\mathbb{R}^4"
    }), "."),
    answer: 13,
    tolerance: 0.01,
    hints: [{
      label: "Conceptual redirect",
      text: "Magnitude formula extends straight to n dimensions: ‖v‖ = √(Σ vᵢ²)."
    }, {
      label: "Key step",
      text: "Sum of squares: 9 + 16 + 0 + 144 = 169. √169 = 13."
    }, {
      label: "Near-complete",
      text: "‖v‖ = √(3² + 4² + 0² + 12²) = √169 = 13."
    }],
    solution: {
      steps: [{
        label: "TRIGGER",
        body: "'Magnitude' / 'norm' in any dimension — apply √(Σ squares)."
      }, {
        label: "KEY STEP",
        body: "Square each component. The 0 contributes nothing, simplifying the sum."
      }, {
        label: "COMPUTATION",
        body: "9 + 16 + 0 + 144 = 169. ‖v‖ = √169 = 13."
      }, {
        label: "VERIFICATION",
        body: "169 = 13². ✓. Recognize (3,4,12) as a Pythagorean tuple (3-4-5 with 12 added: 5² + 12² = 169)."
      }],
      gateCheck: "Square, sum, root. Never skip the root. Never put magnitudes in vector form.",
      speed: "Memorized Pythagoras chain: 3-4-5, 5-12-13, 8-15-17. Spot tuples → answer in 3 seconds.",
      whatMadeHard: "Trap: forgetting the final square root. Many students write ‖v‖ = 169.",
      generalization: "Works in any ℝⁿ. Same formula. Zero components are 'free' — they contribute nothing.",
      linkedConcept: "Module 8 — Norms and orthogonal matrices preserve norms."
    }
  }, /* ===== MEDIUM 1 ===== */
  {
    id: "c12-m1",
    difficulty: "medium",
    kind: "mcq",
    marks: 2,
    timeTarget: 60,
    tags: ["Scalar Multiplication", "Direction"],
    skipSignal: {
      type: "attempt",
      text: "Attempt — parallel vs equal is a classical distinction"
    },
    statement: /*#__PURE__*/React.createElement("span", null, "Let ", /*#__PURE__*/React.createElement(T, {
      src: "\\mathbf{v} \\neq \\mathbf{0}"
    }), ". Consider ", /*#__PURE__*/React.createElement(T, {
      src: "\\mathbf{u} = -3\\mathbf{v}"
    }), ". Which of the following is TRUE?"),
    options: ["u and v are equal vectors.", "u and v are perpendicular.", "u and v are parallel but point in opposite directions, with ‖u‖ = 3‖v‖.", "u is the zero vector since the scalar is negative."],
    answer: "C",
    hints: [{
      label: "Conceptual redirect",
      text: "Geometrically, cv with c ∈ ℝ lies on the line through origin and v. Sign of c controls direction; |c| controls length."
    }, {
      label: "Key step",
      text: "c = −3 means: opposite direction (sign), three times the length (magnitude)."
    }, {
      label: "Near-complete",
      text: "Parallel ≠ equal. Two vectors are parallel iff they lie on the same line through origin. They are equal iff their components match exactly."
    }],
    solution: {
      steps: [{
        label: "TRIGGER",
        body: "Negative scalar × non-zero vector — recall the direction-flip rule."
      }, {
        label: "KEY STEP",
        body: "u = −3v. Magnitude: ‖u‖ = |−3|·‖v‖ = 3‖v‖. Direction: opposite to v (because of the negative sign)."
      }, {
        label: "COMPUTATION",
        body: "Same line as v (so parallel), opposite direction, magnitude tripled. Option (C)."
      }, {
        label: "VERIFICATION",
        body: "Take v = (1, 0). Then u = (−3, 0). Magnitudes: ‖u‖ = 3, ‖v‖ = 1. Direction along x-axis but flipped. ✓"
      }],
      gateCheck: "Parallel = same line. Equal = same components. Don't confuse them.",
      speed: "Negative scalar → flip + scale. ‖u‖ = |c|·‖v‖. 10 seconds.",
      whatMadeHard: "Distractor (A): students who associate 'multiple of v' with 'equal to v'. Distractor (D): students who conflate negative scalar with zero result.",
      generalization: "Same template for any c ∈ ℝ \\ {0}. If c = 0, result is the zero vector (a separate case).",
      linkedConcept: "Concept 1.4 — Two parallel vectors are linearly dependent.",
      negAdvisory: "Attempt: (D) eliminable (cv ≠ 0 unless c=0 or v=0). Between (A) and (C), direction logic decides."
    }
  }, /* ===== MEDIUM 2 ===== */
  {
    id: "c12-m2",
    difficulty: "medium",
    kind: "mcq",
    marks: 2,
    timeTarget: 70,
    tags: ["Zero Vector", "Trap"],
    skipSignal: {
      type: "attempt",
      text: "Attempt — zero vector is testable in 10 seconds with the right reflex"
    },
    statement: /*#__PURE__*/React.createElement("span", null, "Which of the following statements about the zero vector ", /*#__PURE__*/React.createElement(T, {
      src: "\\mathbf{0}"
    }), " in ", /*#__PURE__*/React.createElement(T, {
      src: "\\mathbb{R}^n"
    }), " is FALSE?"),
    options: ["0 is parallel to every vector in ℝⁿ.", "0 has magnitude 0.", "0 has a uniquely defined unit vector.", "Any set of vectors that contains 0 is linearly dependent."],
    answer: "C",
    hints: [{
      label: "Conceptual redirect",
      text: "Unit vector of v is v/‖v‖. What happens when ‖v‖ = 0?"
    }, {
      label: "Key step",
      text: "Division by zero is undefined. The zero vector has NO unit vector."
    }, {
      label: "Near-complete",
      text: "All other statements are well-known properties of 0."
    }],
    solution: {
      steps: [{
        label: "TRIGGER",
        body: "Question asks for the FALSE statement among zero-vector properties — scan each option against your memorized list."
      }, {
        label: "KEY STEP",
        body: "Unit vector formula: û = v/‖v‖. For v = 0, ‖v‖ = 0, so v/‖v‖ is 0/0 — undefined. There is NO unit vector for 0."
      }, {
        label: "COMPUTATION",
        body: "(A) True: 0 = 0·v for any v, so parallel. (B) True by definition. (C) FALSE — undefined. (D) True: 1·0 + 0·v + ... + 0·vₖ = 0 is a nontrivial linear combination giving 0."
      }, {
        label: "VERIFICATION",
        body: "Another angle for (D): a set with 0 always satisfies the dependency equation with coefficient 1 on 0 and 0 elsewhere — nontrivial. So dependent."
      }],
      gateCheck: "Memorize the zero vector's 4 properties cold. They appear every other year disguised in MCQs.",
      speed: "Spot 'unit vector' for 0 → undefined → FALSE. 8 seconds.",
      whatMadeHard: "Students often pick (A) because 'parallel to everything' sounds wrong. But it's true precisely because 0 has no direction to disagree.",
      generalization: "Any property requiring division by magnitude (unit vector, direction angle, projection direction) breaks for the zero vector.",
      linkedConcept: "Concept 1.4 — Sets containing 0 are always dependent.",
      negAdvisory: "Attempt: only one option can be false in a 'FALSE' question. Cross-check each. (A) and (D) are textbook true; (B) is definition; (C) is the outlier."
    }
  }, /* ===== MEDIUM 3 ===== */
  {
    id: "c12-m3",
    difficulty: "medium",
    kind: "nat",
    marks: 2,
    timeTarget: 75,
    tags: ["Unit Vector", "Direction"],
    statement: /*#__PURE__*/React.createElement("span", null, "Find the x-component of the unit vector in the direction of ", /*#__PURE__*/React.createElement(T, {
      src: "\\mathbf{v} = (4, -3, 12)"
    }), ". Report your answer rounded to 4 decimal places."),
    answer: 0.3077,
    tolerance: 0.001,
    hints: [{
      label: "Conceptual redirect",
      text: "Unit vector formula: û = v/‖v‖. x-component is v₁ / ‖v‖."
    }, {
      label: "Key step",
      text: "Compute ‖v‖ = √(16 + 9 + 144) = √169 = 13. So x-component = 4/13."
    }, {
      label: "Near-complete",
      text: "4/13 ≈ 0.30769 ≈ 0.3077."
    }],
    solution: {
      steps: [{
        label: "TRIGGER",
        body: "Unit vector — need magnitude first, then divide each component."
      }, {
        label: "KEY STEP",
        body: "‖v‖ = √(16 + 9 + 144) = √169 = 13. Once you spot (4, 3, 12) → 13 (since 5² + 12² = 169), the magnitude is instant."
      }, {
        label: "COMPUTATION",
        body: "x-component of û = 4/13 ≈ 0.30769..."
      }, {
        label: "VERIFICATION",
        body: "Quick check: full unit vector is (4/13, −3/13, 12/13). Sum of squares: (16 + 9 + 144)/169 = 169/169 = 1. ✓"
      }],
      gateCheck: "Unit vector squared components must sum to 1. Always verify if time permits.",
      speed: "Pythagorean tuple (4, 3, 12) → 13. Then 4/13 mentally → 0.3077.",
      whatMadeHard: "Pre-step trap: forgetting to compute magnitude first and dividing component by an arbitrary number.",
      generalization: "Same recipe in any ℝⁿ: û = v/‖v‖.",
      linkedConcept: "Module 8 — Orthonormal basis built from unit vectors."
    }
  }, /* ===== HARD 1 ===== */
  {
    id: "c12-h1",
    difficulty: "hard",
    kind: "mcq",
    marks: 2,
    timeTarget: 100,
    tags: ["Vector Equation", "Geometric Reasoning"],
    skipSignal: {
      type: "attempt",
      text: "Attempt — geometric intuition gives the answer in seconds"
    },
    statement: /*#__PURE__*/React.createElement("span", null, "Vectors ", /*#__PURE__*/React.createElement(T, {
      src: "\\mathbf{a}"
    }), " and ", /*#__PURE__*/React.createElement(T, {
      src: "\\mathbf{b}"
    }), " in \u211D\xB2 satisfy ", /*#__PURE__*/React.createElement(T, {
      src: "\\|\\mathbf{a}\\| = \\|\\mathbf{b}\\| = 1"
    }), " and ", /*#__PURE__*/React.createElement(T, {
      src: "\\|\\mathbf{a} + \\mathbf{b}\\| = \\sqrt{2}"
    }), ". What is the angle between them (in degrees)?"),
    options: ["0°", "45°", "90°", "180°"],
    answer: "C",
    hints: [{
      label: "Conceptual redirect",
      text: "‖a+b‖² = ‖a‖² + 2(a·b) + ‖b‖². Expand and isolate a·b."
    }, {
      label: "Key step",
      text: "2 = 1 + 2(a·b) + 1 ⇒ a·b = 0. Orthogonal vectors."
    }, {
      label: "Near-complete",
      text: "a·b = 0 with both unit vectors ⇒ cos θ = 0 ⇒ θ = 90°."
    }],
    solution: {
      steps: [{
        label: "TRIGGER",
        body: "Norm of sum given — expand ‖a + b‖² using a·a + 2a·b + b·b."
      }, {
        label: "KEY STEP",
        body: "(√2)² = 2. ‖a‖² + ‖b‖² + 2(a·b) = 1 + 1 + 2(a·b) = 2. So a·b = 0."
      }, {
        label: "COMPUTATION",
        body: "a·b = ‖a‖‖b‖ cos θ = 1·1·cos θ = cos θ. cos θ = 0 ⇒ θ = 90°."
      }, {
        label: "VERIFICATION",
        body: "Geometric picture: |a+b| = √2 when both are unit and at right angles, since the diagonal of a unit square has length √2. ✓"
      }],
      gateCheck: "Pythagorean magnitude on the sum diagonal = √2 for unit-vector right angle. Memorize this picture.",
      speed: "‖a+b‖² = 2 = 1 + 1 ⇒ no cross term ⇒ perpendicular. 12 seconds.",
      whatMadeHard: "Without the algebraic expansion, students might guess 45° (sounds 'medium').",
      generalization: "‖a+b‖² = ‖a‖² + ‖b‖² ⇔ a ⊥ b. The general Pythagorean theorem in ℝⁿ.",
      linkedConcept: "Module 8 — Orthogonality and the Pythagorean theorem for vectors.",
      negAdvisory: "Attempt: only 4 distinct angles, algebra eliminates 0° and 180°. Between 45° and 90°, expansion decides."
    }
  }, /* ===== HARD 2 ===== */
  {
    id: "c12-h2",
    difficulty: "hard",
    kind: "nat",
    marks: 2,
    timeTarget: 110,
    tags: ["Vector Magnitude", "Inequalities"],
    statement: /*#__PURE__*/React.createElement("span", null, "Let ", /*#__PURE__*/React.createElement(T, {
      src: "\\mathbf{u}, \\mathbf{v} \\in \\mathbb{R}^3"
    }), " with ", /*#__PURE__*/React.createElement(T, {
      src: "\\|\\mathbf{u}\\| = 5"
    }), " and ", /*#__PURE__*/React.createElement(T, {
      src: "\\|\\mathbf{v}\\| = 12"
    }), ". What is the LARGEST possible value of ", /*#__PURE__*/React.createElement(T, {
      src: "\\|\\mathbf{u} + \\mathbf{v}\\|"
    }), "?"),
    answer: 17,
    tolerance: 0.01,
    hints: [{
      label: "Conceptual redirect",
      text: "Triangle inequality: ‖u+v‖ ≤ ‖u‖ + ‖v‖. When does equality hold?"
    }, {
      label: "Key step",
      text: "Equality when u and v point in the same direction (parallel, same sign)."
    }, {
      label: "Near-complete",
      text: "Maximum = 5 + 12 = 17, achieved when u, v are parallel and codirectional."
    }],
    solution: {
      steps: [{
        label: "TRIGGER",
        body: "Maximum of ‖u + v‖ given individual magnitudes — triangle inequality."
      }, {
        label: "KEY STEP",
        body: "Triangle inequality: ‖u + v‖ ≤ ‖u‖ + ‖v‖ = 5 + 12 = 17. Equality ⇔ u and v point in the same direction."
      }, {
        label: "COMPUTATION",
        body: "Maximum = 17. Achieved at e.g., u = (5, 0, 0), v = (12, 0, 0)."
      }, {
        label: "VERIFICATION",
        body: "Counter-check: minimum = |‖u‖ − ‖v‖| = 7 (when opposite directions). Range is [7, 17]."
      }],
      gateCheck: "Triangle inequality forms a hard upper bound. Equality iff codirectional.",
      speed: "Sum-of-magnitudes is the upper bound. 8 seconds.",
      whatMadeHard: "Students often try to set up unknown angle θ and maximize cos θ — works but slow.",
      generalization: "Min: |‖u‖−‖v‖|. Max: ‖u‖+‖v‖. Achieved at antiparallel and parallel respectively.",
      linkedConcept: "Module 8 — Norm inequalities, Cauchy-Schwarz."
    }
  }, /* ===== HARD 3 ===== */
  {
    id: "c12-h3",
    difficulty: "hard",
    kind: "mcq",
    marks: 2,
    timeTarget: 100,
    tags: ["Vector Equations", "Elimination"],
    skipSignal: {
      type: "attempt",
      text: "Attempt — coupled vector equations reduce to a simple system"
    },
    statement: /*#__PURE__*/React.createElement("span", null, "If ", /*#__PURE__*/React.createElement(T, {
      src: "3\\mathbf{u} + 2\\mathbf{v} = (8, 4, 7)"
    }), " and ", /*#__PURE__*/React.createElement(T, {
      src: "\\mathbf{u} - \\mathbf{v} = (1, 3, -1)"
    }), ", what is ", /*#__PURE__*/React.createElement(T, {
      src: "\\mathbf{v}"
    }), "?"),
    options: ["(1, −1, 2)", "(2, −1, 1)", "(0, 2, 1)", "(1, 2, 0)"],
    answer: "A",
    hints: [{
      label: "Conceptual redirect",
      text: "Two vector equations in two unknown vectors. Eliminate u like a 2×2 scalar system."
    }, {
      label: "Key step",
      text: "From u − v = (1, 3, −1), get u = v + (1, 3, −1). Substitute into 3u + 2v = (8, 4, 7)."
    }, {
      label: "Near-complete",
      text: "3(v + (1, 3, −1)) + 2v = (8, 4, 7) ⇒ 5v + (3, 9, −3) = (8, 4, 7) ⇒ 5v = (5, −5, 10) ⇒ v = (1, −1, 2)."
    }],
    solution: {
      steps: [{
        label: "TRIGGER",
        body: "Two coupled vector equations — same technique as a 2x2 scalar system, but each 'equation' is 3 component equations stacked."
      }, {
        label: "KEY STEP",
        body: "From eq.2: u = v + (1, 3, −1). Substitute into eq.1: 3(v + (1, 3, −1)) + 2v = (8, 4, 7) ⇒ 3v + (3, 9, −3) + 2v = (8, 4, 7) ⇒ 5v = (8, 4, 7) − (3, 9, −3) = (5, −5, 10)."
      }, {
        label: "COMPUTATION",
        body: "v = (5, −5, 10) / 5 = (1, −1, 2). Then u = v + (1, 3, −1) = (2, 2, 1)."
      }, {
        label: "VERIFICATION",
        body: "Plug back into both original equations:\n3u + 2v = 3(2, 2, 1) + 2(1, −1, 2) = (6, 6, 3) + (2, −2, 4) = (8, 4, 7). ✓\nu − v = (2, 2, 1) − (1, −1, 2) = (1, 3, −1). ✓\nBoth match. Answer: (A) v = (1, −1, 2)."
      }],
      gateCheck: "Always verify by substitution into BOTH original equations. Cheap check, catches arithmetic slips.",
      speed: "Substitution method: under 60 seconds.",
      whatMadeHard: "Two vector equations look intimidating but reduce to component-wise scalar arithmetic. Easy to misalign components under time pressure.",
      generalization: "Same template for any number of vector equations in vector unknowns — treat as a stacked system.",
      linkedConcept: "Module 3 — Solving linear systems Ax = b.",
      negAdvisory: "Attempt: testing each option by substitution is fast (~30s per option). Only one will satisfy both equations."
    }
  }, /* ===== KILLER ===== */
  {
    id: "c12-k1",
    difficulty: "killer",
    kind: "mcq",
    marks: 2,
    timeTarget: 140,
    tags: ["Synthesis", "Geometric", "Zero Vector"],
    skipSignal: {
      type: "skip",
      text: "Skip if <60% — multi-step geometric reasoning"
    },
    statement: /*#__PURE__*/React.createElement("span", null, "In ", /*#__PURE__*/React.createElement(T, {
      src: "\\mathbb{R}^3"
    }), ", let ", /*#__PURE__*/React.createElement(T, {
      src: "\\mathbf{a} = (1, 0, 0)"
    }), ", ", /*#__PURE__*/React.createElement(T, {
      src: "\\mathbf{b} = (0, 1, 0)"
    }), ", ", /*#__PURE__*/React.createElement(T, {
      src: "\\mathbf{c} = (0, 0, 1)"
    }), ". Find a unit vector ", /*#__PURE__*/React.createElement(T, {
      src: "\\mathbf{w}"
    }), " in the direction of ", /*#__PURE__*/React.createElement(T, {
      src: "\\mathbf{a} + \\mathbf{b} + \\mathbf{c}"
    }), ". What is its dot product with ", /*#__PURE__*/React.createElement(T, {
      src: "\\mathbf{a}"
    }), "?"),
    options: ["1/3", "1/√3", "1/√2", "1"],
    answer: "B",
    hints: [{
      label: "Conceptual redirect",
      text: "First form a + b + c, then divide by its magnitude to get w, then dot with a."
    }, {
      label: "Key step",
      text: "a + b + c = (1, 1, 1). Magnitude = √3. So w = (1/√3, 1/√3, 1/√3). w · a = 1/√3."
    }, {
      label: "Near-complete",
      text: "1/√3 ≈ 0.577. Equivalent rationalized form: √3/3."
    }],
    solution: {
      steps: [{
        label: "TRIGGER",
        body: "Multi-step: form a vector, normalize it, then dot with another. All standard, but sequencing matters."
      }, {
        label: "KEY STEP",
        body: "a + b + c = (1, 1, 1). ‖(1,1,1)‖ = √(1+1+1) = √3. w = (1/√3)(1, 1, 1)."
      }, {
        label: "COMPUTATION",
        body: "w · a = (1/√3)(1) + (1/√3)(0) + (1/√3)(0) = 1/√3."
      }, {
        label: "VERIFICATION",
        body: "Geometric: w points along the main diagonal of the unit cube. Its angle with a (x-axis) satisfies cos θ = w · a = 1/√3. So θ = arccos(1/√3) ≈ 54.7°."
      }],
      gateCheck: "Unit vector dot axis vector = direction cosine. For the all-ones diagonal in ℝⁿ, this is 1/√n.",
      speed: "(1,1,1)/√3 instantly. Dot with x̂ gives 1/√3. 20 seconds.",
      whatMadeHard: "Trap: dotting with a BEFORE normalizing gives 1, which is option (D). Read the question carefully: the question wants 'dot product of unit vector w with a', not 'dot product of (a+b+c) with a'.",
      generalization: "The diagonal of the unit n-cube has direction (1,1,...,1)/√n. Its dot with any axis vector is 1/√n.",
      linkedConcept: "Module 8 — Orthonormal basis and direction cosines.",
      negAdvisory: "Attempt: (D) is the trap for un-normalized dot. (A) = 1/3 is the SQUARED direction cosine. (C) = 1/√2 fits a 2D diagonal, not 3D. (B) is 1/√3."
    }
  }];
  const C12_TECHNIQUES = [{
    name: "Pythagorean Magnitude (n-dim)",
    type: "Speed Shortcut",
    when: "Any magnitude / norm / length of an n-dimensional vector.",
    steps: ["Square each component.", "Sum the squares.", "Take the square root. Never skip this step."],
    speed: "‖v‖ in ℝⁿ in under 10 seconds.",
    example: "v = (1, 2, 2): ‖v‖² = 1 + 4 + 4 = 9. ‖v‖ = 3.",
    danger: "Forgetting the square root. Always sanity-check: if ‖v‖² = 169 and you write ‖v‖ = 169, you're off by a factor of 13. Common in time pressure.",
    freq: "Very Frequent"
  }, {
    name: "Pythagorean Tuple Recognition",
    type: "Speed Shortcut",
    when: "When component values match memorized Pythagorean tuples.",
    steps: ["Memorize: (3, 4) → 5; (5, 12) → 13; (8, 15) → 17; (7, 24) → 25; (20, 21) → 29.", "When you see two of these numbers in a vector, expect the magnitude to be the third.", "Generalizes: (3, 4, 12) → 13 (because 5² + 12² = 169)."],
    speed: "Magnitude in 3 seconds without computing.",
    example: "v = (4, 0, 3): magnitude 5 (3-4-5 tuple, zero is free).",
    danger: "Don't apply blindly without verifying. (3, 4, 4) is NOT 5 (it's √41). The tuple must include the magnitude (5) as well.",
    freq: "Frequent"
  }, {
    name: "Unit Vector in One Step",
    type: "Speed Shortcut",
    when: "Asked for unit vector in direction of v.",
    steps: ["Compute ‖v‖ once.", "Divide every component by ‖v‖.", "Verify: squared components sum to 1."],
    speed: "Unit vector in under 15 seconds.",
    example: "v = (4, -3, 12) → ‖v‖ = 13 → û = (4/13, -3/13, 12/13). Check: (16 + 9 + 144)/169 = 1. ✓",
    danger: "Zero vector has NO unit vector (division by zero). Always check v ≠ 0 before applying this technique.",
    freq: "Frequent"
  }, {
    name: "Zero-Vector 4-Property Reflex",
    type: "Trap Avoidance",
    when: "Any question involving a vector that COULD be zero, or asking about properties of 0.",
    steps: ["Memorize the 4 facts: (1) ‖0‖ = 0. (2) 0 is parallel to every vector (it's 0·v for any v). (3) 0 has NO unit vector / NO direction. (4) Any set containing 0 is linearly dependent.", "When 0 appears in a problem, scan: is the operation defined for 0? (E.g., unit vector → undefined.)", "If the problem hints v could be 0, treat it as an explicit case and verify the operation still makes sense."],
    speed: "Zero-vector edge cases handled in under 5 seconds.",
    example: "Q: 'Find unit vector for 0' → undefined. Q: 'Are 0 and v parallel?' → yes, trivially.",
    danger: "Don't conflate 'parallel to every vector' with 'equal to every vector' or with 'orthogonal to every vector'. 0 is parallel to all, equal to none (except itself), and yes — also orthogonal to all (0 · v = 0 always). Both parallel AND orthogonal — only 0 has this property.",
    freq: "Frequent"
  }, {
    name: "Triangle Inequality Bounds",
    type: "Structural Insight",
    when: "Bounding ‖u + v‖ or ‖u − v‖ given individual magnitudes.",
    steps: ["Upper bound: ‖u + v‖ ≤ ‖u‖ + ‖v‖, with equality when u, v are parallel and codirectional.", "Lower bound: ‖u + v‖ ≥ |‖u‖ − ‖v‖|, with equality when u, v are antiparallel.", "For ‖u − v‖, swap roles: ‖u − v‖ ≤ ‖u‖ + ‖v‖ (when antiparallel); ‖u − v‖ ≥ |‖u‖ − ‖v‖| (when codirectional)."],
    speed: "Maximum / minimum of ‖u ± v‖ in under 10 seconds given just magnitudes.",
    example: "‖u‖ = 3, ‖v‖ = 4. ‖u + v‖ ∈ [1, 7]. Max 7 at parallel, min 1 at antiparallel.",
    danger: "Equality cases require specific direction relationships. Generic vectors with given magnitudes give intermediate values — don't assume max or min applies.",
    freq: "Occasional"
  }];
  const C12_MISTAKES = [{
    name: "Forgetting the Square Root in Magnitude",
    wrong: ["Problem: Find ‖v‖ where v = (3, 4, 12).", "Solution: ‖v‖² = v₁² + v₂² + v₃² = 9 + 16 + 144 = 169.", "Therefore ‖v‖ = 169."],
    errorLine: 2,
    errorDescription: "Wrote ‖v‖ = 169 instead of √169 = 13.",
    rootCause: "Student computed ‖v‖² and didn't take the root before writing the final answer. Common under time pressure or when the intermediate value 'looks final'.",
    correct: "‖v‖² = 169 ⇒ ‖v‖ = √169 = 13.",
    prevention: "Always write the symbol √ FIRST when the question asks for magnitude. Compute the inside, then root.",
    gateCost: "1-mark NAT or 2-mark MCQ if a wrong distractor is listed.",
    frequency: "Very Common"
  }, {
    name: "Negative Magnitude",
    wrong: ["Problem: Find ‖v‖ where v = (−3, −4).", "Solution: ‖v‖² = 9 + 16 = 25.", "Since v has negative components, ‖v‖ = −5."],
    errorLine: 2,
    errorDescription: "Magnitudes are ALWAYS non-negative. Squaring kills the sign; the square root returns the principal (non-negative) root.",
    rootCause: "Student carries the 'negative' from components to the magnitude. Magnitude is a LENGTH, never negative.",
    correct: "‖v‖² = 25 ⇒ ‖v‖ = +5. Sign of components doesn't affect magnitude.",
    prevention: "Magnitude / norm / length is always ≥ 0 by definition. If you ever write a negative magnitude, stop and correct.",
    gateCost: "1-mark loss + neg = 1.33.",
    frequency: "Common"
  }, {
    name: "Unit Vector for the Zero Vector",
    wrong: ["Problem: Find the unit vector in the direction of v = (0, 0, 0).", "Solution: Use û = v / ‖v‖.", "‖v‖ = 0.", "So û = (0/0, 0/0, 0/0) = (1, 1, 1) by treating 0/0 as 1."],
    errorLine: 3,
    errorDescription: "0/0 is undefined. The zero vector has NO direction and therefore no unit vector.",
    rootCause: "Student applies the formula mechanically without checking the precondition v ≠ 0.",
    correct: "The zero vector has no unit vector. The answer is 'undefined' or 'does not exist'. Many MCQs will list this as an option.",
    prevention: "Before computing û = v/‖v‖, verify v ≠ 0. If v = 0 (or could be), the answer is 'undefined'.",
    gateCost: "2-mark trap. GATE has used this exact distractor.",
    frequency: "Common"
  }, {
    name: "Confusing Parallel with Equal",
    wrong: ["Problem: u = 3v and v ≠ 0. True or false: u = v?", "Solution: Since u = 3v, the vectors u and v are scalar multiples.", "Scalar multiples of a vector are PARALLEL to it.", "Parallel vectors have the same direction.", "Same direction means they are equal as vectors.", "Therefore u = v."],
    errorLine: 4,
    errorDescription: "Parallel ≠ same magnitude. Parallel ≠ equal. u and v lie on the same line, but ‖u‖ = 3‖v‖, so u ≠ v.",
    rootCause: "Conflating three distinct notions: parallel (same line), same direction (same orientation along that line), and equal (same components).",
    correct: "Parallel means same line through origin. Equal means same components. u = 3v is parallel AND same-direction, but NOT equal (it's 3× longer).",
    prevention: "Two vectors are equal iff their components are identical. Two parallel vectors are equal iff one is exactly 1 times the other.",
    gateCost: "2-mark loss + 0.67 neg = 2.67 marks.",
    frequency: "Common"
  }, {
    name: "Adding Where You Should Have Multiplied",
    wrong: ["Problem: Find 2u + 3v where u = (1, 2) and v = (4, 1).", "Solution: 2u + 3v = 2·(1, 2) + 3·(4, 1).", "= (2, 2) + (3, 3) ... ", "(wait — scalar 2 times vector (1, 2) means add 2 to each component?)", "= (3, 4) + (7, 4) = (10, 8)."],
    errorLine: 2,
    errorDescription: "Scalar multiplication multiplies each component by the scalar — does not add the scalar to each component.",
    rootCause: "Conflating two different operations: scalar × vector (multiply each component) and vector + scalar (NOT defined for general vectors).",
    correct: "2·(1, 2) = (2, 4), not (2, 2) and not (3, 4). 3·(4, 1) = (12, 3). Sum: (14, 7).",
    prevention: "Scalar multiplication = multiplicative scaling of each component. NEVER add the scalar to components.",
    gateCost: "2-mark wrong answer. Catastrophic if it cascades into a multi-step problem.",
    frequency: "Common"
  }];
  const C12_PYQS = [];
  function ConceptLab12({
    progress
  }) {
    return /*#__PURE__*/React.createElement(ConceptLab, {
      num: 2,
      title: "Vectors: What They Really Are \u2014 Arithmetic, Magnitude, Zero-Vector Traps",
      why: /*#__PURE__*/React.createElement(React.Fragment, null, "Vectors are the atom of linear algebra. Every later concept \u2014 span, rank, eigenvalue, decomposition \u2014 assumes you can compute vector arithmetic without thinking. This lab hardens that reflex AND patches the zero-vector / unit-vector / direction traps that have killed 1-mark and 2-mark questions in real GATE papers."),
      patterns: C12_PATTERNS,
      problems: C12_PROBLEMS,
      techniques: C12_TECHNIQUES,
      mistakes: C12_MISTAKES,
      pyqs: C12_PYQS,
      progress: progress
    });
  }

  /* ════════════════════════════════════════════════════════════════
     ════════════════════════════════════════════════════════════════
     CONCEPT 1.3 — LINEAR COMBINATIONS
     ════════════════════════════════════════════════════════════════
     ════════════════════════════════════════════════════════════════ */

  const C13_PATTERNS = [{
    name: "The LC-as-System Disguise",
    surface: "Question reads: \"find scalars a, b, c such that a·u + b·v + c·w = x\". No matrix mentioned, no Ax = b mentioned.",
    testing: "Whether you recognize that this is EXACTLY the linear-system Ax = b where A's columns are u, v, w and the right-hand side is x. Students who don't recognize this disguise waste 4-5 minutes on algebra.",
    signals: ["\"find scalars\"", "\"determine constants a, b, c such that\"", "\"express x as a combination of\""],
    firstMove: "Stack u, v, w as columns of a matrix A. Then a·u + b·v + c·w = x becomes A·(a, b, c)ᵀ = x. Now you're solving Ax = b — use augmented matrix and row reduction.",
    timeBudget: 30,
    frequency: "Very Frequent"
  }, {
    name: "The Reachability Check",
    surface: "Given vectors v₁, ..., vₖ and a target b, asked whether b lies in span{v₁, ..., vₖ}, or whether b is reachable as their linear combination.",
    testing: "Whether you can translate 'b in span' to 'Ax = b consistent' via the augmented-matrix consistency check (rank A = rank [A|b]).",
    signals: ["\"is b in the span of\"", "\"can b be written as\"", "\"does there exist scalars\"", "\"reachable by combinations of\""],
    firstMove: "Form A = [v₁ v₂ ... vₖ]. Form [A | b]. Row reduce. If rank A = rank [A|b], YES (b is reachable). If rank A < rank [A|b], NO.",
    timeBudget: 60,
    frequency: "Very Frequent"
  }, {
    name: "Matrix-Vector Product as LC of Columns",
    surface: "Asked about A·x where A is m×n and x is in ℝⁿ. May ask: what is the result, or what does x's pattern mean about A's columns.",
    testing: "Whether you've internalized: A·x is a LINEAR COMBINATION of A's columns, weighted by x's entries. This view unlocks the column picture for Modules 2, 3, 4.",
    signals: ["\"A·x\"", "\"matrix times a vector\"", "\"column space\"", "\"A x = b\""],
    firstMove: "Mentally rewrite Ax as x₁·(col 1) + x₂·(col 2) + ... + xₙ·(col n). NEVER compute row-by-row when you're trying to understand structure.",
    timeBudget: 35,
    frequency: "Frequent"
  }, {
    name: "The Parametric / Geometric LC",
    surface: "Asked about a midpoint, a parametric line through a point in a direction, a convex combination, or a centroid.",
    testing: "Whether you recognize geometric constructs as LCs: midpoint = ½u + ½v, line through P in direction d = P + t·d, centroid = (A+B+C)/3.",
    signals: ["\"midpoint of\"", "\"parametric form\"", "\"line through\"", "\"centroid\"", "\"convex combination\""],
    firstMove: "Identify the structure: midpoint = ½u + ½v (combination weights sum to 1, equal). Line = u + t·v (one weight unrestricted). Convex = Σ αᵢ vᵢ with αᵢ ≥ 0, Σαᵢ = 1.",
    timeBudget: 40,
    frequency: "Occasional"
  }, {
    name: "The Trivial-vs-Nontrivial Combination",
    surface: "Asked about Σ cᵢ vᵢ = 0. Are there only c₁ = c₂ = ... = 0 solutions, or do nontrivial solutions exist?",
    testing: "Whether you know this is the LINEAR INDEPENDENCE check (the bridge to Concept 1.4). Trivial-only = independent. Nontrivial exists = dependent.",
    signals: ["\"Σ cᵢ vᵢ = 0\"", "\"trivial solution\"", "\"nontrivial combination\"", "\"only zero coefficients\""],
    firstMove: "Form A = [v₁ v₂ ... vₖ]. Solve Ax = 0 (homogeneous). If x = 0 is the only solution, independent. If other solutions exist, dependent.",
    timeBudget: 50,
    frequency: "Very Frequent"
  }];
  const C13_PROBLEMS = [/* ===== EASY 1 ===== */
  {
    id: "c13-e1",
    difficulty: "easy",
    kind: "nat",
    marks: 1,
    timeTarget: 30,
    tags: ["LC Compute", "Vector Arithmetic"],
    statement: /*#__PURE__*/React.createElement("span", null, "Let ", /*#__PURE__*/React.createElement(T, {
      src: "\\mathbf{u} = (1, 2)"
    }), ", ", /*#__PURE__*/React.createElement(T, {
      src: "\\mathbf{v} = (3, -1)"
    }), ". What is the x-component of the linear combination ", /*#__PURE__*/React.createElement(T, {
      src: "2\\mathbf{u} - \\mathbf{v}"
    }), "?"),
    answer: -1,
    tolerance: 0,
    hints: [{
      label: "Conceptual redirect",
      text: "LC = sum of (coefficient · vector). Component-wise computation."
    }, {
      label: "Key step",
      text: "x-component: 2·u₁ − v₁ = 2(1) − 3 = −1."
    }, {
      label: "Near-complete",
      text: "2u = (2, 4). −v = (−3, 1). Sum: (2−3, 4+1) = (−1, 5). x = −1."
    }],
    solution: {
      steps: [{
        label: "TRIGGER",
        body: "Numerical LC computation — apply scaling and addition componentwise."
      }, {
        label: "KEY STEP",
        body: "Just for the x-component: 2·u₁ + (−1)·v₁ = 2(1) − 3 = −1."
      }, {
        label: "COMPUTATION",
        body: "x-component = −1."
      }, {
        label: "VERIFICATION",
        body: "Full result: 2u − v = (2−3, 4+1) = (−1, 5). x = −1. ✓"
      }],
      gateCheck: "Component-wise compute. Track signs.",
      speed: "Mental math: 2−3 = −1. 5 seconds.",
      whatMadeHard: "Trivial in isolation — but in a 30-minute paper, arithmetic slips here cost marks.",
      generalization: "Same template for any LC in any ℝⁿ.",
      linkedConcept: "Concept 1.2 — Vector arithmetic."
    }
  }, /* ===== EASY 2 ===== */
  {
    id: "c13-e2",
    difficulty: "easy",
    kind: "mcq",
    marks: 1,
    timeTarget: 35,
    tags: ["LC Recognition"],
    skipSignal: {
      type: "attempt",
      text: "Attempt — pure definitional"
    },
    statement: /*#__PURE__*/React.createElement("span", null, "Which of the following is a linear combination of ", /*#__PURE__*/React.createElement(T, {
      src: "\\mathbf{u} = (1, 0)"
    }), " and ", /*#__PURE__*/React.createElement(T, {
      src: "\\mathbf{v} = (0, 1)"
    }), "?"),
    options: ["Only vectors of the form (a, 0) where a ∈ ℝ.", "Only vectors of the form (0, b) where b ∈ ℝ.", "Any vector (a, b) where a, b ∈ ℝ.", "Only the vector (1, 1)."],
    answer: "C",
    hints: [{
      label: "Conceptual redirect",
      text: "An LC of u and v has the form a·u + b·v for SOME scalars a, b ∈ ℝ."
    }, {
      label: "Key step",
      text: "a·(1, 0) + b·(0, 1) = (a, b). Varying a and b independently gives EVERY vector (a, b) in ℝ²."
    }, {
      label: "Near-complete",
      text: "u and v are the standard basis vectors — their LCs span all of ℝ²."
    }],
    solution: {
      steps: [{
        label: "TRIGGER",
        body: "Asked which set of vectors can be written as a·u + b·v — that's the SPAN of {u, v}."
      }, {
        label: "KEY STEP",
        body: "a·(1,0) + b·(0,1) = (a, b). The scalars a, b range over all of ℝ, so the output ranges over all of ℝ²."
      }, {
        label: "COMPUTATION",
        body: "Span{u, v} = ℝ². Answer: (C)."
      }, {
        label: "VERIFICATION",
        body: "Given any target (p, q), choose a = p, b = q. Works for every (p, q). ✓"
      }],
      gateCheck: "Two non-parallel vectors in ℝ² always span all of ℝ². Memorize.",
      speed: "Recognize u, v as e₁, e₂ → LC is everything. 5 seconds.",
      whatMadeHard: "Distractors restrict to a single line or single vector — tempting if you forget the scalars can be ANY real.",
      generalization: "n linearly independent vectors in ℝⁿ span all of ℝⁿ.",
      linkedConcept: "Module 2 — Span, basis.",
      negAdvisory: "Attempt: (A) and (B) eliminable (they give only lines). (D) eliminable (gives a single point). (C) is the only set-valued option."
    }
  }, /* ===== MEDIUM 1 — The LC-as-System Disguise ===== */
  {
    id: "c13-m1",
    difficulty: "medium",
    kind: "mcq",
    marks: 2,
    timeTarget: 70,
    tags: ["LC-as-System", "Augmented Matrix"],
    skipSignal: {
      type: "attempt",
      text: "Attempt — translate to system and solve"
    },
    statement: /*#__PURE__*/React.createElement("span", null, "Find scalars ", /*#__PURE__*/React.createElement(T, {
      src: "a, b"
    }), " such that ", /*#__PURE__*/React.createElement(T, {
      src: "a(1, 2) + b(3, -1) = (4, 1)"
    }), ". What is the value of ", /*#__PURE__*/React.createElement(T, {
      src: "a + b"
    }), "?"),
    options: ["2", "3", "−1", "4"],
    answer: "A",
    hints: [{
      label: "Conceptual redirect",
      text: "Write the LC as a system of TWO scalar equations (one per component)."
    }, {
      label: "Key step",
      text: "x-component: a + 3b = 4. y-component: 2a − b = 1. Solve this 2×2 system."
    }, {
      label: "Near-complete",
      text: "From x: a = 4 − 3b. Substitute: 2(4 − 3b) − b = 1 → 8 − 7b = 1 → b = 1. Then a = 4 − 3 = 1. a + b = 2."
    }],
    solution: {
      steps: [{
        label: "TRIGGER",
        body: "Phrase 'find scalars such that LC = target' → translate to a 2×2 linear system, one equation per component."
      }, {
        label: "KEY STEP",
        body: "a·(1, 2) + b·(3, −1) = (4, 1) gives system: a + 3b = 4 (x-comp), 2a − b = 1 (y-comp). This is exactly A·(a, b)ᵀ = c where A has columns (1, 2) and (3, −1), and c = (4, 1)ᵀ."
      }, {
        label: "COMPUTATION",
        body: "From eq.2: b = 2a − 1. Substitute into eq.1: a + 3(2a − 1) = 4 → 7a − 3 = 4 → 7a = 7 → a = 1. Then b = 2(1) − 1 = 1. Sum: a + b = 2."
      }, {
        label: "VERIFICATION",
        body: "Plug back: 1·(1, 2) + 1·(3, −1) = (1 + 3, 2 − 1) = (4, 1). ✓"
      }],
      gateCheck: "Augmented-matrix method is universal: [[1, 3 | 4], [2, −1 | 1]] → row reduce → unique solution.",
      speed: "Direct elimination: 45 seconds for a 2×2 system once you spot the trick.",
      whatMadeHard: "Students who don't recognize the LC-as-System disguise try to 'guess' a, b. The mechanical augmented-matrix approach always works.",
      generalization: "Same template scales to LC of n vectors in ℝⁿ. The system is n equations in n unknowns.",
      linkedConcept: "Module 3 — Solving Ax = b. Module 4 — Augmented matrix and consistency.",
      negAdvisory: "Attempt: solve the 2×2 system mechanically. The answer is unique. (A) = 2."
    }
  }, /* ===== MEDIUM 2 — Matrix-vector as LC ===== */
  {
    id: "c13-m2",
    difficulty: "medium",
    kind: "mcq",
    marks: 2,
    timeTarget: 75,
    tags: ["Matrix-Vector", "Column Picture"],
    skipSignal: {
      type: "attempt",
      text: "Attempt — column picture solves it instantly"
    },
    statement: /*#__PURE__*/React.createElement("span", null, "Let ", /*#__PURE__*/React.createElement(T, {
      src: "A = \\begin{pmatrix} 1 & 2 \\ 3 & 4 \\ 5 & 6 \\end{pmatrix}"
    }), " and ", /*#__PURE__*/React.createElement(T, {
      src: "\\mathbf{x} = \\begin{pmatrix} 7 \\ 8 \\end{pmatrix}"
    }), ". The product ", /*#__PURE__*/React.createElement(T, {
      src: "A\\mathbf{x}"
    }), " equals:"),
    options: ["(23, 53, 83)ᵀ", "(15, 26, 39)ᵀ", "(7, 14, 21)ᵀ + (16, 32, 48)ᵀ", "Both (A) and (C) — they are equal."],
    answer: "D",
    hints: [{
      label: "Conceptual redirect",
      text: "A·x is a linear combination of A's columns weighted by x's entries: 7·col1 + 8·col2."
    }, {
      label: "Key step",
      text: "7·(1, 3, 5) + 8·(2, 4, 6) = (7+16, 21+32, 35+48) = (23, 53, 83)."
    }, {
      label: "Near-complete",
      text: "Option (C) is the LC expression of the same result; (A) is the evaluated tuple. Both correct."
    }],
    solution: {
      steps: [{
        label: "TRIGGER",
        body: "A·x — apply the column picture: it's x's entries weighting A's columns."
      }, {
        label: "KEY STEP",
        body: "A·x = 7·(col 1 of A) + 8·(col 2 of A) = 7·(1, 3, 5) + 8·(2, 4, 6)."
      }, {
        label: "COMPUTATION",
        body: "7·(1, 3, 5) = (7, 21, 35). 8·(2, 4, 6) = (16, 32, 48). Sum: (23, 53, 83)."
      }, {
        label: "VERIFICATION",
        body: "Cross-check via row-picture: (1·7 + 2·8, 3·7 + 4·8, 5·7 + 6·8) = (7+16, 21+32, 35+48) = (23, 53, 83). ✓"
      }],
      gateCheck: "Two ways to compute A·x: row picture (each row dot x) or column picture (weighted sum of cols). Column picture is the conceptual one.",
      speed: "Column-picture mental math: 7·col1 + 8·col2 in 25 seconds.",
      whatMadeHard: "The trap is to compute one form and miss that (C) is just the unevaluated form of (A). Both are correct → answer (D).",
      generalization: "A·x = Σ xⱼ·(column j of A). This is the foundation of the column picture and span.",
      linkedConcept: "Module 2 — Column space = span of columns. Module 3 — Solving Ax = b as 'find x to combine columns into b'.",
      negAdvisory: "Attempt: (B) is the wrong answer (looks like a different LC). Between (A) and (C), recognize they're equal → (D)."
    }
  }, /* ===== MEDIUM 3 — Convex / Parametric LC ===== */
  {
    id: "c13-m3",
    difficulty: "medium",
    kind: "nat",
    marks: 2,
    timeTarget: 65,
    tags: ["Convex Combination", "Geometric LC"],
    statement: /*#__PURE__*/React.createElement("span", null, "The point ", /*#__PURE__*/React.createElement(T, {
      src: "(p, q)"
    }), " divides the segment from ", /*#__PURE__*/React.createElement(T, {
      src: "(2, 3)"
    }), " to ", /*#__PURE__*/React.createElement(T, {
      src: "(10, 11)"
    }), " in the ratio 1:3 (closer to the first point). Find ", /*#__PURE__*/React.createElement(T, {
      src: "p + q"
    }), "."),
    answer: 9,
    tolerance: 0.01,
    hints: [{
      label: "Conceptual redirect",
      text: "Point dividing in ratio 1:3 from A to B is at 1/4 of the way from A: P = (3/4)A + (1/4)B. This is a convex combination."
    }, {
      label: "Key step",
      text: "Ratio 1:3 from A to B means AP:PB = 1:3, so P is at 1/4 of the way from A toward B. P = A + (1/4)(B − A) = (3/4)A + (1/4)B."
    }, {
      label: "Near-complete",
      text: "P = (3/4)(2, 3) + (1/4)(10, 11) = (1.5 + 2.5, 2.25 + 2.75) = (4, 5). So p + q = 9."
    }],
    solution: {
      steps: [{
        label: "TRIGGER",
        body: "Ratio division → convex combination with weights matching the inverse ratio."
      }, {
        label: "KEY STEP",
        body: "If AP : PB = 1 : 3, then P divides into 1 + 3 = 4 parts, P is at 1/4 from A. So P = A + (1/4)(B − A) = (3/4)A + (1/4)B. Note the SECTION FORMULA: P = (mB + nA)/(m+n) where ratio is m:n from A to B."
      }, {
        label: "COMPUTATION",
        body: "P = (3/4)(2, 3) + (1/4)(10, 11) = (1.5, 2.25) + (2.5, 2.75) = (4, 5). p + q = 9."
      }, {
        label: "VERIFICATION",
        body: "Section formula (internal): P = (1·B + 3·A)/(1 + 3) = (10 + 6, 11 + 9)/4 = (16, 20)/4 = (4, 5). ✓"
      }],
      gateCheck: "Section formula: P dividing AB in m:n (A side) is P = (nA + mB)/(m+n). The B-weight equals the A-side ratio.",
      speed: "Convex combination with rational weights: 30 seconds with the formula memorized.",
      whatMadeHard: "Ratio interpretation: 1:3 from A to B means P is closer to A (1/4 of the way), NOT 1/3 of the way.",
      generalization: "Same formula extends to ℝⁿ. Centroid of triangle ABC = (A+B+C)/3.",
      linkedConcept: "Module 2 — Convex combinations and affine subspaces."
    }
  }, /* ===== HARD 1 — Hidden System of Equations ===== */
  {
    id: "c13-h1",
    difficulty: "hard",
    kind: "mcq",
    marks: 2,
    timeTarget: 110,
    tags: ["LC-as-System", "Consistency"],
    skipSignal: {
      type: "attempt",
      text: "Attempt — augmented matrix gives the answer"
    },
    statement: /*#__PURE__*/React.createElement("span", null, "Determine whether ", /*#__PURE__*/React.createElement(T, {
      src: "(4, 5, 6)"
    }), " is a linear combination of ", /*#__PURE__*/React.createElement(T, {
      src: "(1, 0, 1)"
    }), " and ", /*#__PURE__*/React.createElement(T, {
      src: "(0, 1, 1)"
    }), ". If yes, what are the coefficients (a, b)?"),
    options: ["Yes, (a, b) = (4, 5).", "Yes, (a, b) = (5, 6).", "No, the system is inconsistent.", "Yes, (a, b) = (3, 4)."],
    answer: "C",
    hints: [{
      label: "Conceptual redirect",
      text: "Set up a·(1, 0, 1) + b·(0, 1, 1) = (4, 5, 6) and solve. Check all three component equations."
    }, {
      label: "Key step",
      text: "Eqs: a = 4 (x), b = 5 (y), a + b = 6 (z). But a + b = 4 + 5 = 9 ≠ 6. Inconsistent."
    }, {
      label: "Near-complete",
      text: "Augmented matrix [[1, 0 | 4], [0, 1 | 5], [1, 1 | 6]] row-reduces to a row [0 0 | −3] → inconsistent."
    }],
    solution: {
      steps: [{
        label: "TRIGGER",
        body: "LC question with target vector — set up the LC equation, write each component as an equation."
      }, {
        label: "KEY STEP",
        body: "a·(1, 0, 1) + b·(0, 1, 1) = (a, b, a + b). Set equal to (4, 5, 6): a = 4, b = 5, a + b = 6. But 4 + 5 = 9 ≠ 6. CONTRADICTION."
      }, {
        label: "COMPUTATION",
        body: "System is inconsistent — no values of a, b satisfy all three equations. The target (4, 5, 6) is NOT in span{(1,0,1), (0,1,1)}."
      }, {
        label: "VERIFICATION",
        body: "Geometrically: span of two vectors in ℝ³ is a plane through origin. (4, 5, 6) doesn't lie on this plane (its z is too small relative to x + y)."
      }],
      gateCheck: "Whenever you get more equations than unknowns, the system is OVER-determined — usually inconsistent unless the extra equations are redundant.",
      speed: "Set up 3 equations in (a, b), check if any contradiction. 60 seconds.",
      whatMadeHard: "Distractors (A), (B), (D) prey on students who substitute wrong values without checking the THIRD equation. Always verify ALL components.",
      generalization: "k vectors in ℝⁿ span a subspace of dimension ≤ k. A target in ℝⁿ may or may not lie in this subspace.",
      linkedConcept: "Module 2 — Span. Module 4 — Rank and consistency.",
      negAdvisory: "Attempt: verify each option by plugging back into all 3 component equations. Inconsistency forces (C)."
    }
  }, /* ===== HARD 2 — Parametric LC ===== */
  {
    id: "c13-h2",
    difficulty: "hard",
    kind: "mcq",
    marks: 2,
    timeTarget: 120,
    tags: ["Parametric LC", "Span"],
    skipSignal: {
      type: "attempt",
      text: "Attempt — substitution + LC structure"
    },
    statement: /*#__PURE__*/React.createElement("span", null, "For what value of ", /*#__PURE__*/React.createElement(T, {
      src: "k"
    }), " is the vector ", /*#__PURE__*/React.createElement(T, {
      src: "(2, k, 5)"
    }), " a linear combination of ", /*#__PURE__*/React.createElement(T, {
      src: "(1, 1, 2)"
    }), " and ", /*#__PURE__*/React.createElement(T, {
      src: "(0, 1, 1)"
    }), "?"),
    options: ["k = 1", "k = 2", "k = 3", "k = 5"],
    answer: "C",
    hints: [{
      label: "Conceptual redirect",
      text: "Set up a·(1, 1, 2) + b·(0, 1, 1) = (2, k, 5). Solve for a, b from x and z components, then derive k from y."
    }, {
      label: "Key step",
      text: "From x: a = 2. From z: 2a + b = 5 ⇒ b = 1. From y: a + b = k ⇒ k = 3."
    }, {
      label: "Near-complete",
      text: "Components: x gives a = 2. z gives 2(2) + b = 5 ⇒ b = 1. y gives a + b = 2 + 1 = 3 = k."
    }],
    solution: {
      steps: [{
        label: "TRIGGER",
        body: "Unknown parameter in the target vector. Treat it as a consistency constraint."
      }, {
        label: "KEY STEP",
        body: "a·(1, 1, 2) + b·(0, 1, 1) = (a, a + b, 2a + b). Set equal to (2, k, 5). From x: a = 2. From z: 2(2) + b = 5 ⇒ b = 1. From y: a + b = k. Substitute: k = 2 + 1 = 3."
      }, {
        label: "COMPUTATION",
        body: "k = 3."
      }, {
        label: "VERIFICATION",
        body: "Plug back: 2·(1, 1, 2) + 1·(0, 1, 1) = (2, 3, 5). Match (2, 3, 5). ✓"
      }],
      gateCheck: "Two unknowns (a, b) are determined by two equations. The third equation BECOMES the constraint on k for consistency.",
      speed: "Solve two equations, substitute into the third for k. 60 seconds.",
      whatMadeHard: "Students who try to row-reduce the augmented matrix get tangled. Direct component matching is faster here.",
      generalization: "Parameterized targets and parameterized matrices both reduce to: solve fast, then enforce remaining equations as constraints.",
      linkedConcept: "Module 4 — Consistency conditions on b for Ax = b.",
      negAdvisory: "Attempt: each option can be verified by checking if the target lies in the span. Direct compute is fastest."
    }
  }, /* ===== HARD 3 — Trivial vs Nontrivial Combinations ===== */
  {
    id: "c13-h3",
    difficulty: "hard",
    kind: "mcq",
    marks: 2,
    timeTarget: 100,
    tags: ["Trivial Combination", "Dependence Bridge"],
    skipSignal: {
      type: "skip",
      text: "Skip if <70% — conceptual distinction"
    },
    statement: /*#__PURE__*/React.createElement("span", null, "Consider vectors ", /*#__PURE__*/React.createElement(T, {
      src: "\\mathbf{v}_1 = (1, 2, 3)"
    }), ", ", /*#__PURE__*/React.createElement(T, {
      src: "\\mathbf{v}_2 = (4, 5, 6)"
    }), ", ", /*#__PURE__*/React.createElement(T, {
      src: "\\mathbf{v}_3 = (7, 8, 9)"
    }), ". Does there exist a NON-TRIVIAL combination ", /*#__PURE__*/React.createElement(T, {
      src: "c_1 \\mathbf{v}_1 + c_2 \\mathbf{v}_2 + c_3 \\mathbf{v}_3 = \\mathbf{0}"
    }), "?"),
    options: ["No — only the trivial solution c₁ = c₂ = c₃ = 0 works.", "Yes — for example, c₁ = 1, c₂ = −2, c₃ = 1 gives the zero vector.", "Yes — for example, c₁ = 2, c₂ = −1, c₃ = 0 gives the zero vector.", "No — the vectors span ℝ³, so only the trivial solution exists."],
    answer: "B",
    hints: [{
      label: "Conceptual redirect",
      text: "Try the LC c₁v₁ + c₂v₂ + c₃v₃ for various (c₁, c₂, c₃). Look for cancellation across components."
    }, {
      label: "Key step",
      text: "Notice v₂ − v₁ = (3, 3, 3) and v₃ − v₂ = (3, 3, 3). So v₂ − v₁ = v₃ − v₂, i.e., v₁ − 2v₂ + v₃ = 0."
    }, {
      label: "Near-complete",
      text: "(c₁, c₂, c₃) = (1, −2, 1) gives a nontrivial LC summing to 0. So these vectors are linearly DEPENDENT."
    }],
    solution: {
      steps: [{
        label: "TRIGGER",
        body: "Asked about non-trivial combinations summing to 0 — this IS the linear-dependence question (bridge to Concept 1.4)."
      }, {
        label: "KEY STEP",
        body: "Look for structure: v₂ − v₁ = (3, 3, 3) and v₃ − v₂ = (3, 3, 3). Both equal. Subtract: v₃ − v₂ − (v₂ − v₁) = 0 → v₁ − 2v₂ + v₃ = 0."
      }, {
        label: "COMPUTATION",
        body: "Verify: 1·(1,2,3) − 2·(4,5,6) + 1·(7,8,9) = (1−8+7, 2−10+8, 3−12+9) = (0, 0, 0). ✓ Coefficients (1, −2, 1) — non-trivial."
      }, {
        label: "VERIFICATION",
        body: "Alternative: form matrix A with columns v₁, v₂, v₃. det A = 0 (arithmetic sequences in each column give a singular determinant). Hence vectors are dependent, non-trivial null vector exists."
      }],
      gateCheck: "Three vectors in ℝ³ are dependent iff det = 0 iff there's a nontrivial LC summing to 0.",
      speed: "Spot the arithmetic-progression structure → instant LC (1, −2, 1). 20 seconds.",
      whatMadeHard: "Distractor (D) is the trap — the vectors do NOT span ℝ³ (they're dependent), so the premise is wrong. (C) fails verification: 2·v₁ − v₂ = (2, 4, 6) − (4, 5, 6) = (−2, −1, 0) ≠ 0.",
      generalization: "Any 3 vectors in arithmetic progression are linearly dependent (each is the average of the others ± common difference).",
      linkedConcept: "Concept 1.4 — Linear Independence — the next concept directly uses this question.",
      negAdvisory: "Attempt: verify by direct substitution. Only (B) checks out under the LC equation = 0."
    }
  }, /* ===== KILLER ===== */
  {
    id: "c13-k1",
    difficulty: "killer",
    kind: "mcq",
    marks: 2,
    timeTarget: 160,
    tags: ["LC-as-System", "Augmented Matrix", "Consistency", "Synthesis"],
    skipSignal: {
      type: "skip",
      text: "Skip if <60% — multi-step augmented matrix reduction"
    },
    statement: /*#__PURE__*/React.createElement("span", null, "Given ", /*#__PURE__*/React.createElement(T, {
      src: "\\mathbf{v}_1 = (1, 0, 1)"
    }), ", ", /*#__PURE__*/React.createElement(T, {
      src: "\\mathbf{v}_2 = (1, 1, 0)"
    }), ", ", /*#__PURE__*/React.createElement(T, {
      src: "\\mathbf{v}_3 = (0, 1, 1)"
    }), ", determine whether ", /*#__PURE__*/React.createElement(T, {
      src: "\\mathbf{b} = (3, 2, 1)"
    }), " is a linear combination of ", /*#__PURE__*/React.createElement(T, {
      src: "\\mathbf{v}_1, \\mathbf{v}_2, \\mathbf{v}_3"
    }), ". If yes, find the coefficients ", /*#__PURE__*/React.createElement(T, {
      src: "(c_1, c_2, c_3)"
    }), " and report ", /*#__PURE__*/React.createElement(T, {
      src: "c_1 + c_2 + c_3"
    }), "."),
    options: ["Yes; c₁ + c₂ + c₃ = 3", "Yes; c₁ + c₂ + c₃ = 2", "Yes; c₁ + c₂ + c₃ = 0", "No; b is not in span{v₁, v₂, v₃}"],
    answer: "A",
    hints: [{
      label: "Conceptual redirect",
      text: "This is exactly the GATE-mandated KILLER: 3 vectors in ℝ³, asked if a 4th is their LC. Set up augmented matrix, row reduce, check consistency, extract coefficients."
    }, {
      label: "Key step",
      text: "Form [v₁ v₂ v₃ | b] = [[1, 1, 0 | 3], [0, 1, 1 | 2], [1, 0, 1 | 1]]. Row reduce systematically."
    }, {
      label: "Near-complete",
      text: "R₃ → R₃ − R₁: [[1, 1, 0 | 3], [0, 1, 1 | 2], [0, −1, 1 | −2]]. R₃ → R₃ + R₂: [[1, 1, 0 | 3], [0, 1, 1 | 2], [0, 0, 2 | 0]]. Back-sub: c₃ = 0, c₂ = 2, c₁ = 3 − 2 = 1. Sum: 1 + 2 + 0 = 3."
    }],
    solution: {
      steps: [{
        label: "TRIGGER",
        body: "GATE-classic killer: 3 vectors in ℝ³, asked if a target is their LC. Apply the LC-to-Augmented-Matrix conversion technique."
      }, {
        label: "KEY STEP",
        body: "Setup: c₁v₁ + c₂v₂ + c₃v₃ = b becomes [v₁ v₂ v₃] (c₁, c₂, c₃)ᵀ = b. The matrix has v₁, v₂, v₃ as COLUMNS. Augmented form: \n[1 1 0 | 3]\n[0 1 1 | 2]\n[1 0 1 | 1]."
      }, {
        label: "COMPUTATION",
        body: "R₃ → R₃ − R₁: \n[1 1 0 | 3]\n[0 1 1 | 2]\n[0 −1 1 | −2]\nR₃ → R₃ + R₂: \n[1 1 0 | 3]\n[0 1 1 | 2]\n[0 0 2 | 0]\nBack-substitution: 2c₃ = 0 ⇒ c₃ = 0. c₂ + c₃ = 2 ⇒ c₂ = 2. c₁ + c₂ = 3 ⇒ c₁ = 1.\nCheck: 1·(1,0,1) + 2·(1,1,0) + 0·(0,1,1) = (1+2, 0+2, 1+0) = (3, 2, 1) = b. ✓\nSum c₁ + c₂ + c₃ = 1 + 2 + 0 = 3."
      }, {
        label: "VERIFICATION",
        body: "Consistency: rank(A) = 3 (full rank, three pivots), rank([A|b]) = 3 (no contradiction row). Equal ranks → consistent. Unique solution since rank = n = 3."
      }],
      gateCheck: "Always verify by plugging the computed coefficients back into the LC. If LC produces b, you're done. If not, redo the row reduction.",
      speed: "Practiced students do this entire row-reduction-and-back-substitution in 60-80 seconds.",
      whatMadeHard: "Students who recognize the disguise mechanically solve in 60 seconds. Students who don't can spend 5+ minutes trying ad-hoc substitution. The TECHNIQUE 'LC → Augmented Matrix → row reduce → back-substitute' is the difference between mastery and confusion.",
      generalization: "Same technique handles k vectors in ℝⁿ. Output: (a) consistency (yes/no), (b) coefficients (if consistent). This unlocks all of Module 2 (span) and Module 4 (rank-based consistency).",
      linkedConcept: "Module 2 — Column space, span. Module 3 — Geometric meaning of solutions. Module 4 — RANK COMPARISON PROTOCOL.",
      negAdvisory: "Attempt: full computation gives one valid sum. Each option is a distinct claim, easy to verify by plugging back."
    }
  }];
  const C13_TECHNIQUES = [{
    name: "LC-to-Augmented-Matrix Conversion",
    type: "Structural Insight",
    when: "ANY question phrased as 'find scalars a, b, c such that au + bv + cw = target' or 'is target a linear combination of u, v, w'. The single most common LC question type in GATE CS.",
    steps: ["Identify the vectors u, v, w, ... that are being combined.", "Place them as COLUMNS of a matrix A. So A = [u | v | w | ...].", "The LC equation a·u + b·v + c·w = target becomes A · (a, b, c)ᵀ = target.", "This is now a standard Ax = b problem. Form the augmented matrix [A | target] and row-reduce.", "If consistent (rank A = rank [A|b]): solution gives the LC coefficients. If inconsistent: target is NOT a linear combination."],
    speed: "Converts a 5-minute algebraic puzzle into a 60-second row-reduction.",
    example: "LC: a(1,2) + b(3,4) = (7, 10).\nA = [[1, 3], [2, 4]].\nAugmented: [[1, 3 | 7], [2, 4 | 10]].\nRow reduce: R₂ → R₂ − 2R₁: [[1, 3 | 7], [0, −2 | −4]].\nBack-sub: b = 2, a = 7 − 3(2) = 1. (a, b) = (1, 2). ✓",
    danger: "Common error: place vectors as ROWS instead of columns. This solves a different equation (with the unknowns and the target swapped in role). Always: vectors u, v, w → COLUMNS. Coefficients (a, b, c) → the x in Ax = b.",
    freq: "Very Frequent"
  }, {
    name: "Column-Picture Mental Model for A·x",
    type: "Structural Insight",
    when: "Whenever you encounter A·x — especially when reasoning about WHAT the product means (not just computing it).",
    steps: ["Read A's columns as vectors.", "Read x's entries as scalar weights.", "Interpret: A·x = x₁·(col 1) + x₂·(col 2) + ... + xₙ·(col n). A LINEAR COMBINATION of A's columns.", "This means: 'what A can produce as outputs' = 'all linear combinations of A's columns' = col(A) = span(A's columns)."],
    speed: "Conceptual problems on column space / range / Ax = b solvability — answered in seconds.",
    example: "A = [[1, 0], [0, 1], [1, 1]] (3×2). x = (2, 3).\nA·x = 2·(1, 0, 1) + 3·(0, 1, 1) = (2, 3, 5).\nMeaning: A·x always lies in the plane spanned by (1, 0, 1) and (0, 1, 1) inside ℝ³.",
    danger: "Column picture explains STRUCTURE but is NOT faster than the row picture for raw arithmetic. Use it for understanding 'is b in range of A?' or 'what does Ax produce?' — not for adding numbers.",
    freq: "Frequent"
  }, {
    name: "Rank-Consistency Quick Check",
    type: "Verification Method",
    when: "After setting up an LC-as-system, before solving — to confirm whether a solution exists at all.",
    steps: ["Form the augmented matrix [A | b].", "Row reduce.", "If at any stage a row [0 0 ... 0 | c] appears with c ≠ 0 → INCONSISTENT. No solution. Stop.", "If row-reduction completes with all pivot rows consistent → CONSISTENT. Solution exists. Back-substitute for coefficients."],
    speed: "Spot inconsistency in 30 seconds without full back-substitution.",
    example: "[[1, 1 | 3], [0, 0 | 5]] → row [0 0 | 5] means 0 = 5 — inconsistent. b is NOT in span.",
    danger: "Some students stop at the FIRST 0-row without checking if the augmented entry is 0 (consistent — redundant equation) or non-zero (inconsistent). Always check the augmented column entry.",
    freq: "Very Frequent"
  }, {
    name: "Trivial-vs-Nontrivial Detector",
    type: "Structural Insight",
    when: "Asked whether vectors v₁, ..., vₖ have a non-trivial LC summing to 0 — i.e., are they linearly dependent.",
    steps: ["Form A with v₁, ..., vₖ as COLUMNS.", "Solve A·x = 0 (homogeneous system).", "If the only solution is x = 0 → only TRIVIAL combination → vectors INDEPENDENT.", "If non-zero solutions exist → NONTRIVIAL combinations → vectors DEPENDENT.", "By rank-nullity (Module 4): nontrivial solutions exist iff rank(A) < k (number of columns)."],
    speed: "Linear dependence checked in 60 seconds via row reduction.",
    example: "v₁ = (1, 2), v₂ = (2, 4). A = [[1, 2], [2, 4]]. Row reduce: R₂ → R₂ − 2R₁: [[1, 2], [0, 0]]. rank = 1 < 2 = number of cols. Dependent. Nontrivial LC: 2·v₁ − 1·v₂ = (2, 4) − (2, 4) = 0. ✓",
    danger: "Don't confuse the homogeneous test (Ax = 0) with the inhomogeneous LC test (Ax = b). Independence is about HOMOGENEOUS — set RHS to 0.",
    freq: "Very Frequent"
  }, {
    name: "Quick Span-Membership via 1-Pass",
    type: "Speed Shortcut",
    when: "Asked 'is b in the span of {v₁, ..., vₖ}?' as a yes/no question (no need for coefficients).",
    steps: ["If the vᵢ's are obviously the columns of a known full-rank matrix (e.g., standard basis): b is automatically in span. YES.", "If you can write b as a visible LC by inspection: YES.", "Otherwise, augmented matrix [v₁ ... vₖ | b] and row-reduce. Check for a contradiction row [0 ... 0 | c ≠ 0]. If found: NO. If not: YES."],
    speed: "Span membership in 30-60 seconds.",
    example: "Is (5, 7) in span{(1, 0), (0, 1)}? Yes — trivially, take coefficients (5, 7).",
    danger: "Don't compute full coefficients if only yes/no is asked — wastes time. Stop at the consistency check.",
    freq: "Frequent"
  }];
  const C13_MISTAKES = [{
    name: "Not Recognizing the LC-as-System Disguise",
    wrong: ["Problem: Find scalars a, b, c such that a(1,1,0) + b(1,0,1) + c(0,1,1) = (2, 2, 2).", "Solution: Try guessing — set a = 1, b = 1, c = 0.", "1·(1,1,0) + 1·(1,0,1) + 0·(0,1,1) = (2, 1, 1). Not (2,2,2).", "Try a = 1, b = 1, c = 1: (1,1,0) + (1,0,1) + (0,1,1) = (2, 2, 2). ✓", "Done — by trial and error."],
    errorLine: 1,
    errorDescription: "Approached the problem as guesswork instead of recognizing it as Ax = b. The correct first move is to form the augmented matrix.",
    rootCause: "Student didn't internalize the LC-to-Augmented-Matrix conversion. The 'find scalars' wording disguises a standard linear system. With trial and error, the student luckily lands on the answer in 4 attempts here — but in harder problems (e.g., the killer) trial and error fails completely.",
    correct: "Recognize: a·v₁ + b·v₂ + c·v₃ = target is the SYSTEM A·x = b where A's columns are v₁, v₂, v₃ and the unknown vector is x = (a, b, c)ᵀ. Row-reduce [A | target]. Mechanical, deterministic, fast.",
    prevention: "Whenever you see 'find scalars c₁, c₂, ..., cₖ such that Σ cᵢvᵢ = target', IMMEDIATELY reach for the augmented matrix. Never guess.",
    gateCost: "On a hard 2-mark question, 4-5 minutes wasted vs 60 seconds with the technique. Easy to run out of section time.",
    frequency: "Very Common"
  }, {
    name: "Vectors as Rows Instead of Columns",
    wrong: ["Problem: Find a, b such that a(1, 2) + b(3, 4) = (5, 6).", "Solution: Build A by stacking the vectors as rows:", "A = [[1, 2], [3, 4]].", "Then A · (a, b)ᵀ = (5, 6) means:", "[1·a + 2·b, 3·a + 4·b] = (5, 6).", "Solve: a + 2b = 5, 3a + 4b = 6."],
    errorLine: 1,
    errorDescription: "The vectors should be COLUMNS of A, not rows. With rows, the equations being solved are different (they swap the roles of a, b and the components).",
    rootCause: "Student doesn't visualize 'a·(1, 2) + b·(3, 4)' as 'A · (a, b)ᵀ with A having columns (1, 2) and (3, 4)'. The direction of stacking matters.",
    correct: "A · (a, b)ᵀ where A = [(1, 2) | (3, 4)] = [[1, 3], [2, 4]] (vectors are COLUMNS). Then A · (a, b)ᵀ = (a + 3b, 2a + 4b). Set = (5, 6). System: a + 3b = 5, 2a + 4b = 6. Solve: from the first, a = 5 − 3b. Substitute: 2(5 − 3b) + 4b = 6 ⇒ 10 − 2b = 6 ⇒ b = 2. a = −1. Check: −1·(1, 2) + 2·(3, 4) = (5, 6). ✓",
    prevention: "Mantra: 'Vectors become COLUMNS, coefficients become x.' Draw the matrix with explicit vertical bars between columns to reinforce.",
    gateCost: "Wrong system → wrong answer → 2 marks lost + 0.67 negative.",
    frequency: "Very Common"
  }, {
    name: "Skipping the Consistency Check",
    wrong: ["Problem: Find scalars a, b such that a(1, 0, 1) + b(0, 1, 1) = (4, 5, 6).", "Solution: From the x-component: a = 4.", "From the y-component: b = 5.", "Therefore (a, b) = (4, 5)."],
    errorLine: 2,
    errorDescription: "Student solved for a and b using only TWO of the three equations. The third equation (z-component) is the CONSISTENCY CHECK and must be verified. Here, a + b = 4 + 5 = 9 ≠ 6, so no solution exists — but the student missed it.",
    rootCause: "Treating the system as 'just enough equations for the unknowns' instead of 'all equations must be satisfied'. When you have 3 component equations but only 2 unknowns, the third is a constraint.",
    correct: "Set up all three component equations. Solve any consistent subset for the unknowns, then VERIFY the remaining equations. Here: equations a = 4 and b = 5 give an over-determined consistency: a + b should equal 6 but equals 9. Inconsistent. NO scalars satisfy the LC equation. Answer: target is NOT in span.",
    prevention: "Always set up ALL component equations. If unknowns < equations, the extras are consistency constraints. Always plug back to verify.",
    gateCost: "Trap question. 2 marks lost + 0.67 neg. Common in GATE.",
    frequency: "Very Common"
  }, {
    name: "Confusing Trivial with Trivially Zero",
    wrong: ["Problem: For v₁ = (1, 2), v₂ = (3, 6), does a non-trivial combination c₁v₁ + c₂v₂ = 0 exist?", "Solution: Try c₁ = 0, c₂ = 0. Then 0·v₁ + 0·v₂ = 0. Sum is zero.", "So yes, a non-trivial combination summing to zero exists: (c₁, c₂) = (0, 0)."],
    errorLine: 2,
    errorDescription: "The combination c₁ = c₂ = ... = 0 is THE DEFINITION of the trivial combination. By definition, 'non-trivial' means at least one cᵢ is non-zero.",
    rootCause: "Student conflates 'trivial' (in the sense of 'all coefficients zero') with 'easy / boring'. In LA, 'trivial' is a precise term meaning specifically 'all cᵢ = 0'.",
    correct: "Non-trivial combination: at least one cᵢ ≠ 0 while Σ cᵢ vᵢ = 0. For v₁ = (1, 2), v₂ = (3, 6) = 3v₁: non-trivial example is c₁ = 3, c₂ = −1, giving 3(1, 2) − (3, 6) = (0, 0). YES, vectors are dependent.",
    prevention: "Memorize the definition: 'trivial combination = all coefficients zero'. 'Non-trivial' explicitly requires at least one non-zero coefficient.",
    gateCost: "Misidentifying independence vs dependence → 2 marks + neg.",
    frequency: "Common"
  }, {
    name: "Forgetting That cv ≠ 0 Requires c ≠ 0 AND v ≠ 0",
    wrong: ["Problem: Two vectors u, v in ℝ². Suppose 5u + 0·v = 0. What can we conclude about u?", "Solution: 5u = 0 means u must be the zero vector.", "But wait — 5 is non-zero, so maybe v matters too.", "We don't know what v is, so u could be anything."],
    errorLine: 2,
    errorDescription: "The error is in the second pivot of confusion (line 2-3). Actually line 2 is correct: 5u = 0 with scalar 5 ≠ 0 forces u = 0. The student then second-guesses and makes a mistake.",
    rootCause: "Student doesn't trust the 'scalar × vector = 0 ⇒ scalar = 0 or vector = 0' rule. In ℝⁿ over a field, this is rigorous (no zero divisors).",
    correct: "5u = 0 with scalar 5 ≠ 0 forces u = 0. The role of v doesn't enter — the equation 5u + 0·v = 0 simplifies to 5u = 0 directly.",
    prevention: "Rule: c·v = 0 over a field ⇒ c = 0 OR v = 0 (or both). No mystery, no exceptions.",
    gateCost: "Conceptual question on linearity — 1-2 marks.",
    frequency: "Common"
  }];
  const C13_PYQS = [];
  function ConceptLab13({
    progress
  }) {
    return /*#__PURE__*/React.createElement(ConceptLab, {
      num: 3,
      title: "Linear Combinations \u2014 The Single Operation Behind All of LA",
      why: /*#__PURE__*/React.createElement(React.Fragment, null, "EVERY LA equation is, at heart, a linear combination. GATE disguises LC questions as 'find scalars', 'is b reachable', 'matrix-vector product', or 'span membership'. The student who recognizes the disguise solves in 60 seconds; the student who doesn't can lose 5 minutes. This lab forges the LC-to-Augmented-Matrix reflex."),
      patterns: C13_PATTERNS,
      problems: C13_PROBLEMS,
      techniques: C13_TECHNIQUES,
      mistakes: C13_MISTAKES,
      pyqs: C13_PYQS,
      progress: progress
    });
  }

  /* ════════════════════════════════════════════════════════════════
     ════════════════════════════════════════════════════════════════
     CONCEPT 1.4 — LINEAR DEPENDENCE & INDEPENDENCE
     (HIGH GATE WEIGHT — full PYQ treatment)
     ════════════════════════════════════════════════════════════════
     ════════════════════════════════════════════════════════════════ */

  const C14_PATTERNS = [{
    name: "Which Set Is Independent? (4-option scan)",
    surface: "MCQ presents 4 sets of vectors and asks which one is linearly independent (or which is dependent).",
    testing: "Whether you can apply the correct ELIMINATION ORDER: visual inspection (zero, scalar multiples) first, count-vs-dimension second, determinant or rank test last.",
    signals: ["\"which of the following sets is linearly independent\"", "\"identify the dependent set\"", "\"which set forms a basis\""],
    firstMove: "Don't compute determinants for all 4 — apply inspection first. Eliminate sets containing 0, scalar multiples, or more vectors than dimensions. Only test the surviving sets numerically.",
    timeBudget: 90,
    frequency: "Very Frequent"
  }, {
    name: "Determinant Independence Test for 3 Vectors in ℝ³",
    surface: "Three vectors in ℝ³ given numerically. Asked if they are linearly independent.",
    testing: "Whether you know det(A) ≠ 0 ⇔ independent (when A has the vectors as columns or rows). The single fastest test.",
    signals: ["\"three vectors in ℝ³\"", "\"linearly independent\"", "\"form a basis of ℝ³\""],
    firstMove: "Stack as a 3×3 matrix (columns or rows — det is the same for both orientations after transpose). Compute det via cofactor or Sarrus. det ≠ 0 → independent. det = 0 → dependent.",
    timeBudget: 60,
    frequency: "Very Frequent"
  }, {
    name: "Zero / Multiple Inspection Reflex",
    surface: "Set of vectors containing the zero vector, or one vector that is visibly a scalar multiple of another.",
    testing: "Whether you can spot dependence in under 5 seconds without any computation.",
    signals: ["\"includes the zero vector\"", "\"v₂ = 2·v₁\"", "\"one vector is a multiple of another\""],
    firstMove: "Scan: any zero vector? → dependent, done. Any visible multiple? → dependent, done. No need to compute anything else.",
    timeBudget: 15,
    frequency: "Frequent"
  }, {
    name: "Parametric Independence — Find k",
    surface: "Vectors contain an unknown parameter k. Asked for the value(s) of k for which the set is dependent (or independent).",
    testing: "Whether you can set det = 0 (or rank < n) symbolically and solve for k. This is the LC equivalent of the M4 parametric rank question.",
    signals: ["\"for what value of k\"", "\"determine k such that the vectors are dependent\"", "\"k for which they fail to span\""],
    firstMove: "Form det(A) as a polynomial in k. Set det(A) = 0. Solve. The roots are the values where dependence occurs.",
    timeBudget: 80,
    frequency: "Frequent"
  }, {
    name: "Count-vs-Dimension Veto",
    surface: "k vectors in ℝⁿ where k > n. Asked about independence.",
    testing: "Whether you know: more vectors than dimensions ⇒ always dependent. No computation needed.",
    signals: ["\"4 vectors in ℝ³\"", "\"5 vectors in ℝ⁴\"", "\"more vectors than the dimension\""],
    firstMove: "Count vectors. Count ambient dimension. If count > dimension → automatically dependent. Stop.",
    timeBudget: 10,
    frequency: "Frequent"
  }];
  const C14_PROBLEMS = [/* ===== EASY 1 ===== */
  {
    id: "c14-e1",
    difficulty: "easy",
    kind: "mcq",
    marks: 1,
    timeTarget: 25,
    tags: ["Inspection", "Scalar Multiple"],
    skipSignal: {
      type: "attempt",
      text: "Attempt — pure inspection"
    },
    statement: /*#__PURE__*/React.createElement("span", null, "Are the vectors ", /*#__PURE__*/React.createElement(T, {
      src: "(1, 2, 3)"
    }), " and ", /*#__PURE__*/React.createElement(T, {
      src: "(2, 4, 6)"
    }), " in \u211D\xB3 linearly independent?"),
    options: ["Yes — they are different vectors.", "Yes — both are non-zero.", "No — the second is twice the first, so they are linearly dependent.", "Cannot be determined without computing a determinant."],
    answer: "C",
    hints: [{
      label: "Conceptual redirect",
      text: "Compare the two vectors entry-by-entry. Is there a constant ratio?"
    }, {
      label: "Key step",
      text: "2/1 = 2, 4/2 = 2, 6/3 = 2. Each entry of the second is twice the first."
    }, {
      label: "Near-complete",
      text: "(2, 4, 6) = 2·(1, 2, 3). They lie on the same line through origin → dependent."
    }],
    solution: {
      steps: [{
        label: "TRIGGER",
        body: "Two vectors with proportional entries — scan for scalar multiple."
      }, {
        label: "KEY STEP",
        body: "(2, 4, 6) = 2·(1, 2, 3). A non-trivial LC summing to 0: 2·(1, 2, 3) − 1·(2, 4, 6) = 0."
      }, {
        label: "COMPUTATION",
        body: "Dependent. Answer: (C)."
      }, {
        label: "VERIFICATION",
        body: "Equivalently: rank of the 2×3 matrix [[1, 2, 3], [2, 4, 6]] is 1 < 2 → dependent."
      }],
      gateCheck: "Two vectors are independent iff NEITHER is a scalar multiple of the other (and neither is 0).",
      speed: "Spot the 2× pattern in 3 seconds.",
      whatMadeHard: "Distractor (D) tempts students who don't realize visual inspection beats computation for this kind of pattern.",
      generalization: "ANY two vectors with proportional entries are dependent.",
      linkedConcept: "Concept 1.3 — Nontrivial LC = 0 ⇔ dependent.",
      negAdvisory: "Attempt: even at 60% confidence, distractor (A) ('different vectors') is intuitively wrong. (B) wrong (non-zero doesn't imply independent). Choose (C)."
    }
  }, /* ===== EASY 2 ===== */
  {
    id: "c14-e2",
    difficulty: "easy",
    kind: "mcq",
    marks: 1,
    timeTarget: 25,
    tags: ["Standard Basis", "Inspection"],
    skipSignal: {
      type: "attempt",
      text: "Attempt — well-known"
    },
    statement: /*#__PURE__*/React.createElement("span", null, "Are the vectors ", /*#__PURE__*/React.createElement(T, {
      src: "\\mathbf{e}_1 = (1, 0, 0)"
    }), ", ", /*#__PURE__*/React.createElement(T, {
      src: "\\mathbf{e}_2 = (0, 1, 0)"
    }), ", ", /*#__PURE__*/React.createElement(T, {
      src: "\\mathbf{e}_3 = (0, 0, 1)"
    }), " linearly independent in \u211D\xB3?"),
    options: ["Yes — they form the standard basis of ℝ³.", "No — they all have only one non-zero entry.", "Yes only if you check the determinant.", "Depends on the field."],
    answer: "A",
    hints: [{
      label: "Conceptual redirect",
      text: "The standard basis of ℝⁿ is the canonical example of n independent vectors."
    }, {
      label: "Key step",
      text: "Form A = [e₁ | e₂ | e₃] = I (identity). det(I) = 1 ≠ 0 → independent."
    }, {
      label: "Near-complete",
      text: "Or: c₁e₁ + c₂e₂ + c₃e₃ = (c₁, c₂, c₃). This = 0 forces c₁ = c₂ = c₃ = 0. Only trivial solution → independent."
    }],
    solution: {
      steps: [{
        label: "TRIGGER",
        body: "Standard basis e₁, e₂, e₃ — always linearly independent by definition."
      }, {
        label: "KEY STEP",
        body: "Their matrix is the identity I. det(I) = 1 ≠ 0. Independent."
      }, {
        label: "COMPUTATION",
        body: "Answer: (A)."
      }, {
        label: "VERIFICATION",
        body: "c₁e₁ + c₂e₂ + c₃e₃ = (c₁, c₂, c₃) = (0, 0, 0) forces c₁ = c₂ = c₃ = 0. Trivial only."
      }],
      gateCheck: "Standard basis of ℝⁿ is always linearly independent. Forms a basis with n vectors.",
      speed: "2-second recognition.",
      whatMadeHard: "Nothing — this is a calibration question.",
      generalization: "Standard basis of ℝⁿ has n linearly independent vectors.",
      linkedConcept: "Module 2 — Basis and dimension.",
      negAdvisory: "Attempt: pure definition. All distractors are clearly wrong."
    }
  }, /* ===== MEDIUM 1 ===== */
  {
    id: "c14-m1",
    difficulty: "medium",
    kind: "mcq",
    marks: 2,
    timeTarget: 80,
    tags: ["Determinant Test", "ℝ³ Independence"],
    skipSignal: {
      type: "attempt",
      text: "Attempt — determinant resolves it"
    },
    statement: /*#__PURE__*/React.createElement("span", null, "Are the vectors ", /*#__PURE__*/React.createElement(T, {
      src: "(1, 2, 3)"
    }), ", ", /*#__PURE__*/React.createElement(T, {
      src: "(4, 5, 6)"
    }), ", ", /*#__PURE__*/React.createElement(T, {
      src: "(7, 8, 9)"
    }), " linearly independent in \u211D\xB3?"),
    options: ["Yes — det of the matrix is non-zero.", "No — the third is the difference of twice the second minus the first (so dependent).", "Yes — three vectors in ℝ³ are always independent if they look different.", "Cannot be determined."],
    answer: "B",
    hints: [{
      label: "Conceptual redirect",
      text: "Try the determinant test. Form A and compute det."
    }, {
      label: "Key step",
      text: "Notice that consecutive differences are constant: v₂ − v₁ = (3, 3, 3), v₃ − v₂ = (3, 3, 3). Same difference → arithmetic progression → dependent."
    }, {
      label: "Near-complete",
      text: "v₃ − 2v₂ + v₁ = 0. Non-trivial LC summing to 0. Dependent. Equivalently, det(A) = 0."
    }],
    solution: {
      steps: [{
        label: "TRIGGER",
        body: "3 vectors in ℝ³ — determinant test is canonical. But also scan for visible structure first."
      }, {
        label: "KEY STEP",
        body: "Visible structure: each consecutive pair differs by (3, 3, 3). So v₃ − v₂ = v₂ − v₁, i.e., v₁ − 2v₂ + v₃ = 0. Non-trivial LC summing to 0 → DEPENDENT."
      }, {
        label: "COMPUTATION",
        body: "Verify with determinant: \n| 1 4 7 |\n| 2 5 8 |\n| 3 6 9 |\n= 1·(5·9 − 8·6) − 4·(2·9 − 8·3) + 7·(2·6 − 5·3)\n= 1·(45−48) − 4·(18−24) + 7·(12−15)\n= −3 + 24 − 21 = 0. ✓\nDependent."
      }, {
        label: "VERIFICATION",
        body: "Spot-check: 1·(1,2,3) − 2·(4,5,6) + 1·(7,8,9) = (1−8+7, 2−10+8, 3−12+9) = (0, 0, 0). ✓"
      }],
      gateCheck: "Three vectors in ℝ³ form an arithmetic progression iff dependent. Memorize this pattern.",
      speed: "Spot AP structure → dependent in 5 seconds. Determinant for full verification: 30 seconds.",
      whatMadeHard: "Distractor (A) requires actually computing det. (C) is the catastrophic 'looks different' trap.",
      generalization: "ANY 3 vectors in arithmetic progression in ℝⁿ are linearly dependent (sum to 0 with coefficients (1, −2, 1)).",
      linkedConcept: "Module 5 — Det = 0 ⇔ singular ⇔ dependent columns.",
      negAdvisory: "Attempt: (C) and (D) eliminable (incorrect logic / false reassurance). Between (A) and (B), the structure is visible."
    }
  }, /* ===== MEDIUM 2 ===== */
  {
    id: "c14-m2",
    difficulty: "medium",
    kind: "mcq",
    marks: 2,
    timeTarget: 50,
    tags: ["Zero Vector", "Inspection"],
    skipSignal: {
      type: "attempt",
      text: "Attempt even at 70% — zero-vector reflex"
    },
    statement: /*#__PURE__*/React.createElement("span", null, "Which of the following sets in \u211D\xB3 is linearly INDEPENDENT?"),
    options: ["{(1, 2, 3), (0, 0, 0), (4, 5, 6)}", "{(1, 0, 0), (2, 0, 0), (3, 0, 0)}", "{(1, 0, 0), (0, 1, 0), (0, 0, 1)}", "{(1, 1, 1), (2, 2, 2), (3, 3, 3)}"],
    answer: "C",
    hints: [{
      label: "Conceptual redirect",
      text: "Apply the inspection method: eliminate any set with zero vector, scalar multiples, or APs."
    }, {
      label: "Key step",
      text: "(A) has 0 → dependent. (B) all scalar multiples of (1,0,0) → dependent. (D) AP → dependent. Only (C) survives."
    }, {
      label: "Near-complete",
      text: "(C) is the standard basis e₁, e₂, e₃ → independent."
    }],
    solution: {
      steps: [{
        label: "TRIGGER",
        body: "GATE-classic 'which set is independent' MCQ — apply systematic elimination order."
      }, {
        label: "KEY STEP",
        body: "(A): contains 0 → automatically dependent (any set with 0 is dependent). (B): every vector is a multiple of (1, 0, 0) → dependent. (D): vectors are 1·(1,1,1), 2·(1,1,1), 3·(1,1,1) — all parallel to (1,1,1), dependent. (C): standard basis → independent."
      }, {
        label: "COMPUTATION",
        body: "Only (C). Answer: (C)."
      }, {
        label: "VERIFICATION",
        body: "For (C): det(I) = 1 ≠ 0. ✓"
      }],
      gateCheck: "When 4 sets are given, ELIMINATE FIRST. Don't compute determinants for all four.",
      speed: "Inspection eliminates 3 in 15 seconds. Total time: 25 seconds.",
      whatMadeHard: "Students who compute det for all 4 sets waste time. Inspection method saves 90+ seconds.",
      generalization: "Elimination order for 'which is independent?' MCQ: (1) zero vector? (2) scalar multiples? (3) AP / structural patterns? (4) count > dim? (5) compute det / rank.",
      linkedConcept: "Modules 4, 5 — Rank, determinant tests.",
      negAdvisory: "Attempt: any 1-second pattern recognition gives 3 eliminations. (C) is the unique survivor."
    }
  }, /* ===== MEDIUM 3 ===== */
  {
    id: "c14-m3",
    difficulty: "medium",
    kind: "mcq",
    marks: 2,
    timeTarget: 30,
    tags: ["Count vs Dimension", "Inspection"],
    skipSignal: {
      type: "attempt",
      text: "Attempt — count immediately resolves it"
    },
    statement: /*#__PURE__*/React.createElement("span", null, "The set ", /*#__PURE__*/React.createElement(T, {
      src: "\\{(1, 2, 3), (4, 5, 6), (7, 8, 9), (10, 11, 12)\\}"
    }), " in \u211D\xB3 is:"),
    options: ["Linearly independent if all entries are distinct.", "Linearly independent — 4 distinct vectors.", "Linearly dependent — more vectors than the dimension of the space.", "Cannot be determined without computation."],
    answer: "C",
    hints: [{
      label: "Conceptual redirect",
      text: "Count vectors: 4. Count ambient dimension: 3 (we're in ℝ³). 4 > 3."
    }, {
      label: "Key step",
      text: "When count > dim, the vectors are automatically dependent. No computation needed."
    }, {
      label: "Near-complete",
      text: "4 vectors in ℝ³ → dependent (sure thing)."
    }],
    solution: {
      steps: [{
        label: "TRIGGER",
        body: "Count vectors and compare with ambient dimension."
      }, {
        label: "KEY STEP",
        body: "4 vectors in ℝ³ — but ℝ³ has dimension 3. Any 4 vectors in ℝ³ MUST satisfy a nontrivial linear relation (proof: rank ≤ min(rows, cols) = 3, but 4 columns → nullity ≥ 1 → nontrivial null vector exists)."
      }, {
        label: "COMPUTATION",
        body: "Dependent. Answer: (C)."
      }, {
        label: "VERIFICATION",
        body: "Pigeonhole / rank argument: 4-column matrix in 3×4 has rank ≤ 3, hence nullity ≥ 1."
      }],
      gateCheck: "k vectors in ℝⁿ are dependent if k > n. Always. Memorize.",
      speed: "Count + compare in 5 seconds.",
      whatMadeHard: "Distractor (A) and (B) are emotional appeals ('they LOOK different'). The count argument is mechanical.",
      generalization: "k > n ⇒ dependent (count veto). k ≤ n ⇒ either is possible (must test).",
      linkedConcept: "Module 4 — Rank ≤ min(m, n). Nullity ≥ k − rank ≥ k − n when k > n.",
      negAdvisory: "Attempt: (D) is eliminable — count argument doesn't require computation. Choose (C) confidently."
    }
  }, /* ===== HARD 1 — Parametric ===== */
  {
    id: "c14-h1",
    difficulty: "hard",
    kind: "nat",
    marks: 2,
    timeTarget: 110,
    tags: ["Parametric Independence", "Determinant"],
    statement: /*#__PURE__*/React.createElement("span", null, "For what value of ", /*#__PURE__*/React.createElement(T, {
      src: "k"
    }), " are the vectors ", /*#__PURE__*/React.createElement(T, {
      src: "(1, 1, k)"
    }), ", ", /*#__PURE__*/React.createElement(T, {
      src: "(1, k, 1)"
    }), ", ", /*#__PURE__*/React.createElement(T, {
      src: "(k, 1, 1)"
    }), " linearly DEPENDENT? Report the smallest such ", /*#__PURE__*/React.createElement(T, {
      src: "k"
    }), "."),
    answer: -2,
    tolerance: 0.01,
    hints: [{
      label: "Conceptual redirect",
      text: "Set det = 0 and solve for k."
    }, {
      label: "Key step",
      text: "Det of the 3×3 matrix with these as columns (or rows). Use cofactor expansion."
    }, {
      label: "Near-complete",
      text: "det = | 1 1 k ; 1 k 1 ; k 1 1 |. Expand: 1·(k − 1) − 1·(1 − k) + k·(1 − k²) = (k − 1) + (k − 1) + k(1 − k)(1 + k) = 2(k − 1) − k(k − 1)(k + 1) = (k − 1)(2 − k(k+1)) = (k − 1)(−k² − k + 2) = (k − 1)·(−(k² + k − 2)) = (k − 1)·(−(k + 2)(k − 1)) = −(k − 1)²(k + 2). Set = 0: k = 1 or k = −2. Smallest: k = −2."
    }],
    solution: {
      steps: [{
        label: "TRIGGER",
        body: "Parametric independence — set det = 0, solve for k."
      }, {
        label: "KEY STEP",
        body: "Form matrix A with rows (or columns) as the vectors:\nA = | 1 1 k |\n    | 1 k 1 |\n    | k 1 1 |\nDet via cofactor expansion along row 1:\ndet = 1·(k·1 − 1·1) − 1·(1·1 − 1·k) + k·(1·1 − k·k)\n    = 1·(k − 1) − 1·(1 − k) + k·(1 − k²)\n    = (k − 1) + (k − 1) + k(1 − k²)\n    = 2(k − 1) + k(1 − k)(1 + k)\n    = 2(k − 1) − k(k − 1)(k + 1)\n    = (k − 1)[2 − k(k + 1)]\n    = (k − 1)[−k² − k + 2]\n    = −(k − 1)(k² + k − 2)\n    = −(k − 1)(k + 2)(k − 1)\n    = −(k − 1)²(k + 2)"
      }, {
        label: "COMPUTATION",
        body: "Set det = 0: −(k − 1)²(k + 2) = 0. Solutions: k = 1 (double root) or k = −2. Smallest: k = −2."
      }, {
        label: "VERIFICATION",
        body: "For k = −2: vectors are (1, 1, −2), (1, −2, 1), (−2, 1, 1). Sum = (0, 0, 0)! So (1, 1, 1) is a nontrivial null vector → dependent. ✓\nFor k = 1: all three vectors become (1, 1, 1) — clearly dependent."
      }],
      gateCheck: "Symmetric structure → sum or alternating combinations often produce zero vector. Check these patterns first.",
      speed: "Cofactor expansion + factor: 90 seconds for the practiced student.",
      whatMadeHard: "The factored form requires algebraic care. Symmetry shortcut: for the all-ones target, the sum 1·v₁ + 1·v₂ + 1·v₃ = (2+k, 2+k, 2+k) = 0 iff k = −2.",
      generalization: "Circulant-like structures often have det that factors nicely. Test sum-of-vectors first.",
      linkedConcept: "Module 4 — Parametric rank questions. Module 5 — Determinant computation."
    }
  }, /* ===== HARD 2 — 4-set scan ===== */
  {
    id: "c14-h2",
    difficulty: "hard",
    kind: "mcq",
    marks: 2,
    timeTarget: 130,
    tags: ["Multi-Set Scan", "GATE-Style"],
    skipSignal: {
      type: "attempt",
      text: "Attempt — elimination order resolves it"
    },
    statement: /*#__PURE__*/React.createElement("span", null, "Which of the following sets of vectors in \u211D\xB3 is linearly INDEPENDENT?"),
    options: ["{(1, 2, 3), (2, 3, 4), (3, 4, 5)}", "{(1, 0, 0), (1, 1, 0), (1, 1, 1)}", "{(1, 2, 0), (2, 4, 0), (0, 0, 1)}", "{(1, 1, 1), (1, 2, 3), (1, 4, 9), (1, 8, 27)}"],
    answer: "B",
    hints: [{
      label: "Conceptual redirect",
      text: "Run the elimination order: count > dim? structural patterns? det = 0?"
    }, {
      label: "Key step",
      text: "(A): arithmetic progression — dependent. (C): second is twice the first — dependent. (D): 4 vectors in ℝ³ — automatically dependent. (B) survives."
    }, {
      label: "Near-complete",
      text: "(B): det of upper triangular matrix [[1, 0, 0], [1, 1, 0], [1, 1, 1]] = 1·1·1 = 1 ≠ 0. Independent."
    }],
    solution: {
      steps: [{
        label: "TRIGGER",
        body: "4-option scan — apply elimination order, not full computation for every option."
      }, {
        label: "KEY STEP",
        body: "(A): consecutive differences both (1, 1, 1) — arithmetic progression → dependent (v₁ − 2v₂ + v₃ = 0).\n(C): (2, 4, 0) = 2·(1, 2, 0) — visible scalar multiple → dependent.\n(D): 4 vectors in ℝ³ — count > dim → dependent.\n(B): Form A = columns [(1,1,1), (0,1,1), (0,0,1)] — lower triangular with non-zero diagonal. det = 1·1·1 = 1 ≠ 0 → INDEPENDENT."
      }, {
        label: "COMPUTATION",
        body: "Only (B) survives. Answer: (B)."
      }, {
        label: "VERIFICATION",
        body: "(B): c₁·(1,0,0) + c₂·(1,1,0) + c₃·(1,1,1) = (c₁+c₂+c₃, c₂+c₃, c₃) = (0, 0, 0). From bottom: c₃ = 0. Then c₂ = 0. Then c₁ = 0. Only trivial. Independent. ✓"
      }],
      gateCheck: "Triangular matrices (upper or lower) have det = product of diagonal. Easy independence check.",
      speed: "Each elimination takes 5 seconds. Total: 30 seconds.",
      whatMadeHard: "Students who don't recognize the AP structure in (A) or the scalar-multiple in (C) waste time. (D) is the count veto in disguise.",
      generalization: "GATE-classic 4-option scan: train the elimination order until automatic.",
      linkedConcept: "Module 4 — Rank tests. Module 5 — Triangular determinants.",
      negAdvisory: "Attempt: structural patterns alone eliminate 3 options without numerical computation. (B) wins."
    }
  }, /* ===== HARD 3 — Symmetric / structural ===== */
  {
    id: "c14-h3",
    difficulty: "hard",
    kind: "mcq",
    marks: 2,
    timeTarget: 100,
    tags: ["Dependency Proof", "Reasoning"],
    skipSignal: {
      type: "attempt",
      text: "Attempt — structural reasoning"
    },
    statement: /*#__PURE__*/React.createElement("span", null, "Let ", /*#__PURE__*/React.createElement(T, {
      src: "\\{\\mathbf{v}_1, \\mathbf{v}_2, \\mathbf{v}_3\\}"
    }), " be a linearly independent set in \u211D\xB3. Which of the following sets is GUARANTEED to be linearly independent?"),
    options: ["{v₁ + v₂, v₂ + v₃, v₃ + v₁}", "{v₁ + v₂, v₂ + v₃, v₁ − v₃}", "{v₁ + v₂, v₂ + v₃, v₁ + v₃, v₁ + v₂ + v₃}", "{v₁ + v₂ + v₃, 2(v₁ + v₂ + v₃), v₁}"],
    answer: "A",
    hints: [{
      label: "Conceptual redirect",
      text: "Test each: write a linear dependence relation c₁(...) + c₂(...) + ... = 0 and see if it forces all cᵢ = 0."
    }, {
      label: "Key step",
      text: "(A): c₁(v₁+v₂) + c₂(v₂+v₃) + c₃(v₃+v₁) = 0 ⇒ (c₁+c₃)v₁ + (c₁+c₂)v₂ + (c₂+c₃)v₃ = 0. Since {v₁, v₂, v₃} independent, each coefficient = 0. System: c₁+c₃ = 0, c₁+c₂ = 0, c₂+c₃ = 0. Solve: c₁ = c₂ = c₃ = 0 (only trivial). Independent."
    }, {
      label: "Near-complete",
      text: "(B): (v₁+v₂) − (v₂+v₃) − (v₁−v₃) = 0 — explicit dependency. Dependent.\n(C): 4 vectors in 3D subspace (span of v₁, v₂, v₃) — automatically dependent.\n(D): 2nd vector = 2× first → dependent."
    }],
    solution: {
      steps: [{
        label: "TRIGGER",
        body: "Independence of derived sets — test each via the LC = 0 method."
      }, {
        label: "KEY STEP",
        body: "(A): coefficient matrix on (v₁, v₂, v₃):\n| 1 0 1 |\n| 1 1 0 |\n| 0 1 1 |\nmust be invertible. det = 1·(1−0) − 0·(1−0) + 1·(1−0) = 1 + 1 = 2 ≠ 0. INDEPENDENT.\n(B): Spot 1·(v₁+v₂) − 1·(v₂+v₃) − 1·(v₁−v₃) = v₁ + v₂ − v₂ − v₃ − v₁ + v₃ = 0. Nontrivial LC → DEPENDENT.\n(C): 4 vectors in the 3D subspace span{v₁,v₂,v₃} → AUTOMATICALLY DEPENDENT (count > dim).\n(D): 2·(first) = second → DEPENDENT (scalar multiple)."
      }, {
        label: "COMPUTATION",
        body: "Only (A) is independent. Answer: (A)."
      }, {
        label: "VERIFICATION",
        body: "Cyclic sum (A): coefficient matrix has det = 2 ≠ 0. Each pair shares one v_i, but the cyclic pattern keeps it invertible."
      }],
      gateCheck: "Express each derived vector as a linear combination of v₁, v₂, v₃ via a coefficient matrix M. Independence of derived ⇔ M invertible.",
      speed: "60-90 seconds with the coefficient-matrix method.",
      whatMadeHard: "Trap (C) preys on students who don't count vectors vs dim of underlying subspace. Trap (D) preys on those who don't spot the multiple.",
      generalization: "For any derived set {u₁, ..., uₖ} where uⱼ = Σ mᵢⱼ vᵢ, independence of {uⱼ} ⇔ det(M) ≠ 0.",
      linkedConcept: "Module 4 — Rank invariance under invertible transformations.",
      negAdvisory: "Attempt: (C) and (D) are easy to eliminate. (A) is the canonical pattern."
    }
  }, /* ===== KILLER ===== */
  {
    id: "c14-k1",
    difficulty: "killer",
    kind: "nat",
    marks: 2,
    timeTarget: 180,
    tags: ["Parametric Independence", "ℝ⁴", "Synthesis", "Rank"],
    statement: /*#__PURE__*/React.createElement("span", null, "Consider 4 vectors in \u211D\u2074: ", /*#__PURE__*/React.createElement(T, {
      src: "\\mathbf{v}_1 = (1, 0, 0, k)"
    }), ", ", /*#__PURE__*/React.createElement(T, {
      src: "\\mathbf{v}_2 = (0, 1, 0, k)"
    }), ", ", /*#__PURE__*/React.createElement(T, {
      src: "\\mathbf{v}_3 = (0, 0, 1, k)"
    }), ", ", /*#__PURE__*/React.createElement(T, {
      src: "\\mathbf{v}_4 = (1, 1, 1, 1)"
    }), ". The set is linearly dependent for exactly one value of ", /*#__PURE__*/React.createElement(T, {
      src: "k"
    }), ". Find ", /*#__PURE__*/React.createElement(T, {
      src: "k"
    }), "."),
    answer: 0.3333,
    tolerance: 0.005,
    hints: [{
      label: "Conceptual redirect",
      text: "Form a 4×4 matrix and set det = 0. Solve for k."
    }, {
      label: "Key step",
      text: "A = | 1 0 0 1 |\n    | 0 1 0 1 |\n    | 0 0 1 1 |\n    | k k k 1 |\nUse cofactor expansion along row 4 (mostly zeros after manipulation) or systematic row reduction."
    }, {
      label: "Near-complete",
      text: "Row reduce: R₄ → R₄ − k·R₁ − k·R₂ − k·R₃: \n[1 0 0 1]\n[0 1 0 1]\n[0 0 1 1]\n[0 0 0 1 − 3k]\nDet = 1·1·1·(1 − 3k) = 1 − 3k. Set = 0: k = 1/3."
    }],
    solution: {
      steps: [{
        label: "TRIGGER",
        body: "Parametric independence in ℝ⁴ — det test with row reduction."
      }, {
        label: "KEY STEP",
        body: "Form 4×4 matrix A with vectors as columns:\n| 1 0 0 1 |\n| 0 1 0 1 |\n| 0 0 1 1 |\n| k k k 1 |\nThe top-left 3×3 is already the identity. The bottom row will be eliminated using R₁, R₂, R₃.\nR₄ → R₄ − k·R₁ − k·R₂ − k·R₃:\nNew R₄ = (k − k·1 − 0 − 0, k − 0 − k·1 − 0, k − 0 − 0 − k·1, 1 − k − k − k) = (0, 0, 0, 1 − 3k)."
      }, {
        label: "COMPUTATION",
        body: "Reduced A is upper triangular with diagonal (1, 1, 1, 1 − 3k). det(A) = 1 − 3k.\nDependent ⇔ det = 0 ⇔ 1 − 3k = 0 ⇔ k = 1/3.\nAnswer: k = 1/3 ≈ 0.3333."
      }, {
        label: "VERIFICATION",
        body: "For k = 1/3: v₁ = (1, 0, 0, 1/3), v₂ = (0, 1, 0, 1/3), v₃ = (0, 0, 1, 1/3), v₄ = (1, 1, 1, 1). Compute v₁ + v₂ + v₃ = (1, 1, 1, 1) = v₄. So v₁ + v₂ + v₃ − v₄ = 0 — nontrivial LC summing to 0. ✓ Confirms dependence at k = 1/3."
      }],
      gateCheck: "Always verify the dependence relation by finding the explicit coefficient vector that produces 0.",
      speed: "Practiced students do this in 2 minutes flat.",
      whatMadeHard: "Killer because (1) 4×4 determinant is intimidating, (2) the right row-reduction simplifies it to a 1-variable polynomial, (3) the verification step requires recognizing v₁ + v₂ + v₃ = v₄.",
      generalization: "Parametric independence reduces to: det(A(k)) = 0, polynomial in k. Each root is a value of k for dependence.",
      linkedConcept: "Module 4 — Parametric rank. Module 5 — Determinant computation. Module 6 — Eigenvalue equation det(A − λI) = 0 has the same structure."
    }
  }];
  const C14_TECHNIQUES = [{
    name: "Determinant Independence Test for 3 Vectors in ℝ³",
    type: "Speed Shortcut",
    when: "Three vectors in ℝ³ given numerically. Asked if independent. The single most common 1-mark and 2-mark independence question.",
    steps: ["Stack vectors as COLUMNS (or rows) of a 3×3 matrix A.", "Compute det(A) via cofactor expansion or Sarrus' rule.", "If det ≠ 0 → INDEPENDENT (and they form a basis of ℝ³).", "If det = 0 → DEPENDENT."],
    speed: "Independence verdict in 30-60 seconds.",
    example: "v₁ = (1, 2, 0), v₂ = (0, 1, 3), v₃ = (1, 0, 2).\nA = | 1 0 1 ; 2 1 0 ; 0 3 2 |.\ndet = 1·(2 − 0) − 0 + 1·(6 − 0) = 2 + 6 = 8 ≠ 0. INDEPENDENT.",
    danger: "Sarrus' rule ONLY works for 3×3 (NOT 4×4 or larger). For larger matrices, use cofactor expansion or row reduction. Sign errors are common — always double-check signs of cofactors.",
    freq: "Very Frequent"
  }, {
    name: "Inspection Method (Zero / Multiple / AP Scan)",
    type: "Speed Shortcut",
    when: "ANY independence question — apply BEFORE any computation.",
    steps: ["Scan for the zero vector. Any set containing 0 is dependent. STOP.", "Scan for scalar multiples. Any two parallel vectors (vᵢ = c·vⱼ) make the set dependent. STOP.", "Scan for arithmetic progressions. Three vectors with constant difference are dependent. STOP.", "Scan for count > dim. If k vectors in ℝⁿ with k > n, automatically dependent. STOP.", "Only if none of the above: proceed to determinant / rank test."],
    speed: "Eliminates 80% of GATE 'which set is independent?' MCQs in under 15 seconds total.",
    example: "Set: {(1,2,3), (2,4,6), (5,5,5)}. (2,4,6) = 2·(1,2,3) — DEPENDENT instantly.",
    danger: "Don't rely on inspection EXCLUSIVELY — when nothing visible appears, you must compute. Inspection is a filter, not a substitute.",
    freq: "Very Frequent"
  }, {
    name: "Count-vs-Dimension Veto",
    type: "Speed Shortcut",
    when: "k vectors in ℝⁿ where k > n.",
    steps: ["Count vectors (k).", "Identify ambient dimension (n).", "If k > n → AUTOMATICALLY DEPENDENT. No further computation needed."],
    speed: "5-second verdict.",
    example: "5 vectors in ℝ³ → dependent. Always. No matter what the vectors are.",
    danger: "k ≤ n does NOT guarantee independence — you must still test. Count > dim is a one-way veto.",
    freq: "Frequent"
  }, {
    name: "Rank-Based Independence (k Vectors in ℝⁿ, k ≤ n)",
    type: "Verification Method",
    when: "k vectors in ℝⁿ with k ≤ n. Determinant doesn't directly apply (matrix isn't square).",
    steps: ["Form A = [v₁ | v₂ | ... | vₖ], an n×k matrix.", "Row reduce to RREF.", "Count pivots. If pivot count = k → INDEPENDENT. If pivot count < k → DEPENDENT.", "Equivalently: rank(A) = k ⇔ INDEPENDENT."],
    speed: "Independence in 60-90 seconds via row reduction.",
    example: "v₁ = (1, 2, 0, 1), v₂ = (0, 1, 1, 2) in ℝ⁴. A is 4×2. Reduce: R₁ already pivot. R₂ already pivot. Rank = 2 = number of columns. INDEPENDENT.",
    danger: "Row-reduction errors propagate. Be especially careful with sign flips and scaling. Verify final pivot count by re-checking each pivot row.",
    freq: "Frequent"
  }, {
    name: "Parametric det = 0 Solver",
    type: "Structural Insight",
    when: "Vectors contain a parameter k. Asked for the value(s) of k that make the set dependent (or independent).",
    steps: ["Form A with vectors as columns. det(A) is a polynomial in k.", "Compute det(A) symbolically (use cofactor expansion or row reduction with parameter).", "Set det(A) = 0. Solve the polynomial for k.", "Roots give the values of k for dependence. All OTHER values give independence."],
    speed: "Parametric independence in 90-120 seconds.",
    example: "Vectors (1, k), (k, 1). det = 1 − k². Set = 0: k = ±1. Dependent at k = ±1, independent elsewhere.",
    danger: "Higher-degree polynomials (n ≥ 3) require careful factoring. Symmetric matrices often have predictable factor structures (e.g., (k − a)(k − b)). Always verify roots by substituting back.",
    freq: "Frequent"
  }, {
    name: "Coefficient-Matrix Method for Derived Sets",
    type: "Structural Insight",
    when: "Asked about independence of sets like {v₁ + v₂, v₂ + v₃, v₃ + v₁} given that {v₁, v₂, v₃} is independent.",
    steps: ["Write each derived vector uⱼ as Σ mᵢⱼ vᵢ. Form the coefficient matrix M.", "Set up the dependence equation Σ cⱼ uⱼ = 0. Substitute to get Σᵢ (Σⱼ mᵢⱼ cⱼ) vᵢ = 0.", "Since {vᵢ} are independent, each coefficient must be 0: M·c = 0 where c = (c₁, c₂, ..., cₖ)ᵀ.", "Derived set INDEPENDENT iff M is invertible (det(M) ≠ 0)."],
    speed: "Derived-set independence in 60-90 seconds via det of coefficient matrix.",
    example: "u₁ = v₁ + v₂, u₂ = v₂ + v₃, u₃ = v₃ + v₁.\nM = | 1 0 1 ; 1 1 0 ; 0 1 1 | (column j = coefficients of uⱼ).\ndet(M) = 1·(1 − 0) − 0 + 1·(1 − 0) = 2 ≠ 0. INDEPENDENT.",
    danger: "Don't forget to verify that the original {vᵢ} are independent — the technique requires this premise.",
    freq: "Occasional"
  }, {
    name: "Inspection-First, Compute-Last Workflow",
    type: "Speed Shortcut",
    when: "ANY 4-option 'which set is independent / dependent' MCQ.",
    steps: ["Step 1 — Visual scan for zero vectors. Eliminate those sets.", "Step 2 — Visual scan for scalar multiples. Eliminate those.", "Step 3 — Visual scan for APs, count > dim. Eliminate those.", "Step 4 — Only on the surviving set(s), compute det or rank.", "Step 5 — Verify by direct substitution if time permits."],
    speed: "Reduces a 4-determinant question to a 1-determinant question. Saves 90+ seconds.",
    example: "Sets: A: contains 0 → dep. B: AP → dep. C: count = 4 > 3 → dep. D: standard basis → indep. Answer (D) in under 20 seconds without any computation.",
    danger: "Don't get fooled by superficial differences. Visual patterns must be VERIFIED — (1, 2, 3) and (2, 4, 6.001) are NOT scalar multiples (the last entry breaks).",
    freq: "Very Frequent"
  }];
  const C14_MISTAKES = [{
    name: "Testing Pairs Instead of the Full Set",
    wrong: ["Problem: Are vectors v₁ = (1, 0, 1), v₂ = (0, 1, 1), v₃ = (1, 1, 2) linearly independent?", "Solution: Check pairs.", "v₁ and v₂: not scalar multiples → independent.", "v₁ and v₃: not scalar multiples → independent.", "v₂ and v₃: not scalar multiples → independent.", "Since all pairs are independent, the full set is independent."],
    errorLine: 5,
    errorDescription: "Pairwise independence does NOT imply full-set independence. A set is independent iff NO non-trivial linear combination produces 0, not just pairwise.",
    rootCause: "Student treats independence as a pairwise property, but it's a SET property. A common counterexample: v₃ = v₁ + v₂ — no pair is a scalar multiple, but v₁ + v₂ − v₃ = 0 is a nontrivial relation.",
    correct: "Here v₁ + v₂ = (1, 1, 2) = v₃. So v₁ + v₂ − v₃ = 0, a nontrivial LC summing to 0. Set is DEPENDENT — even though every pair is independent. Test for full-set independence via det = 0 (here det of the 3×3 matrix = 0) or rank < n.",
    prevention: "NEVER conclude full-set independence from pairwise alone. Always use the determinant (square case) or rank/RREF (rectangular case) on the FULL matrix.",
    gateCost: "2-mark loss + 0.67 negative. Extremely common error.",
    frequency: "Very Common"
  }, {
    name: "Forgetting Zero Vector Implies Dependence",
    wrong: ["Problem: Is {(1, 2, 3), (0, 0, 0), (4, 5, 6)} linearly independent?", "Solution: Compute det of the 3×3 matrix.", "det = | 1 0 4 ; 2 0 5 ; 3 0 6 | = 0 (middle column all zeros).", "Det = 0 → dependent.", "But wait — the zero column might mean the matrix is just rank-deficient because of the zero, not because the vectors are dependent."],
    errorLine: 4,
    errorDescription: "Student arrives at the correct answer (dependent) but for a confused reason. The zero vector IS itself a dependence: 1·(0, 0, 0) = 0 is a nontrivial LC.",
    rootCause: "Conflating 'dependence due to zero vector' with 'dependence due to relations among non-zero vectors'. Both are valid dependencies — the zero vector trivially provides a 1-coefficient non-trivial LC summing to 0.",
    correct: "Any set containing the zero vector is linearly dependent. Reason: the coefficient (0, 1, 0) (or any vector with 1 on the zero-vector position and 0 elsewhere) gives 0·v₁ + 1·0 + 0·v₃ = 0 — a non-trivial combination summing to 0. Detected by inspection in 2 seconds, no computation needed.",
    prevention: "Inspection FIRST: scan for zero vector. If present, declare dependent and move on.",
    gateCost: "Time waste (computing det when inspection sufficed). Doesn't cost marks if final answer is right, but burns 30+ seconds.",
    frequency: "Very Common"
  }, {
    name: "Counting 4 Vectors in ℝ³ as Potentially Independent",
    wrong: ["Problem: Are {(1, 0, 0), (0, 1, 0), (0, 0, 1), (1, 1, 1)} independent in ℝ³?", "Solution: The first three are the standard basis, definitely independent.", "The fourth (1, 1, 1) is non-zero and not a scalar multiple of any single basis vector.", "So all four are independent."],
    errorLine: 3,
    errorDescription: "4 vectors in a 3-dimensional space CANNOT be independent. The fourth vector MUST be a linear combination of the first three.",
    rootCause: "Student doesn't apply the count-vs-dimension veto. Misses that in ℝ³, the max size of an independent set is 3.",
    correct: "(1, 1, 1) = (1, 0, 0) + (0, 1, 0) + (0, 0, 1). So (1, 1, 1) is in the span of the others → dependent. More generally, ANY 4 vectors in ℝ³ are dependent by count.",
    prevention: "Count vectors. If count > dim, automatically dependent — no further check needed.",
    gateCost: "1 or 2 marks + negative. Easy to fix with the count veto.",
    frequency: "Common"
  }, {
    name: "Confusing Dependence in {u, v, w} with Pair (u, v) Being Parallel",
    wrong: ["Problem: Is {(1, 2), (2, 3), (3, 5)} dependent in ℝ²?", "Solution: Check pairwise: (1, 2) and (2, 3) are not parallel. So the first two are independent.", "(1, 2) and (3, 5) are not parallel. So those are independent too.", "Therefore the full set is independent."],
    errorLine: 3,
    errorDescription: "Same as 'testing pairs instead of the set' — but with a twist. The student doesn't notice 3 vectors in ℝ² are AUTOMATICALLY dependent by count.",
    rootCause: "Double oversight: (i) ignoring the count veto, (ii) testing only pairwise.",
    correct: "3 vectors in ℝ² → automatically dependent. To find the explicit relation: notice (3, 5) = 1·(1, 2) + 1·(2, 3). So (1, 2) + (2, 3) − (3, 5) = 0.",
    prevention: "First veto: count vs dim. Then if surviving, full-set test (not pairwise).",
    gateCost: "Wrong answer + negative.",
    frequency: "Common"
  }, {
    name: "Misapplying Sarrus' Rule to 4×4",
    wrong: ["Problem: Are 4 vectors in ℝ⁴ (forming a 4×4 matrix A) independent?", "Solution: Use Sarrus' rule on A.", "Sarrus' rule on the diagonals of A: sum of three left-to-right products minus sum of three right-to-left products.", "If non-zero, independent."],
    errorLine: 1,
    errorDescription: "Sarrus' rule is ONLY valid for 3×3 matrices. For 4×4 or larger, the correct method is cofactor expansion or row reduction. Sarrus on 4×4 gives wrong answers.",
    rootCause: "Student memorizes Sarrus as 'the' determinant method without recognizing its dimension restriction.",
    correct: "For 4×4: use cofactor expansion along a row/column (preferably one with many zeros), or row-reduce to triangular form and multiply diagonal entries. Sarrus' rule does NOT generalize.",
    prevention: "Sarrus' rule sticker: '3×3 ONLY'. For larger matrices, cofactor or row reduction.",
    gateCost: "Wrong determinant → wrong independence verdict → 2 marks + negative.",
    frequency: "Common"
  }];
  const C14_PYQS = [{
    year: "2014-Style",
    marks: 2,
    statement: /*#__PURE__*/React.createElement("span", null, /*#__PURE__*/React.createElement(B, null, "(Representative of GATE CS 2014 patterns \u2014 verify against official paper for exact wording.)"), /*#__PURE__*/React.createElement("br", null), /*#__PURE__*/React.createElement("br", null), "Let ", /*#__PURE__*/React.createElement(T, {
      src: "A"
    }), " be a 4\xD73 real matrix with rank 2. The dimension of the null space of A is _____."),
    solution: [{
      label: "RECOGNIZE THE PATTERN",
      body: "This is a rank-nullity application. Rank is given; null space dimension is asked. The bridge: rank-nullity theorem."
    }, {
      label: "APPLY RANK-NULLITY",
      body: "For an m × n matrix: rank(A) + nullity(A) = n (number of COLUMNS). Here n = 3 columns (despite 4 rows). So nullity = 3 − rank = 3 − 2 = 1."
    }, {
      label: "INTERPRET AS INDEPENDENCE",
      body: "Null space dimension = 1 means there is exactly 1 'free direction' for solutions to Ax = 0. The 3 columns of A are dependent (since rank < 3), and the nullity counts the dimension of the dependence."
    }, {
      label: "ANSWER",
      body: "Dimension of null space = 1."
    }, {
      label: "WHAT MAKES THIS HARD",
      body: "Students confuse rank-nullity for 'rows' vs 'columns'. Rule: nullity = (columns) − rank, NOT (rows) − rank."
    }, {
      label: "GATE-STYLE TRAP",
      body: "If 'A is m × n', the rank-nullity is on N (the column count). Students who don't track this get 4 − 2 = 2 instead of 1."
    }]
  }, {
    year: "2016-Style",
    marks: 2,
    statement: /*#__PURE__*/React.createElement("span", null, /*#__PURE__*/React.createElement(B, null, "(Representative of GATE CS 2016 patterns \u2014 verify against official paper for exact wording.)"), /*#__PURE__*/React.createElement("br", null), /*#__PURE__*/React.createElement("br", null), "The vectors ", /*#__PURE__*/React.createElement(T, {
      src: "(1, 1, 0)"
    }), ", ", /*#__PURE__*/React.createElement(T, {
      src: "(1, 0, 1)"
    }), ", ", /*#__PURE__*/React.createElement(T, {
      src: "(0, 1, k)"
    }), " in \u211D\xB3 are linearly independent for which value(s) of k?"),
    solution: [{
      label: "RECOGNIZE THE PATTERN",
      body: "Parametric independence in ℝ³ — set det ≠ 0 and solve for k."
    }, {
      label: "FORM THE MATRIX",
      body: "Stack as rows (or columns, same det):\nA = | 1 1 0 |\n    | 1 0 1 |\n    | 0 1 k |"
    }, {
      label: "COMPUTE DETERMINANT",
      body: "det = 1·(0·k − 1·1) − 1·(1·k − 1·0) + 0·(1·1 − 0·0)\n    = 1·(−1) − 1·k + 0\n    = −1 − k."
    }, {
      label: "SOLVE",
      body: "Independent ⇔ det ≠ 0 ⇔ −1 − k ≠ 0 ⇔ k ≠ −1. DEPENDENT precisely when k = −1."
    }, {
      label: "ANSWER",
      body: "Independent for all k ∈ ℝ except k = −1."
    }, {
      label: "WHAT MAKES THIS HARD",
      body: "Sign errors in cofactor expansion are the main hazard. Always alternate signs +, −, + along the first row."
    }, {
      label: "VERIFICATION AT k = −1",
      body: "Vectors become (1, 1, 0), (1, 0, 1), (0, 1, −1). Check: v₁ − v₂ − v₃ = (1−1−0, 1−0−1, 0−1+1) = (0, 0, 0). Nontrivial LC. ✓"
    }]
  }, {
    year: "2019-Style",
    marks: 2,
    statement: /*#__PURE__*/React.createElement("span", null, /*#__PURE__*/React.createElement(B, null, "(Representative of GATE CS 2019 patterns \u2014 verify against official paper for exact wording.)"), /*#__PURE__*/React.createElement("br", null), /*#__PURE__*/React.createElement("br", null), "Which of the following sets of vectors is LINEARLY DEPENDENT?", /*#__PURE__*/React.createElement("br", null), "(I) ", (1, 2, 3, 3, 2, 1, 5, 6, 7), /*#__PURE__*/React.createElement("br", null), "(II) ", (1, 0, 0, 0, 1, 0, 0, 0, 1), /*#__PURE__*/React.createElement("br", null), "(III) ", (1, 1, 0, 0, 1, 1, 1, 0, 1)),
    solution: [{
      label: "RECOGNIZE THE PATTERN",
      body: "Multi-set MCQ. Apply elimination order: inspection first, then determinant on surviving sets."
    }, {
      label: "INSPECT SET (II)",
      body: "Standard basis e₁, e₂, e₃. Definitely independent. Skip."
    }, {
      label: "INSPECT SET (III)",
      body: "No zero vector, no obvious scalar multiples. det = | 1 0 1 ; 1 1 0 ; 0 1 1 | = 1·(1−0) − 0·(1−0) + 1·(1−0) = 1 + 1 = 2 ≠ 0. INDEPENDENT."
    }, {
      label: "INSPECT SET (I)",
      body: "Test sum patterns: v₁ + v₂ = (4, 4, 4). v₃ = (5, 6, 7). v₃ − v₁ = (4, 4, 4) = v₁ + v₂. So v₃ − v₁ − v₁ − v₂ = v₃ − 2v₁ − v₂ = (5−2−3, 6−4−2, 7−6−1) = (0, 0, 0). Nontrivial LC. DEPENDENT."
    }, {
      label: "ALTERNATIVE: DETERMINANT",
      body: "det of set (I) = | 1 3 5 ; 2 2 6 ; 3 1 7 | (columns) = 1·(14−6) − 3·(14−18) + 5·(2−6) = 8 + 12 − 20 = 0. Dependent."
    }, {
      label: "ANSWER",
      body: "Only set (I) is linearly dependent."
    }, {
      label: "WHAT MAKES THIS HARD",
      body: "Set (I) is dependent for non-obvious reasons (no AP, no scalar multiple, no zero vector). Must compute. Students who don't carefully compute lose 2 marks."
    }, {
      label: "GENERALIZATION",
      body: "When inspection doesn't reveal dependence, ALWAYS compute the determinant. Don't conclude 'looks independent → IS independent'."
    }]
  }];
  function ConceptLab14({
    progress
  }) {
    return /*#__PURE__*/React.createElement(ConceptLab, {
      num: 4,
      title: "Linear Dependence & Independence \u2014 GATE's Highest-Frequency LA Test",
      why: /*#__PURE__*/React.createElement(React.Fragment, null, "This concept appears in GATE CS almost every year \u2014 as a direct independence question, as a parameterized 'find k' problem, or disguised as 'does the system have a unique solution?'. The single biggest skill: an elimination order (inspection first, then determinant) that solves 4-option MCQs in under 30 seconds. This lab builds that."),
      patterns: C14_PATTERNS,
      problems: C14_PROBLEMS,
      techniques: C14_TECHNIQUES,
      mistakes: C14_MISTAKES,
      pyqs: C14_PYQS,
      progress: progress
    });
  }

  /* ────────────────────────────────────────────────────────────────
     CONCEPT-LAB WRAPPER
     ──────────────────────────────────────────────────────────────── */
  function ConceptLab({
    num,
    title,
    why,
    patterns,
    problems,
    techniques,
    mistakes,
    pyqs,
    progress
  }) {
    return /*#__PURE__*/React.createElement("section", {
      id: "concept-lab-" + num,
      className: "max-w-5xl mx-auto px-5 py-8 fade-up"
    }, /*#__PURE__*/React.createElement("div", {
      className: "card p-6 md:p-9",
      style: {
        boxShadow: "var(--shadow-glow-accent)"
      }
    }, /*#__PURE__*/React.createElement("div", {
      className: "flex flex-wrap items-baseline gap-3 mb-3"
    }, /*#__PURE__*/React.createElement("span", {
      className: "text-xs tracking-[0.22em] font-semibold px-2.5 py-1 rounded-md",
      style: {
        color: "var(--accent)",
        border: "1px solid var(--accent-border)",
        background: "var(--accent-soft)"
      }
    }, "PROBLEM LAB \xB7 CONCEPT 1.", num), /*#__PURE__*/React.createElement("span", {
      className: "text-sm",
      style: {
        color: "var(--text-faded)"
      }
    }, "\xB7"), /*#__PURE__*/React.createElement("span", {
      className: "text-sm",
      style: {
        color: "var(--text-dim)"
      }
    }, "Module 1 \xB7 Foundations"), /*#__PURE__*/React.createElement("span", {
      className: "ml-auto text-[11px] px-2 py-1 rounded-md font-mono",
      style: {
        background: "var(--bg-elev-2)",
        color: "var(--text-dim)",
        border: "1px solid var(--border)"
      }
    }, progress.correct.length, "/", progress.totalProblems, " solved")), /*#__PURE__*/React.createElement("h2", {
      className: "text-2xl md:text-3xl font-bold tracking-tight mb-3",
      style: {
        color: "var(--text)"
      }
    }, title), why && /*#__PURE__*/React.createElement("div", {
      className: "text-[15px] leading-relaxed mb-6 border-l-2 pl-4 italic font-serif",
      style: {
        borderColor: "var(--accent-border)",
        color: "var(--text-dim)"
      }
    }, why), /*#__PURE__*/React.createElement(LayerHeader, {
      num: 1,
      title: "How GATE CS Tests This Concept",
      subtitle: "Top rankers classify the question first, then solve. Train the classifier."
    }), patterns.map((p, i) => /*#__PURE__*/React.createElement(PatternCard, {
      key: i,
      idx: i + 1,
      pattern: p
    })), pyqs && pyqs.length > 0 && /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement(LayerHeader, {
      num: "1.5",
      title: "GATE CS PYQ Walkthroughs",
      subtitle: "Real GATE CS questions with full reasoning chains. Read, don't solve \u2014 these are examples."
    }), pyqs.map((p, i) => /*#__PURE__*/React.createElement(PYQWalkthrough, _extends({
      key: i
    }, p)))), /*#__PURE__*/React.createElement(LayerHeader, {
      num: 2,
      title: "Progressive Problem Set",
      subtitle: "2 Easy \xB7 3 Medium \xB7 3 Hard \xB7 1 Killer. Attempt before reveal. Hints only on request."
    }), problems.map((p, i) => /*#__PURE__*/React.createElement(ProblemCard, {
      key: p.id,
      p: p,
      idx: i + 1,
      progress: progress
    })), /*#__PURE__*/React.createElement(LayerHeader, {
      num: 3,
      title: "Technique Arsenal",
      subtitle: "How to think, not what to think. Each card is a named, reusable solving algorithm."
    }), techniques.map((t, i) => /*#__PURE__*/React.createElement(TechniqueCard, {
      key: i,
      tech: t
    })), /*#__PURE__*/React.createElement(LayerHeader, {
      num: 4,
      title: "Mistake Autopsy Lab",
      subtitle: "Real wrong solutions written exactly as students write them. Each error has a one-line preventive rule."
    }), mistakes.map((m, i) => /*#__PURE__*/React.createElement(MistakeCard, {
      key: i,
      mistake: m,
      idx: i + 1
    })), /*#__PURE__*/React.createElement(LayerHeader, {
      num: 5,
      title: "Timed Drill Mode",
      subtitle: "Knowing the answer \u2260 executing under 90-second pressure. Train exam temperament separately."
    }), /*#__PURE__*/React.createElement(DrillMode, {
      conceptNum: num,
      conceptTitle: title,
      problems: problems
    })));
  }

  /* ════════════════════════════════════════════════════════════════
     APP ROOT
     ════════════════════════════════════════════════════════════════ */
  const CONCEPTS_MAP = [{
    num: 1,
    shortName: "Why LA",
    title: "Why Study Linear Algebra?",
    total: C11_PROBLEMS.length,
    Comp: ConceptLab11
  }, {
    num: 2,
    shortName: "Vectors",
    title: "Vectors: What They Really Are",
    total: C12_PROBLEMS.length,
    Comp: ConceptLab12
  }, {
    num: 3,
    shortName: "LC",
    title: "Linear Combinations",
    total: C13_PROBLEMS.length,
    Comp: ConceptLab13
  }, {
    num: 4,
    shortName: "Independence",
    title: "Linear Dependence & Independence",
    total: C14_PROBLEMS.length,
    Comp: ConceptLab14
  }];
  function App() {
    useEffect(() => {
      hideLoading();
    }, []);
    const progress11 = useConceptProgress(1, C11_PROBLEMS.length);
    const progress12 = useConceptProgress(2, C12_PROBLEMS.length);
    const progress13 = useConceptProgress(3, C13_PROBLEMS.length);
    const progress14 = useConceptProgress(4, C14_PROBLEMS.length);
    const progressMap = {
      1: progress11,
      2: progress12,
      3: progress13,
      4: progress14
    };
    const [active, setActive] = useState(1);
    const totalSolved = progress11.correct.length + progress12.correct.length + progress13.correct.length + progress14.correct.length;
    const totalProblems = C11_PROBLEMS.length + C12_PROBLEMS.length + C13_PROBLEMS.length + C14_PROBLEMS.length;
    return /*#__PURE__*/React.createElement("div", {
      className: "min-h-screen"
    }, /*#__PURE__*/React.createElement(TopNav, {
      currentModule: 1
    }), /*#__PURE__*/React.createElement("section", {
      className: "relative overflow-hidden"
    }, /*#__PURE__*/React.createElement("div", {
      className: "grid-bg absolute inset-0",
      style: {
        opacity: 0.45
      }
    }), /*#__PURE__*/React.createElement("div", {
      className: "absolute inset-0",
      style: {
        background: "radial-gradient(800px 400px at 20% 0%, var(--accent-soft), transparent 60%), radial-gradient(600px 400px at 80% 20%, var(--accent-2-soft), transparent 60%)"
      }
    }), /*#__PURE__*/React.createElement("div", {
      className: "relative max-w-5xl mx-auto px-5 py-12 md:py-16"
    }, /*#__PURE__*/React.createElement("div", {
      className: "inline-flex items-center gap-2 text-xs px-3 py-1.5 rounded-full mb-5",
      style: {
        background: "var(--accent-soft)",
        border: "1px solid var(--accent-border)",
        color: "var(--accent)"
      }
    }, /*#__PURE__*/React.createElement("span", {
      className: "pulse-dot"
    }), " MODULE 1 \xB7 PROBLEM LAB"), /*#__PURE__*/React.createElement("h1", {
      className: "text-4xl md:text-5xl font-extrabold tracking-tight mb-4 leading-[1.04]",
      style: {
        color: "var(--text)"
      }
    }, "Foundations \xB7 Problem Lab", /*#__PURE__*/React.createElement("span", {
      className: "block gradient-text mt-1"
    }, "Concept \u2192 90-Second GATE Reflex")), /*#__PURE__*/React.createElement("p", {
      className: "text-lg max-w-3xl leading-relaxed mb-6",
      style: {
        color: "var(--text-dim)"
      }
    }, "The bridge between ", /*#__PURE__*/React.createElement(Em, null, "\"I understood the concept\""), " and ", /*#__PURE__*/React.createElement(Em, null, "\"I can destroy any GATE CS question on this in under 90 seconds.\""), "Five layers per concept: pattern recognition \xB7 progressive problems \xB7 technique arsenal \xB7 mistake autopsy \xB7 timed drill."), /*#__PURE__*/React.createElement("div", {
      className: "flex flex-wrap gap-3 text-sm"
    }, /*#__PURE__*/React.createElement("div", {
      className: "px-3 py-1.5 rounded-full flex items-center gap-2",
      style: {
        background: "var(--bg-elev-1)",
        border: "1px solid var(--border)"
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        color: "var(--accent-3)"
      }
    }, "\u25CF "), /*#__PURE__*/React.createElement("span", {
      style: {
        color: "var(--text)"
      }
    }, totalSolved, " / ", totalProblems, " solved")), /*#__PURE__*/React.createElement("div", {
      className: "px-3 py-1.5 rounded-full flex items-center gap-2",
      style: {
        background: "var(--bg-elev-1)",
        border: "1px solid var(--border)"
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        color: "var(--accent-2)"
      }
    }, "\u25CF "), /*#__PURE__*/React.createElement("span", {
      style: {
        color: "var(--text)"
      }
    }, "4 concept labs \xB7 36 problems \xB7 19 techniques \xB7 18 mistake autopsies")), /*#__PURE__*/React.createElement("div", {
      className: "px-3 py-1.5 rounded-full flex items-center gap-2",
      style: {
        background: "var(--bg-elev-1)",
        border: "1px solid var(--border)"
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        color: "var(--warn)"
      }
    }, "\u25CF "), /*#__PURE__*/React.createElement("span", {
      style: {
        color: "var(--text)"
      }
    }, "Negative marking aware \xB7 GATE PYQ walkthroughs"))))), /*#__PURE__*/React.createElement("div", {
      className: "max-w-5xl mx-auto px-5"
    }, /*#__PURE__*/React.createElement(ConceptNavigator, {
      concepts: CONCEPTS_MAP,
      active: active,
      setActive: setActive,
      progressMap: progressMap
    })), /*#__PURE__*/React.createElement(ConceptLab11, {
      progress: progress11
    }), /*#__PURE__*/React.createElement(ConceptLab12, {
      progress: progress12
    }), /*#__PURE__*/React.createElement(ConceptLab13, {
      progress: progress13
    }), /*#__PURE__*/React.createElement(ConceptLab14, {
      progress: progress14
    }), /*#__PURE__*/React.createElement(ModuleFooter, {
      moduleNum: 1,
      nextModuleTitle: "Span, Subspaces & the Column Picture \u2014 Problem Lab",
      nextModuleFile: "module-02-problem-lab.html",
      checklist: ["I can classify any LA word problem into one of the 4 families in under 30 seconds.", "I can compute magnitude, unit vector, and recognize zero-vector edge cases without hesitation.", "I can convert any 'find scalars such that LC = target' into an augmented-matrix problem and solve in 60 seconds.", "I can use the inspection-first / determinant-last workflow on 4-option independence MCQs.", "I can apply the count-vs-dimension veto, recognize APs, and spot zero/scalar-multiple traps instantly.", "I've cleared all 36 problems above and beaten my drill personal-best at least once per concept."]
    }));
  }
  mountApp(App);
})();