import { useState, useEffect, useCallback } from "react";

const PAGES = [
  {
    id: "title",
    label: "INTRO",
    lines: [
      { type: "blank" },
      { type: "blank" },
      { type: "ascii", text: "  ██████╗ ██████╗  ██████╗ ██╗ ██████╗  ██████╗ " },
      { type: "ascii", text: "  ██╔══██╗██╔══██╗██╔════╝███║██╔═══██╗██╔═══██╗" },
      { type: "ascii", text: "  ██████╔╝██████╔╝██║     ╚██║██║   ██║██║   ██║" },
      { type: "ascii", text: "  ██╔══██╗██╔══██╗██║      ██║██║   ██║██║   ██║" },
      { type: "ascii", text: "  ██████╔╝██║  ██║╚██████╗ ██║╚██████╔╝╚██████╔╝" },
      { type: "ascii", text: "  ╚═════╝ ╚═╝  ╚═╝ ╚═════╝ ╚═╝ ╚═════╝  ╚═════╝ " },
      { type: "blank" },
      { type: "subtitle", text: "ENCRYPTED MESSAGING PRIMITIVES" },
      { type: "dim", text: "A builder's walkthrough of the cryptography" },
      { type: "blank" },
      { type: "separator" },
      { type: "blank" },
      { type: "info", label: "STANDARD", value: "BRC-100 Wallet Primitives" },
      { type: "info", label: "APP", value: "Secure Peer-to-Peer Messaging" },
      { type: "info", label: "CRYPTO", value: "ECDH → Key Derivation → AES-GCM" },
      { type: "blank" },
      { type: "separator" },
      { type: "blank" },
      { type: "dim", text: "Use ← → arrows or click buttons to navigate" },
    ],
  },
  {
    id: "alice-setup",
    label: "ALICE SETUP",
    lines: [
      { type: "header-alice", text: "ALICE SENDS  ─  runSendMessage()" },
      { type: "separator" },
      { type: "blank" },
      { type: "variable", label: "invoiceNumber", value: '"2-encrypted messaging-001"' },
      { type: "blank" },
      { type: "fn-header-alice", text: "wallet.encrypt()" },
      { type: "blank" },
      { type: "comment", text: "Step 1: ECDH shared secret" },
      { type: "operation", label: "sharedSecret", op: "=", a: "alicePrivateKey", sym: "×", b: "bobPublicKey" },
      { type: "blank" },
      { type: "comment", text: "Step 2: Derive child keys using invoice number" },
      { type: "operation", label: "offset", op: "=", a: "HMAC-SHA256", sym: "(", b: "sharedSecret, invoiceNumber", suffix: ")" },
      { type: "operation", label: "derivedPrivKey", op: "=", a: "alicePrivateKey", sym: "+", b: "offset", note: "mod n" },
      { type: "operation", label: "offsetPoint", op: "=", a: "offset", sym: "×", b: "G" },
      { type: "operation", label: "derivedPubKey", op: "=", a: "bobPublicKey", sym: "+", b: "offsetPoint" },
    ],
  },
  {
    id: "alice-encrypt",
    label: "ALICE ENCRYPT",
    lines: [
      { type: "header-alice", text: "ALICE SENDS  ─  Encryption" },
      { type: "separator" },
      { type: "blank" },
      { type: "fn-header-alice", text: "wallet.encrypt()  continued" },
      { type: "blank" },
      { type: "comment", text: "Step 3: Second ECDH between derived keys → symmetric key" },
      { type: "operation", label: "symmetricKey", op: "=", a: "derivedPrivKey", sym: "×", b: "derivedPubKey", note: "x-coordinate" },
      { type: "blank" },
      { type: "comment", text: "Step 4: AES-GCM encrypt" },
      { type: "operation", label: "iv", op: "=", a: "random", sym: "(", b: "32 bytes", suffix: ")" },
      { type: "destructure", labels: ["ciphertext", "authTag"], op: "=", fn: "AES-GCM", args: "plaintext, symmetricKey, iv" },
      { type: "operation", label: "output", op: "=", a: "iv", sym: "|", b: "ciphertext | authTag" },
      { type: "blank" },
      { type: "separator" },
      { type: "blank" },
      { type: "highlight", text: "The plaintext never leaves Alice's device unencrypted." },
      { type: "highlight", text: "The symmetric key is never transmitted — both sides derive it." },
    ],
  },
  {
    id: "alice-sign",
    label: "ALICE SIGN",
    lines: [
      { type: "header-alice", text: "ALICE SENDS  ─  Signature & Envelope" },
      { type: "separator" },
      { type: "blank" },
      { type: "fn-header-alice", text: "wallet.createSignature()" },
      { type: "blank" },
      { type: "comment", text: "Same shared secret, same offset, same derived private key" },
      { type: "comment", text: "Best practice: use a different keyID to get a separate key" },
      { type: "operation", label: "signature", op: "=", a: "ECDSA.sign", sym: "(", b: "ciphertext, derivedPrivKey", suffix: ")" },
      { type: "blank" },
      { type: "fn-header-alice", text: "Build envelope" },
      { type: "blank" },
      { type: "object-start", label: "envelope" },
      { type: "object-prop", key: "sender", value: "aliceIdentityKey", comment: "root public key" },
      { type: "object-prop", key: "keyID", value: '"001"' },
      { type: "object-prop", key: "ciphertext", value: "base64(output)" },
      { type: "object-prop", key: "signature", value: "base64(signature)" },
      { type: "object-end" },
      { type: "blank" },
      { type: "highlight", text: "This envelope is what gets sent to Bob." },
    ],
  },
  {
    id: "bob-verify",
    label: "BOB VERIFY",
    lines: [
      { type: "header-bob", text: "BOB RECEIVES  ─  runReceiveMessage()" },
      { type: "separator" },
      { type: "blank" },
      { type: "variable", label: "invoiceNumber", value: '"2-encrypted messaging-001"' },
      { type: "blank" },
      { type: "fn-header-bob", text: "wallet.verifySignature()" },
      { type: "blank" },
      { type: "comment", text: "Step 1: ECDH shared secret (same from Bob's side)" },
      { type: "operation-bob", label: "sharedSecret", op: "=", a: "bobPrivateKey", sym: "×", b: "alicePublicKey", note: "same!" },
      { type: "blank" },
      { type: "comment", text: "Step 2: Derive Alice's public signing key" },
      { type: "operation-bob", label: "offset", op: "=", a: "HMAC-SHA256", sym: "(", b: "sharedSecret, invoiceNumber", suffix: ")" },
      { type: "operation-bob", label: "offsetPoint", op: "=", a: "offset", sym: "×", b: "G" },
      { type: "operation-bob", label: "derivedPubKey", op: "=", a: "alicePublicKey", sym: "+", b: "offsetPoint" },
      { type: "blank" },
      { type: "comment", text: "Step 3: Standard ECDSA verify" },
      { type: "operation-bob", label: "valid", op: "=", a: "ECDSA.verify", sym: "(", b: "ciphertext, signature, derivedPubKey", suffix: ")" },
    ],
  },
  {
    id: "bob-decrypt",
    label: "BOB DECRYPT",
    lines: [
      { type: "header-bob", text: "BOB RECEIVES  ─  Decryption" },
      { type: "separator" },
      { type: "blank" },
      { type: "fn-header-bob", text: "wallet.decrypt()" },
      { type: "blank" },
      { type: "comment", text: "Step 4: Derive child keys for decryption" },
      { type: "operation-bob", label: "derivedPrivKey", op: "=", a: "bobPrivateKey", sym: "+", b: "offset", note: "mod n" },
      { type: "operation-bob", label: "derivedPubKey", op: "=", a: "alicePublicKey", sym: "+", b: "offsetPoint" },
      { type: "blank" },
      { type: "comment", text: "Step 5: Second ECDH → same symmetric key" },
      { type: "operation-bob", label: "symmetricKey", op: "=", a: "derivedPrivKey", sym: "×", b: "derivedPubKey", note: "same x-coordinate!" },
      { type: "blank" },
      { type: "comment", text: "Step 6: AES-GCM decrypt" },
      { type: "operation-bob", label: "plaintext", op: "=", a: "AES-GCM-decrypt", sym: "(", b: "ciphertext, symmetricKey, iv, authTag", suffix: ")" },
      { type: "blank" },
      { type: "separator" },
      { type: "blank" },
      { type: "highlight-bob", text: "Both sides derived the same symmetric key independently." },
      { type: "highlight-bob", text: "No shared secret was ever transmitted over the wire." },
      { type: "highlight-bob", text: "The invoice number makes each conversation uniquely keyed." },
    ],
  },
];

