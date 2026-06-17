// Faithful port of ui-design/design_handoff_omnipublisher/PhonePreview.dc.html
import { useEffect, useState } from "react";

function MediaSlot({ item, aspect, bg }) {
  if (item?.type === "video") {
    return (
      <video
        src={item.url}
        controls
        playsInline
        preload="metadata"
        style={{ width: "100%", aspectRatio: aspect, objectFit: "cover", display: "block", background: "#000" }}
      />
    );
  }
  if (item?.url) {
    return (
      <img
        src={item.url}
        alt=""
        style={{ width: "100%", aspectRatio: aspect, objectFit: "cover", display: "block" }}
      />
    );
  }
  return (
    <div
      style={{
        width: "100%",
        aspectRatio: aspect,
        background: bg,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <span style={{ fontFamily: "'IBM Plex Mono',monospace", fontSize: 10, letterSpacing: 1.5, color: "#3a3a3a" }}>
        YOUR IMAGE
      </span>
    </div>
  );
}

const stripeBg =
  "repeating-linear-gradient(45deg,#0e0e0e,#0e0e0e 11px,#141414 11px,#141414 22px)";
const liStripeBg =
  "repeating-linear-gradient(45deg,#15191d,#15191d 11px,#1a1f24 11px,#1a1f24 22px)";

// Swipeable Instagram-style carousel: shows one item at a time with arrows,
// dot indicators, and an "n/total" counter when there is more than one item.
function InstagramCarousel({ items, aspect, bg }) {
  const [index, setIndex] = useState(0);
  const count = items.length;
  const safeIndex = count > 0 ? Math.min(index, count - 1) : 0;

  useEffect(() => {
    if (index > count - 1) setIndex(Math.max(0, count - 1));
  }, [count, index]);

  const go = (dir) => setIndex((i) => (i + dir + count) % count);

  return (
    <div style={{ position: "relative", width: "100%", background: "#000" }}>
      <MediaSlot item={items[safeIndex]} aspect={aspect} bg={bg} />

      {count > 1 && (
        <>
          <span
            style={{
              position: "absolute",
              top: 8,
              right: 8,
              background: "rgba(0,0,0,0.6)",
              color: "#fff",
              fontSize: 11,
              fontWeight: 600,
              padding: "2px 8px",
              borderRadius: 11,
            }}
          >
            {safeIndex + 1}/{count}
          </span>

          <CarouselArrow side="left" onClick={() => go(-1)} />
          <CarouselArrow side="right" onClick={() => go(1)} />

          <div
            style={{
              position: "absolute",
              bottom: 8,
              left: 0,
              right: 0,
              display: "flex",
              justifyContent: "center",
              gap: 5,
            }}
          >
            {items.map((_, i) => (
              <span
                key={i}
                style={{
                  width: 6,
                  height: 6,
                  borderRadius: "50%",
                  background: i === safeIndex ? "#fff" : "rgba(255,255,255,0.45)",
                  transition: "background 0.2s",
                }}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}

function CarouselArrow({ side, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      style={{
        position: "absolute",
        top: "50%",
        [side]: 8,
        transform: "translateY(-50%)",
        width: 26,
        height: 26,
        borderRadius: "50%",
        border: "none",
        background: "rgba(0,0,0,0.45)",
        color: "#fff",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        cursor: "pointer",
        padding: 0,
      }}
    >
      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <polyline points={side === "left" ? "15 18 9 12 15 6" : "9 18 15 12 9 6"} />
      </svg>
    </button>
  );
}

function InstagramScreen({ text, mediaItems }) {
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        flex: 1,
        overflowY: "auto",
        background: "#000",
        color: "#fff",
        paddingTop: 30,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "11px 12px", borderBottom: "1px solid #1c1c1c" }}>
        <div
          style={{
            width: 30,
            height: 30,
            borderRadius: "50%",
            padding: 2,
            background: "conic-gradient(from 30deg,#f09433,#dc2743,#bc1888,#f09433)",
            flexShrink: 0,
          }}
        >
          <div style={{ width: "100%", height: "100%", borderRadius: "50%", background: "#000" }} />
        </div>
        <span style={{ fontWeight: 600, fontSize: 13 }}>your_company</span>
        <span style={{ marginLeft: "auto", fontWeight: 700, letterSpacing: 1.5, fontSize: 15 }}>···</span>
      </div>
      <InstagramCarousel items={mediaItems} aspect="1/1" bg={stripeBg} />
      <div style={{ display: "flex", alignItems: "center", gap: 15, padding: "11px 12px 5px" }}>
        <HeartIcon />
        <CommentIcon />
        <SendIcon />
        <BookmarkIcon style={{ marginLeft: "auto" }} />
      </div>
      <div style={{ padding: "0 12px", fontWeight: 600, fontSize: 13 }}>142 likes</div>
      <div style={{ padding: "5px 12px 18px", fontSize: 13, lineHeight: 1.5, direction: "rtl", textAlign: "right" }}>
        <span style={{ fontWeight: 600 }}>your_company</span>
        <span style={{ whiteSpace: "pre-wrap" }}> {text}</span>
      </div>
    </div>
  );
}

function TwitterScreen({ text, mediaItems }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", flex: 1, overflowY: "auto", background: "#000", color: "#e7e9ea", paddingTop: 30 }}>
      <div style={{ padding: "11px 14px", borderBottom: "1px solid #1c1c1c", fontWeight: 700, fontSize: 14 }}>Post</div>
      <div style={{ display: "flex", gap: 11, padding: "13px 14px" }}>
        <div style={{ width: 38, height: 38, borderRadius: "50%", background: "#2f3336", flexShrink: 0 }} />
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 14, lineHeight: 1.3 }}>
            <span style={{ fontWeight: 700 }}>Your Company</span>{" "}
            <span style={{ color: "#71767b" }}>@tech_company · 1m</span>
          </div>
          <div style={{ whiteSpace: "pre-wrap", direction: "rtl", textAlign: "right", fontSize: 14, lineHeight: 1.5, margin: "6px 0 12px" }}>
            {text}
          </div>
          <div style={{ borderRadius: 16, overflow: "hidden", border: "1px solid #2f3336" }}>
            <MediaSlot item={mediaItems[0]} aspect="16/10" bg={stripeBg} />
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", marginTop: 13, color: "#71767b", paddingLeft: 4 }}>
            <CommentIcon size={18} />
            <RepostIcon size={18} />
            <HeartIcon size={18} />
            <SendIcon size={18} />
          </div>
        </div>
      </div>
    </div>
  );
}

function LinkedInScreen({ text, mediaItems }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", flex: 1, overflowY: "auto", background: "#1b1f23", color: "#e9e9e9", paddingTop: 30 }}>
      <div style={{ display: "flex", gap: 11, padding: "13px 14px 10px" }}>
        <div style={{ width: 42, height: 42, borderRadius: 7, background: "#3a4a5a", flexShrink: 0 }} />
        <div>
          <div style={{ fontWeight: 700, fontSize: 14 }}>Your Company</div>
          <div style={{ color: "#9aa3ab", fontSize: 11, lineHeight: 1.45 }}>
            Software Solutions Provider
            <br />
            1m · Public
          </div>
        </div>
      </div>
      <div style={{ whiteSpace: "pre-wrap", direction: "rtl", textAlign: "right", fontSize: 13, lineHeight: 1.55, padding: "2px 14px 12px" }}>
        {text}
      </div>
      <MediaSlot item={mediaItems[0]} aspect="16/9" bg={liStripeBg} />
      <div style={{ padding: "9px 14px", fontSize: 11, color: "#9aa3ab", borderBottom: "1px solid #2a2f34" }}>
        42 reactions · 5 comments
      </div>
      <div style={{ display: "flex", justifyContent: "space-around", padding: "8px 0", color: "#aeb4ba", fontSize: 12, fontWeight: 600 }}>
        <span style={{ display: "flex", alignItems: "center", gap: 5 }}>
          <LikeIcon /> Like
        </span>
        <span style={{ display: "flex", alignItems: "center", gap: 5 }}>
          <CommentIcon size={16} /> Comment
        </span>
        <span style={{ display: "flex", alignItems: "center", gap: 5 }}>
          <RepostIcon size={16} /> Repost
        </span>
        <span style={{ display: "flex", alignItems: "center", gap: 5 }}>
          <SendIcon size={16} /> Send
        </span>
      </div>
    </div>
  );
}

function HeartIcon({ size = 22, style }) {
  return (
    <svg style={style} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.8l-1-1.2a5.5 5.5 0 1 0-7.8 7.8l1 1L12 21l7.8-7.6 1-1a5.5 5.5 0 0 0 0-7.8z" />
    </svg>
  );
}
function CommentIcon({ size = 22 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 11.5a8.4 8.4 0 0 1-9 8.4 9 9 0 0 1-4-1L3 20l1.1-4A8.4 8.4 0 1 1 21 11.5z" />
    </svg>
  );
}
function SendIcon({ size = 22 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <line x1="22" y1="2" x2="11" y2="13" />
      <polygon points="22 2 15 22 11 13 2 9 22 2" />
    </svg>
  );
}
function BookmarkIcon({ style }) {
  return (
    <svg style={style} width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
    </svg>
  );
}
function RepostIcon({ size = 22 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="17 1 21 5 17 9" />
      <path d="M3 11V9a4 4 0 0 1 4-4h14" />
      <polyline points="7 23 3 19 7 15" />
      <path d="M21 13v2a4 4 0 0 1-4 4H3" />
    </svg>
  );
}
function LikeIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <path d="M7 10v11M2 12v7a2 2 0 0 0 2 2h13a2 2 0 0 0 2-1.7l1.2-7A2 2 0 0 0 19.2 11H14V5a2 2 0 0 0-2-2l-4 7z" />
    </svg>
  );
}

export default function PhonePreview({ platform, text, mediaItems = [] }) {
  return (
    <div
      className="phone-preview-wrap"
      style={{
        width: 300,
        height: 600,
        background: "#000",
        border: "9px solid #16161c",
        borderRadius: 40,
        position: "relative",
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
        boxShadow: "0 30px 60px -22px rgba(0,0,0,0.75), inset 0 0 0 1.5px #2a2a34",
        direction: "ltr",
        fontFamily: "'IBM Plex Sans Hebrew', sans-serif",
      }}
    >
      <div
        style={{
          position: "absolute",
          top: 0,
          left: "50%",
          transform: "translateX(-50%)",
          width: 104,
          height: 21,
          background: "#16161c",
          borderRadius: "0 0 14px 14px",
          zIndex: 20,
        }}
      />
      {platform === "instagram" && <InstagramScreen text={text} mediaItems={mediaItems} />}
      {platform === "twitter" && <TwitterScreen text={text} mediaItems={mediaItems} />}
      {platform === "linkedin" && <LinkedInScreen text={text} mediaItems={mediaItems} />}
    </div>
  );
}
