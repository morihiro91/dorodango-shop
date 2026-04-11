import { useCart } from "../../context/CartContext";
import { getPaymentFee, findPaymentMethod } from "../../data/paymentMethods";
import { findCouponByCode } from "../../data/coupons";
import comboDeals from "../../data/comboDeals";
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

  const sub = totalPrice;
  const fee = getPaymentFee(selectedPayment);
  const combo = calcComboDiscount(cartItems, comboDeals);
  const comboLabel = comboDiscountLabel(cartItems, comboDeals);
  const couponDiscount = calcCouponDiscount(appliedCoupons, sub, fee, findCouponByCode);
  const total = grandTotal(sub, fee, couponDiscount, combo);
  const paymentMethodName = findPaymentMethod(selectedPayment)?.name ?? "不明";

  return {
    cartItems,
    subtotal: sub,
    fee,
    comboDiscount: combo,
    comboLabel,
    couponDiscount,
    grandTotal: total,
    paymentMethodName,
  };
};
