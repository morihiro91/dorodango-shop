import React, { useState, useEffect } from "react";

const slotAnimationStyles = `
  @keyframes lunchtime-rainbow {
    0% { background-position: 0% 50%; }
    50% { background-position: 100% 50%; }
    100% { background-position: 0% 50%; }
  }
  @keyframes lunchtime-flash {
    0% { opacity: 1; }
    25% { opacity: 0.4; }
    50% { opacity: 1; }
    75% { opacity: 0.6; }
    100% { opacity: 1; }
  }
  @keyframes lunchtime-bounce {
    0%, 100% { transform: translateY(0px); }
    25% { transform: translateY(-8px); }
    50% { transform: translateY(0px); }
    75% { transform: translateY(-4px); }
  }
  @keyframes lunchtime-glow {
    0% { box-shadow: 0 0 10px #ff0000, 0 0 20px #ff6600; }
    25% { box-shadow: 0 0 15px #ffff00, 0 0 30px #ff9900; }
    50% { box-shadow: 0 0 20px #00ff00, 0 0 40px #00ffff; }
    75% { box-shadow: 0 0 15px #0066ff, 0 0 30px #ff00ff; }
    100% { box-shadow: 0 0 10px #ff0000, 0 0 20px #ff6600; }
  }
  @keyframes lunchtime-shake {
    0%, 100% { transform: translateX(0); }
    10% { transform: translateX(-3px) rotate(-1deg); }
    20% { transform: translateX(3px) rotate(1deg); }
    30% { transform: translateX(-3px) rotate(-1deg); }
    40% { transform: translateX(3px) rotate(1deg); }
    50% { transform: translateX(-2px); }
    60% { transform: translateX(2px); }
    70% { transform: translateX(-1px); }
    80% { transform: translateX(1px); }
    90% { transform: translateX(0); }
  }
  @keyframes lunchtime-scale-pulse {
    0%, 100% { transform: scale(1); }
    50% { transform: scale(1.05); }
  }
  @keyframes lunchtime-digit-glow {
    0%, 100% { text-shadow: 0 0 10px #fff, 0 0 20px #ff0, 0 0 30px #ff0, 0 0 40px #ff6600; }
    50% { text-shadow: 0 0 20px #fff, 0 0 40px #ff0, 0 0 60px #ff0, 0 0 80px #ff0000; }
  }
  @keyframes lunchtime-star-spin {
    0% { transform: rotate(0deg) scale(1); }
    50% { transform: rotate(180deg) scale(1.3); }
    100% { transform: rotate(360deg) scale(1); }
  }
`;

const sparkles = [
  { emoji: "✨", top: "5px", left: "15px", size: "20px", duration: "1.5s" },
  { emoji: "🌟", top: "10px", right: "20px", size: "18px", duration: "2s" },
  { emoji: "⭐", bottom: "8px", left: "40px", size: "16px", duration: "1.8s" },
  { emoji: "💫", bottom: "5px", right: "50px", size: "22px", duration: "1.2s" },
  { emoji: "✨", top: "50%", left: "5px", size: "14px", duration: "2.5s" },
  { emoji: "🎰", top: "30%", right: "5px", size: "14px", duration: "1.7s" },
];

