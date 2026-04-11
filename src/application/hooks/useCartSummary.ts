import { useCart } from "../../context/CartContext";
import { getPaymentFee } from "../../data/paymentMethods";
import { findCouponByCode } from "../../data/coupons";
import comboDeals from "../../data/comboDeals";
import type { AppliedCoupon } from "../../domain/discount";
import {
  getComboDiscount,
  getComboDiscountLabel,
  getCouponDiscount,
  getGrandTotal,
} from "../../domain/discount";

export const useCartSummary = (
  selectedPayment: string,
  appliedCoupons: AppliedCoupon[]
) => {
  const { cartItems, getTotalPrice } = useCart();

  const subtotal = getTotalPrice();
  const fee = getPaymentFee(selectedPayment);
  const comboDiscount = getComboDiscount(cartItems, comboDeals);
  const comboLabel = getComboDiscountLabel(cartItems, comboDeals);
  const couponDiscount = getCouponDiscount(appliedCoupons, subtotal, fee, findCouponByCode);
  const grandTotal = getGrandTotal(subtotal, fee, couponDiscount, comboDiscount);

  return {
    cartItems,
    subtotal,
    fee,
    comboDiscount,
    comboLabel,
    couponDiscount,
    grandTotal,
  };
};
