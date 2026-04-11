import React from "react";

type Props = {
  count: number;
};

const ViewerBadge: React.FC<Props> = ({ count }) => {
  const level = count >= 20 ? "hot" : count >= 10 ? "warm" : "normal";
  const bgColor = {
    hot: "var(--color-error-bg)",
    warm: "var(--color-warning-bg)",
    normal: "var(--color-success-bg)",
  }[level];
  const textColor = {
    hot: "var(--color-error)",
    warm: "var(--color-warning)",
    normal: "var(--color-success)",
  }[level];

  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: "5px",
        marginBottom: "8px",
        padding: "4px 8px",
        backgroundColor: bgColor,
        borderRadius: "var(--radius-sm)",
        fontSize: "12px",
        color: textColor,
        fontWeight: "bold",
      }}
    >
      <span>👀</span>
      <span>現在 {count} 人が閲覧中</span>
      {level === "hot" && (
        <span
          style={{
            marginLeft: "4px",
            padding: "1px 6px",
            backgroundColor: "var(--color-error)",
            color: "#fff",
            borderRadius: "var(--radius-full)",
            fontSize: "10px",
          }}
        >
          人気！
        </span>
      )}
    </div>
  );
};

export default ViewerBadge;