const LunchtimeSlotBanner: React.FC = () => {
  const [isLunchTime, setIsLunchTime] = useState(false);
  const [slotSpinning, setSlotSpinning] = useState(true);
  const [slotDigits, setSlotDigits] = useState(["?", "?", "?", "?"]);

  useEffect(() => {
    const checkLunchTime = () => {
      const hour = new Date().getHours();
      setIsLunchTime(hour >= 12 && hour < 16);
    };
    checkLunchTime();
    const intervalId = setInterval(checkLunchTime, 60000);
    return () => clearInterval(intervalId);
  }, []);

  useEffect(() => {
    if (!isLunchTime) {
      setSlotSpinning(false);
      setSlotDigits(["?", "?", "?", "?"]);
      return;
    }

    setSlotSpinning(true);

    const spinInterval = setInterval(() => {
      setSlotDigits(
        Array.from({ length: 4 }, () => String(Math.floor(Math.random() * 10)))
      );
    }, 50);

    const stop1 = setTimeout(() => setSlotDigits((p) => ["7", p[1], p[2], p[3]]), 800);
    const stop2 = setTimeout(() => setSlotDigits((p) => ["7", "7", p[2], p[3]]), 1400);
    const stop3 = setTimeout(() => setSlotDigits((p) => ["7", "7", "7", p[3]]), 2000);
    const stop4 = setTimeout(() => {
      clearInterval(spinInterval);
      setSlotDigits(["7", "7", "7", "7"]);
      setSlotSpinning(false);
    }, 2800);

    return () => {
      clearInterval(spinInterval);
      [stop1, stop2, stop3, stop4].forEach(clearTimeout);
    };
  }, [isLunchTime]);

  if (!isLunchTime) return null;

  const allSevens = !slotSpinning && slotDigits.every((d) => d === "7");

  return (
    <>
      <style>{slotAnimationStyles}</style>
      <div
        style={{
          marginBottom: "25px",
          padding: "20px",
          borderRadius: "12px",
          background: "linear-gradient(270deg, #ff0000, #ff6600, #ffcc00, #33cc33, #0099ff, #6633ff, #ff0066, #ff0000)",
          backgroundSize: "600% 600%",
          animation: "lunchtime-rainbow 3s ease infinite, lunchtime-glow 2s ease infinite, lunchtime-scale-pulse 2s ease infinite",
          position: "relative" as const,
          overflow: "hidden",
        }}
      >
        {sparkles.map((star, i) => (
          <div
            key={i}
            style={{
              position: "absolute" as const,
              top: (star as any).top,
              left: (star as any).left,
              right: (star as any).right,
              bottom: (star as any).bottom,
              fontSize: star.size,
              animation: `lunchtime-star-spin ${star.duration} linear infinite`,
            }}
          >
            {star.emoji}
          </div>
        ))}

        <div style={{ textAlign: "center", animation: "lunchtime-shake 0.8s ease infinite" }}>
          <div style={{ fontSize: "14px", color: "#fff", fontWeight: "bold", textShadow: "2px 2px 4px rgba(0,0,0,0.8)", letterSpacing: "4px", marginBottom: "5px", animation: "lunchtime-flash 0.5s ease infinite" }}>
            🔥🔥🔥 激アツタイム突入 🔥🔥🔥
          </div>
          <div style={{ fontSize: "12px", color: "#ffff00", fontWeight: "bold", textShadow: "1px 1px 3px rgba(0,0,0,0.8)", marginBottom: "10px" }}>
            ⏰ ランチタイム限定（12:00〜16:00）⏰
          </div>
        </div>

        <div style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: "8px", marginBottom: "10px" }}>
          {slotDigits.map((digit, index) => {
            const isStopped = digit === "7";
            return (
              <div
                key={index}
                style={{
                  width: "60px", height: "70px",
                  backgroundColor: isStopped ? "#1a0000" : "#222",
                  border: isStopped ? "3px solid #ffd700" : "3px solid #555",
                  borderRadius: "var(--radius-md)",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontSize: "40px", fontWeight: "bold",
                  color: isStopped ? "#ff0000" : "#aaa",
                  fontFamily: "monospace",
                  textShadow: isStopped ? "0 0 10px #ff0, 0 0 20px #ff6600, 0 0 30px #ff0000" : "none",
                  animation: isStopped ? "lunchtime-digit-glow 1s ease infinite" : "none",
                  transition: "all 0.3s ease",
                }}
              >
                {digit || "?"}
              </div>
            );
          })}
        </div>

        {allSevens && (
          <div style={{ textAlign: "center", animation: "lunchtime-bounce 0.6s ease infinite" }}>
            <div style={{ fontSize: "22px", fontWeight: "bold", color: "#fff", textShadow: "0 0 10px #ff0, 0 0 20px #ff0, 0 0 30px #ff6600, 0 0 40px #ff0000, 3px 3px 0px #000", marginBottom: "6px", letterSpacing: "3px", animation: "lunchtime-flash 0.3s ease infinite" }}>
              🎉 大当たり！！！ 🎉
            </div>
            <div style={{ fontSize: "15px", color: "#ffff00", fontWeight: "bold", textShadow: "2px 2px 4px rgba(0,0,0,0.9)", lineHeight: "1.6" }}>
              クーポンコード「
              <span style={{ fontSize: "20px", color: "#ff0", letterSpacing: "4px", textDecoration: "underline", animation: "lunchtime-flash 0.4s ease infinite" }}>7777</span>
              」を入力で<br />
              <span style={{ fontSize: "18px", color: "#fff", background: "rgba(255,0,0,0.7)", padding: "2px 10px", borderRadius: "4px" }}>
                💰 決済手数料が無料！！💰
              </span>
            </div>
          </div>
        )}

        {slotSpinning && (
          <div style={{ textAlign: "center", fontSize: "16px", color: "#fff", fontWeight: "bold", textShadow: "2px 2px 4px rgba(0,0,0,0.8)", animation: "lunchtime-flash 0.3s ease infinite" }}>
            リーチ...！！
          </div>
        )}
      </div>
    </>
  );
};

export default LunchtimeSlotBanner;
