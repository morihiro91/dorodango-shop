export type PaymentMethod = {
  id: string;
  name: string;
  description: string;
  icon: string;
  fee: number;
};

const paymentMethods: PaymentMethod[] = [
  {
    id: "credit_card",
    name: "クレジットカード",
    description: "VISA / Mastercard / JCB / American Express",
    icon: "💳",
    fee: 0,
  },
  {
    id: "convenience",
    name: "コンビニ払い",
    description: "セブンイレブン / ローソン / ファミリーマート",
    icon: "🏪",
    fee: 220,
  },
  {
    id: "bank_transfer",
    name: "銀行振込",
    description: "指定の口座にお振込みください（振込手数料はお客様負担）",
    icon: "🏦",
    fee: 440,
  },
  {
    id: "cash_on_delivery",
    name: "代金引換",
    description: "商品お届け時にお支払い",
    icon: "📦",
    fee: 330,
  },
];

export const findPaymentMethod = (id: string): PaymentMethod | undefined =>
  paymentMethods.find((m) => m.id === id);

export const getPaymentFee = (id: string): number =>
  findPaymentMethod(id)?.fee ?? 0;

export default paymentMethods;
