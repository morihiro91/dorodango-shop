import { useCart } from "../../context/CartContext";
import { getPaymentFee } from "../../data/paymentMethods";
import type { AppliedCoupon } from "../../domain/models";
import {
  getComboDiscount,
  getComboDiscountLabel,
  getCouponDiscount,
  getGrandTotal,
} from "../../domain/services";

export const useCartSummary = (
  selectedPayment: string,
  appliedCoupons: AppliedCoupon[]
) => {
  const { cartItems, getTotalPrice } = useCart();

  const subtotal = getTotalPrice();
  const fee = getPaymentFee(selectedPayment);
  const comboDiscount = getComboDiscount(cartItems);
  const comboLabel = getComboDiscountLabel(cartItems);
  const couponDiscount = getCouponDiscount(appliedCoupons, subtotal, fee);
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
