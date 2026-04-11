import React from "react";
import * as M from "../domain/money";
import paymentMethods from "../data/paymentMethods";

type Props = {
  selectedId: string;
  onSelect: (id: string) => void;
};

const PaymentMethodSelector: React.FC<Props> = ({ selectedId, onSelect }) => (
  <div style={{ marginBottom: "30px" }}>
    {paymentMethods.map((method) => {
      const isSelected = selectedId === method.id;
      return (
        <div
          key={method.id}
          onClick={() => onSelect(method.id)}
          style={{
            padding: "20px",
            marginBottom: "10px",
            border: isSelected
              ? "2px solid var(--color-primary)"
              : "1px solid var(--color-border)",
            borderRadius: "var(--radius-md)",
            backgroundColor: isSelected ? "var(--color-primary-bg)" : "var(--color-bg-card)",
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            gap: "15px",
            transition: "all var(--transition-normal)",
            boxShadow: "var(--shadow-sm)",
          }}
        >
          <span style={{ fontSize: "30px" }}>{method.icon}</span>
          <div style={{ flex: 1 }}>
            <h3 style={{ margin: "0 0 5px 0" }}>{method.name}</h3>
            <p style={{ margin: 0, color: "var(--color-text-secondary)", fontSize: "14px" }}>
              {method.description}
            </p>
            <p
              style={{
                margin: "4px 0 0 0",
                fontSize: "13px",
                fontWeight: "bold",
                color: M.isPositive(method.fee) ? "var(--color-text-muted)" : "var(--color-success)",
              }}
            >
              {M.isPositive(method.fee) ? `手数料: ${M.format(method.fee)}` : "手数料: 無料"}
            </p>
          </div>
          <div
            style={{
              width: "24px",
              height: "24px",
              borderRadius: "50%",
              border: isSelected
                ? "2px solid var(--color-primary)"
                : "2px solid var(--color-border)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              transition: "all var(--transition-fast)",
            }}
          >
            {isSelected && (
              <div
                style={{
                  width: "14px",
                  height: "14px",
                  borderRadius: "50%",
                  backgroundColor: "var(--color-primary)",
                }}
              />
            )}
          </div>
        </div>
      );
    })}
  </div>
);

export default PaymentMethodSelector;
