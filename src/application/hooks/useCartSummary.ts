import { useCart } from "../../context/CartContext";
import { getPaymentFee, findPaymentMethod } from "../../data/paymentMethods";
import { couponRepository, comboDealRepository } from "../../adapters/repositories";
import type { AppliedCoupon } from "../../domain/discount";
import {
  calcComboDiscount,
  comboDiscountLabel,
  calcCouponDiscount,
  grandTotal,
} from "../../domain/discount";

export const useCartSummary = (
  selectedPayment: string,
  appliedCoupons: AppliedCoupon[]
) => {
  const { cartItems, totalPrice } = useCart();
  const deals = comboDealRepository.findAll();

  const subtotal = totalPrice;
  const fee = getPaymentFee(selectedPayment);
  const combo = calcComboDiscount(cartItems, deals);
  const comboLabel = comboDiscountLabel(cartItems, deals);
  const couponDiscount = calcCouponDiscount(
    appliedCoupons, subtotal, fee, couponRepository.findByCode
  );
  const total = grandTotal(subtotal, fee, couponDiscount, combo);
  const paymentMethodName = findPaymentMethod(selectedPayment)?.name ?? "不明";

  return {
    cartItems,
    subtotal,
    fee,
    comboDiscount: combo,
    comboLabel,
    couponDiscount,
    grandTotal: total,
    paymentMethodName,
  };
};