function renderLine(line, idx) {
  switch (line.type) {
    case "blank":
      return <div key={idx} style={{ height: 20 }}>&nbsp;</div>;

    case "ascii":
      return (
        <div key={idx} style={{
          fontFamily: "'Fira Code', 'Cascadia Code', 'JetBrains Mono', monospace",
          fontSize: 16,
          color: "#38bdf8",
          letterSpacing: 0,
          lineHeight: "1.1",
          textShadow: "0 0 20px rgba(56,189,248,0.3)",
          whiteSpace: "pre",
        }}>
          {line.text}
        </div>
      );

    case "subtitle":
      return (
        <div key={idx} style={{
          fontSize: 18,
          fontWeight: 600,
          color: "#e2e8f0",
          letterSpacing: 6,
          textAlign: "center",
          fontFamily: "'Fira Code', monospace",
        }}>
          {line.text}
        </div>
      );

    case "dim":
      return (
        <div key={idx} style={{
          color: "#64748b",
          fontSize: 13,
          textAlign: "center",
          fontFamily: "'Fira Code', monospace",
        }}>
          {line.text}
        </div>
      );

    case "separator":
      return (
        <div key={idx} style={{
          height: 1,
          background: "linear-gradient(90deg, transparent, #334155, #64748b, #334155, transparent)",
          margin: "4px 0",
        }} />
      );

    case "info":
      return (
        <div key={idx} style={{
          fontFamily: "'Fira Code', monospace",
          fontSize: 13,
          display: "flex",
          gap: 12,
          paddingLeft: 20,
        }}>
          <span style={{ color: "#94a3b8", minWidth: 100 }}>{line.label}</span>
          <span style={{ color: "#67e8f9" }}>{line.value}</span>
        </div>
      );

    case "header-alice":
      return (
        <div key={idx} style={{
          fontFamily: "'Fira Code', monospace",
          fontSize: 16,
          fontWeight: 700,
          color: "#22d3ee",
          padding: "8px 0",
          letterSpacing: 2,
          textShadow: "0 0 15px rgba(34,211,238,0.4)",
          borderLeft: "3px solid #22d3ee",
          paddingLeft: 12,
        }}>
          ▶ {line.text}
        </div>
      );

    case "header-bob":
      return (
        <div key={idx} style={{
          fontFamily: "'Fira Code', monospace",
          fontSize: 16,
          fontWeight: 700,
          color: "#fb923c",
          padding: "8px 0",
          letterSpacing: 2,
          textShadow: "0 0 15px rgba(251,146,60,0.4)",
          borderLeft: "3px solid #fb923c",
          paddingLeft: 12,
        }}>
          ▶ {line.text}
        </div>
      );

    case "fn-header-alice":
      return (
        <div key={idx} style={{
          fontFamily: "'Fira Code', monospace",
          fontSize: 13,
          color: "#0e7490",
          background: "linear-gradient(90deg, rgba(34,211,238,0.1), transparent)",
          padding: "6px 16px",
          borderLeft: "2px solid #06b6d4",
          marginTop: 4,
          letterSpacing: 1,
        }}>
          ── {line.text} ──
        </div>
      );

    case "fn-header-bob":
      return (
        <div key={idx} style={{
          fontFamily: "'Fira Code', monospace",
          fontSize: 13,
          color: "#9a3412",
          background: "linear-gradient(90deg, rgba(251,146,60,0.1), transparent)",
          padding: "6px 16px",
          borderLeft: "2px solid #f97316",
          marginTop: 4,
          letterSpacing: 1,
        }}>
          ── {line.text} ──
        </div>
      );

    case "comment":
      return (
        <div key={idx} style={{
          fontFamily: "'Fira Code', monospace",
          fontSize: 13,
          color: "#4ade80",
          paddingLeft: 20,
          fontStyle: "italic",
        }}>
          <span style={{ color: "#166534" }}>// </span>{line.text}
        </div>
      );

    case "variable":
      return (
        <div key={idx} style={{
          fontFamily: "'Fira Code', monospace",
          fontSize: 13,
          paddingLeft: 20,
        }}>
          <span style={{ color: "#c084fc" }}>{line.label}</span>
          <span style={{ color: "#64748b" }}> = </span>
          <span style={{ color: "#fbbf24" }}>{line.value}</span>
        </div>
      );

    case "operation":
    case "operation-bob": {
      const isB = line.type === "operation-bob";
      const varColor = isB ? "#fdba74" : "#67e8f9";
      const fnColor = isB ? "#fb923c" : "#22d3ee";
      return (
        <div key={idx} style={{
          fontFamily: "'Fira Code', monospace",
          fontSize: 13,
          paddingLeft: 20,
          display: "flex",
          flexWrap: "wrap",
          alignItems: "baseline",
          gap: 0,
        }}>
          <span style={{ color: varColor, minWidth: 160, display: "inline-block" }}>{line.label}</span>
          <span style={{ color: "#64748b" }}> {line.op} </span>
          <span style={{ color: fnColor }}>{line.a}</span>
          <span style={{ color: "#f472b6", fontWeight: 700 }}> {line.sym} </span>
          <span style={{ color: "#e2e8f0" }}>{line.b}</span>
          {line.suffix && <span style={{ color: "#f472b6", fontWeight: 700 }}>{line.suffix}</span>}
          {line.note && <span style={{ color: "#64748b", marginLeft: 16, fontSize: 11 }}>// {line.note}</span>}
        </div>
      );
    }

    case "destructure":
      return (
        <div key={idx} style={{
          fontFamily: "'Fira Code', monospace",
          fontSize: 13,
          paddingLeft: 20,
        }}>
          <span style={{ color: "#67e8f9" }}>(</span>
          {line.labels.map((l, i) => (
            <span key={i}>
              <span style={{ color: "#67e8f9" }}>{l}</span>
              {i < line.labels.length - 1 && <span style={{ color: "#64748b" }}>, </span>}
            </span>
          ))}
          <span style={{ color: "#67e8f9" }}>)</span>
          <span style={{ color: "#64748b" }}> {line.op} </span>
          <span style={{ color: "#22d3ee" }}>{line.fn}</span>
          <span style={{ color: "#f472b6" }}>(</span>
          <span style={{ color: "#e2e8f0" }}>{line.args}</span>
          <span style={{ color: "#f472b6" }}>)</span>
        </div>
      );

    case "object-start":
      return (
        <div key={idx} style={{
          fontFamily: "'Fira Code', monospace",
          fontSize: 13,
          paddingLeft: 20,
        }}>
          <span style={{ color: "#c084fc" }}>{line.label}</span>
          <span style={{ color: "#64748b" }}> = </span>
          <span style={{ color: "#fbbf24" }}>{"{"}</span>
        </div>
      );

    case "object-prop":
      return (
        <div key={idx} style={{
          fontFamily: "'Fira Code', monospace",
          fontSize: 13,
          paddingLeft: 48,
        }}>
          <span style={{ color: "#94a3b8" }}>{line.key}:</span>
          <span style={{ color: "#67e8f9" }}> {line.value}</span>
          <span style={{ color: "#64748b" }}>,</span>
          {line.comment && <span style={{ color: "#4ade80", marginLeft: 12, fontSize: 11, fontStyle: "italic" }}>// {line.comment}</span>}
        </div>
      );

    case "object-end":
      return (
        <div key={idx} style={{
          fontFamily: "'Fira Code', monospace",
          fontSize: 13,
          paddingLeft: 20,
        }}>
          <span style={{ color: "#fbbf24" }}>{"}"}</span>
        </div>
      );

    case "highlight":
      return (
        <div key={idx} style={{
          fontFamily: "'Fira Code', monospace",
          fontSize: 12,
          color: "#38bdf8",
          paddingLeft: 20,
          display: "flex",
          alignItems: "center",
          gap: 8,
        }}>
          <span style={{ color: "#06b6d4" }}>◆</span> {line.text}
        </div>
      );

    case "highlight-bob":
      return (
        <div key={idx} style={{
          fontFamily: "'Fira Code', monospace",
          fontSize: 12,
          color: "#fdba74",
          paddingLeft: 20,
          display: "flex",
          alignItems: "center",
          gap: 8,
        }}>
          <span style={{ color: "#f97316" }}>◆</span> {line.text}
        </div>
      );

    default:
      return null;
  }
}

export default function CryptoFlowVisualizer() {
  const [page, setPage] = useState(0);
  const [animating, setAnimating] = useState(false);
  const [visibleLines, setVisibleLines] = useState(0);

  const currentPage = PAGES[page];

  useEffect(() => {
    setVisibleLines(0);
    const total = currentPage.lines.length;
    let count = 0;
    const timer = setInterval(() => {
      count++;
      setVisibleLines(count);
      if (count >= total) clearInterval(timer);
    }, 40);
    return () => clearInterval(timer);
  }, [page]);

  const goTo = useCallback((dir) => {
    if (animating) return;
    const next = page + dir;
    if (next < 0 || next >= PAGES.length) return;
    setAnimating(true);
    setTimeout(() => {
      setPage(next);
      setAnimating(false);
    }, 150);
  }, [page, animating]);

  useEffect(() => {
    const handler = (e) => {
      if (e.key === "ArrowRight" || e.key === "ArrowDown") goTo(1);
      if (e.key === "ArrowLeft" || e.key === "ArrowUp") goTo(-1);
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [goTo]);

  return (
    <div style={{
      minHeight: "100vh",
      background: "#0a0e17",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      padding: 24,
      fontFamily: "'Fira Code', 'Cascadia Code', monospace",
    }}>
      {/* Scanline overlay */}
      <div style={{
        position: "fixed",
        inset: 0,
        background: "repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,0,0,0.03) 2px, rgba(0,0,0,0.03) 4px)",
        pointerEvents: "none",
        zIndex: 100,
      }} />

      <div style={{
        width: "100%",
        maxWidth: 740,
        background: "#0f1729",
        borderRadius: 12,
        border: "1px solid #1e293b",
        boxShadow: "0 0 60px rgba(34,211,238,0.06), 0 0 120px rgba(0,0,0,0.5)",
        overflow: "hidden",
      }}>
        {/* Title bar */}
        <div style={{
          background: "#1e293b",
          padding: "10px 16px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          borderBottom: "1px solid #334155",
        }}>
          <div style={{ display: "flex", gap: 8 }}>
            <div style={{ width: 12, height: 12, borderRadius: "50%", background: "#ef4444" }} />
            <div style={{ width: 12, height: 12, borderRadius: "50%", background: "#eab308" }} />
            <div style={{ width: 12, height: 12, borderRadius: "50%", background: "#22c55e" }} />
          </div>
          <div style={{
            color: "#64748b",
            fontSize: 12,
            letterSpacing: 2,
          }}>
            BRC-100 · ENCRYPTED MESSAGING
          </div>
          <div style={{ width: 52 }} />
        </div>

        {/* Page tabs */}
        <div style={{
          display: "flex",
          gap: 0,
          background: "#0c1322",
          borderBottom: "1px solid #1e293b",
          overflowX: "auto",
        }}>
          {PAGES.map((p, i) => {
            const isAlice = p.id.startsWith("alice");
            const isBob = p.id.startsWith("bob");
            const active = i === page;
            const accentColor = isBob ? "#fb923c" : isAlice ? "#22d3ee" : "#94a3b8";
            return (
              <button
                key={p.id}
                onClick={() => { setPage(i); }}
                style={{
                  background: active ? "#0f1729" : "transparent",
                  border: "none",
                  borderBottom: active ? `2px solid ${accentColor}` : "2px solid transparent",
                  color: active ? accentColor : "#475569",
                  padding: "8px 14px",
                  fontSize: 10,
                  fontFamily: "'Fira Code', monospace",
                  letterSpacing: 1.5,
                  cursor: "pointer",
                  whiteSpace: "nowrap",
                  transition: "all 0.2s",
                }}
              >
                {p.label}
              </button>
            );
          })}
        </div>

        {/* Content */}
        <div style={{
          padding: "20px 24px 16px",
          minHeight: 420,
          opacity: animating ? 0.3 : 1,
          transition: "opacity 0.15s",
        }}>
          {currentPage.lines.map((line, idx) => (
            <div
              key={`${page}-${idx}`}
              style={{
                opacity: idx < visibleLines ? 1 : 0,
                transform: idx < visibleLines ? "translateY(0)" : "translateY(6px)",
                transition: "opacity 0.2s, transform 0.2s",
              }}
            >
              {renderLine(line, idx)}
            </div>
          ))}
        </div>

        {/* Footer nav */}
        <div style={{
          borderTop: "1px solid #1e293b",
          padding: "12px 24px",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}>
          <button
            onClick={() => goTo(-1)}
            disabled={page === 0}
            style={{
              background: page === 0 ? "#1e293b" : "#164e63",
              border: "none",
              color: page === 0 ? "#334155" : "#67e8f9",
              padding: "6px 20px",
              borderRadius: 6,
              fontFamily: "'Fira Code', monospace",
              fontSize: 12,
              cursor: page === 0 ? "default" : "pointer",
              letterSpacing: 1,
            }}
          >
            ◀ PREV
          </button>

          {/* Progress dots */}
          <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
            {PAGES.map((p, i) => {
              const isBob = p.id.startsWith("bob");
              const dotColor = i === page
                ? (isBob ? "#fb923c" : "#22d3ee")
                : "#334155";
              return (
                <div
                  key={i}
                  onClick={() => setPage(i)}
                  style={{
                    width: i === page ? 18 : 8,
                    height: 8,
                    borderRadius: 4,
                    background: dotColor,
                    cursor: "pointer",
                    transition: "all 0.3s",
                  }}
                />
              );
            })}
          </div>

          <button
            onClick={() => goTo(1)}
            disabled={page === PAGES.length - 1}
            style={{
              background: page === PAGES.length - 1 ? "#1e293b" : "#164e63",
              border: "none",
              color: page === PAGES.length - 1 ? "#334155" : "#67e8f9",
              padding: "6px 20px",
              borderRadius: 6,
              fontFamily: "'Fira Code', monospace",
              fontSize: 12,
              cursor: page === PAGES.length - 1 ? "default" : "pointer",
              letterSpacing: 1,
            }}
          >
            NEXT ▶
          </button>
        </div>
      </div>
    </div>
  );
}
