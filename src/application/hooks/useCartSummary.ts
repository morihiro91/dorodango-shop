import { useCart } from "../../context/CartContext";
import { getPaymentFee, findPaymentMethod } from "../../data/paymentMethods";
import { couponRepository, comboDealRepository } from "../../adapters/repositories";
import type { Money } from "../../domain/money";
import type { AppliedCoupons } from "../../domain/discount";
import {
  calcComboDiscount,
  comboDiscountLabel,
  calcCouponDiscount,
  grandTotal,
} from "../../domain/discount";

export const useCartSummary = (
  selectedPayment: string,
  appliedCoupons: AppliedCoupons
) => {
  const { cart, totalPrice } = useCart();
  const deals = comboDealRepository.findAll();

  const subtotal: Money = totalPrice;
  const fee = getPaymentFee(selectedPayment);
  const combo = calcComboDiscount(cart, deals);
  const comboLabel = comboDiscountLabel(cart, deals);
  const couponDiscount = calcCouponDiscount(
    appliedCoupons, subtotal, fee, couponRepository.findByCode
  );
  const total = grandTotal(subtotal, fee, couponDiscount, combo);
  const paymentMethodName = findPaymentMethod(selectedPayment)?.name ?? "不明";

  return {
    cart,
    subtotal,
    fee,
    comboDiscount: combo,
    comboLabel,
    couponDiscount,
    grandTotal: total,
    paymentMethodName,
  };
};
