// ====================================
// 決済方法選択ページ
// 決済方法を選んで注文を確定する
// 実際の決済処理は行わない（デモ用）
// ====================================

import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";

// 決済方法選択ページのコンポーネント
const Payment: React.FC = () => {
  // ページ遷移用のフック
  const navigate = useNavigate();

  // カートの情報を取得する
  const { cartItems, getTotalPrice, clearCart } = useCart();

  // 現在ランチタイムかどうかを管理するstate
  const [isLunchTime, setIsLunchTime] = useState<boolean>(false);

  // ランチタイムバナーのスロット演出用state
  // スロットが回転中かどうか
  const [slotSpinning, setSlotSpinning] = useState<boolean>(true);
  // スロットの表示テキスト（回転中はランダムに切り替わる）
  const [slotDigits, setSlotDigits] = useState<string[]>(["?", "?", "?", "?"]);

  // ランチタイム判定を行うuseEffect
  // ページが表示されたときに現在時刻をチェックする
  // 1分ごとに再チェックして、時間帯が変わったら表示を更新する
  useEffect(() => {
    // ランチタイムかどうかを判定する関数
    const checkLunchTime = () => {
      const now = new Date();
      const currentHour = now.getHours();
      // 12時〜15時台（16:00未満）がランチタイム
      const lunchTime = currentHour >= 12 && currentHour < 16;
      setIsLunchTime(lunchTime);
    };

    // 初回チェック
    checkLunchTime();

    // 1分ごとにチェックする（時間帯の境目に対応するため）
    const intervalId = setInterval(checkLunchTime, 60000);

    // クリーンアップ（コンポーネントがアンマウントされたらインターバルを解除する）
    return () => {
      clearInterval(intervalId);
    };
  }, []);

  // ランチタイムの場合、スロット演出を行うuseEffect
  // 7を4つ揃えるパチンコ風の演出
  useEffect(() => {
    // ランチタイムでない場合は何もしない（フォールバック）
    if (!isLunchTime) {
      setSlotSpinning(false);
      setSlotDigits(["?", "?", "?", "?"]);
      return;
    }

    // スロット回転を開始する
    setSlotSpinning(true);

    // ランダムな数字を高速で切り替える（回転中の演出）
    // 50ミリ秒ごとに数字をランダムに変える
    const spinInterval = setInterval(() => {
      const randomDigits = [
        String(Math.floor(Math.random() * 10)),
        String(Math.floor(Math.random() * 10)),
        String(Math.floor(Math.random() * 10)),
        String(Math.floor(Math.random() * 10)),
      ];
      setSlotDigits(randomDigits);
    }, 50);

    // 1つ目のリールを止める（0.8秒後）
    const stop1 = setTimeout(() => {
      setSlotDigits((prev) => ["7", prev[1], prev[2], prev[3]]);
    }, 800);

    // 2つ目のリールを止める（1.4秒後）
    const stop2 = setTimeout(() => {
      setSlotDigits((prev) => ["7", "7", prev[2], prev[3]]);
    }, 1400);

    // 3つ目のリールを止める（2.0秒後）
    const stop3 = setTimeout(() => {
      setSlotDigits((prev) => ["7", "7", "7", prev[3]]);
    }, 2000);

    // 4つ目のリールを止める（2.8秒後）→ 全部揃った！
    const stop4 = setTimeout(() => {
      clearInterval(spinInterval);
      setSlotDigits(["7", "7", "7", "7"]);
      setSlotSpinning(false);
    }, 2800);

    // クリーンアップ
    return () => {
      clearInterval(spinInterval);
      clearTimeout(stop1);
      clearTimeout(stop2);
      clearTimeout(stop3);
      clearTimeout(stop4);
    };
  }, [isLunchTime]);

  // 選択された決済方法を管理するstate
  // 初期値は空文字（未選択の状態）
  const [selectedPayment, setSelectedPayment] = useState<string>("");

  // 注文確定済みかどうかを管理するstate（フォールバック用に残しておく）
  const [isOrderCompleted, setIsOrderCompleted] = useState<boolean>(false);

  // クーポンコードの入力値を管理するstate
  const [couponCode, setCouponCode] = useState<string>("");

  // 適用済みのクーポン情報を管理するstate
  // 複数のクーポンを同時に適用できるように配列で管理する
  const [appliedCoupons, setAppliedCoupons] = useState<{
    code: string;
    type: string; // "fixed"（固定値引き） or "free"（無料） or "percent"（割引率）
    label: string; // 表示用のラベル
  }[]>([]);

  // クーポンのエラーメッセージを管理するstate
  const [couponError, setCouponError] = useState<string>("");

  // クーポンの適用成功メッセージを管理するstate
  const [couponSuccess, setCouponSuccess] = useState<string>("");

  // 決済方法の選択肢リスト
  // 各決済方法にはIDと名前と説明文とアイコンと手数料がある
  const paymentMethods = [
    {
      id: "credit_card",
      name: "クレジットカード",
      description: "VISA / Mastercard / JCB / American Express",
      icon: "💳",
      fee: 0, // クレジットカードは手数料なし
    },
    {
      id: "convenience",
      name: "コンビニ払い",
      description: "セブンイレブン / ローソン / ファミリーマート",
      icon: "🏪",
      fee: 220, // コンビニ払いの手数料は220円
    },
    {
      id: "bank_transfer",
      name: "銀行振込",
      description: "指定の口座にお振込みください（振込手数料はお客様負担）",
      icon: "🏦",
      fee: 440, // 銀行振込の手数料は440円
    },
    {
      id: "cash_on_delivery",
      name: "代金引換",
      description: "商品お届け時にお支払い",
      icon: "📦",
      fee: 330, // 代金引換の手数料は330円
    },
  ];

  // クーポンコードを適用するハンドラー
  const handleApplyCoupon = () => {
    // 入力値が空の場合は何もしない（フォールバック）
    if (!couponCode || couponCode.trim() === "") {
      setCouponError("クーポンコードを入力してください。");
      setCouponSuccess("");
      return;
    }

    // 入力されたクーポンコードをトリムする
    const trimmedCode = couponCode.trim();

    // クーポンコードを判定する
    // 0000: 100円引き
    // 1111: 無料になる
    // 2222: 10%OFF
    // ※この3つは併用不可（どれか1つしか使えない）
    // 3333: デニムジーンズ1000円引き（1つにつき1枚、複数枚使用可能）
    // 5555: 小物・アクセサリー対象 2,400円以上購入で400円OFF（対象: トートバッグ、キャップ、ネクタイ、ソックス）
    // 6666: ウェア・シューズ対象 14,000円以上購入で2,000円OFF（対象: Tシャツ、ジーンズ、スニーカー、セーター）
    // 7777: ランチタイム限定クーポン（12:00〜16:00）決済手数料が無料になる
    const exclusiveCodes = ["0000", "1111", "2222"];

    // 5555の対象商品IDリスト（小物・アクセサリー）
    // キャンバストートバッグ(4), ナイロンキャップ(6), シルクネクタイ(7), コットンソックス(8)
    const accessoryTargetIds = [4, 6, 7, 8];

    // 6666の対象商品IDリスト（ウェア・シューズ）
    // プレミアムTシャツ(1), デニムジーンズ(2), レザースニーカー(3), ウールニットセーター(5)
    const wearTargetIds = [1, 2, 3, 5];

    let newCoupon: { code: string; type: string; label: string } | null = null;

    if (trimmedCode === "0000") {
      newCoupon = {
        code: "0000",
        type: "fixed",
        label: "100円引きクーポン",
      };
    } else if (trimmedCode === "1111") {
      newCoupon = {
        code: "1111",
        type: "free",
        label: "全額無料クーポン",
      };
    } else if (trimmedCode === "2222") {
      newCoupon = {
        code: "2222",
        type: "percent",
        label: "10%OFFクーポン",
      };
    } else if (trimmedCode === "3333") {
      newCoupon = {
        code: "3333",
        type: "item_fixed",
        label: "デニムジーンズ1000円引き",
      };
    } else if (trimmedCode === "5555") {
      newCoupon = {
        code: "5555",
        type: "target_fixed_400",
        label: "小物2,400円以上で400円OFF",
      };
    } else if (trimmedCode === "6666") {
      newCoupon = {
        code: "6666",
        type: "target_fixed_2000",
        label: "ウェア14,000円以上で2,000円OFF",
      };
    } else if (trimmedCode === "7777") {
      newCoupon = {
        code: "7777",
        type: "lunchtime_fee_free",
        label: "ランチタイム限定 決済手数料無料",
      };
    }

    if (newCoupon) {
      // 併用不可クーポンのチェック
      // 今から適用しようとしているクーポンが併用不可グループに含まれている場合、
      // すでに同グループの別クーポンが適用されていたらエラーにする
      if (exclusiveCodes.includes(newCoupon.code)) {
        // すでに同じコードが適用されているかチェック
        const alreadyApplied = appliedCoupons.find((c) => c.code === trimmedCode);
        if (alreadyApplied) {
          setCouponError("このクーポンはすでに適用されています。");
          setCouponSuccess("");
          return;
        }

        const conflicting = appliedCoupons.find((c) => exclusiveCodes.includes(c.code));
        if (conflicting) {
          setCouponError("「" + conflicting.label + "」と併用できません。先に解除してください。");
          setCouponSuccess("");
          return;
        }
      }

      // 3333（デニムジーンズ1000円引き）の場合の特別チェック
      if (newCoupon.code === "3333") {
        // カートにデニムジーンズ（商品ID:2）が入っているか確認する
        const jeansItem = cartItems.find((item) => {
          // 念のためnullチェック（フォールバック）
          if (!item || !item.product) {
            return false;
          }
          return item.product.id === 2;
        });

        // デニムジーンズがカートに入っていない場合はエラー
        if (!jeansItem) {
          setCouponError("カートにデニムジーンズが入っていないため、このクーポンは使えません。");
          setCouponSuccess("");
          return;
        }

        // デニムジーンズの数量を取得する
        const jeansQuantity = jeansItem.quantity || 0;

        // すでに適用されている3333クーポンの枚数を数える
        let applied3333Count = 0;
        for (let i = 0; i < appliedCoupons.length; i++) {
          if (appliedCoupons[i] && appliedCoupons[i].code === "3333") {
            applied3333Count = applied3333Count + 1;
          }
        }

        // デニムジーンズの数量分しか使えない（1つにつき1枚）
        if (applied3333Count >= jeansQuantity) {
          setCouponError(
            "デニムジーンズ1つにつき1枚までです。（現在" +
              jeansQuantity +
              "個に対して" +
              applied3333Count +
              "枚適用済み）"
          );
          setCouponSuccess("");
          return;
        }
      }

      // 5555（小物・アクセサリー対象 2,400円以上で400円OFF）の場合の特別チェック
      if (newCoupon.code === "5555") {
        // すでに5555が適用されている場合は1枚しか使えない
        const alreadyApplied5555 = appliedCoupons.find((c) => c.code === "5555");
        if (alreadyApplied5555) {
          setCouponError("このクーポンはすでに適用されています。");
          setCouponSuccess("");
          return;
        }

        // 対象商品の合計金額を計算する
        let accessoryTotal = 0;
        for (let i = 0; i < cartItems.length; i++) {
          const item = cartItems[i];
          // 念のためnullチェック（フォールバック）
          if (!item || !item.product) {
            continue;
          }
          // 対象商品かどうかチェックする
          if (accessoryTargetIds.includes(item.product.id)) {
            const itemPrice = item.product.price || 0;
            const itemQuantity = item.quantity || 0;
            accessoryTotal = accessoryTotal + itemPrice * itemQuantity;
          }
        }

        // 対象商品がカートに入っていない場合はエラー
        if (accessoryTotal === 0) {
          setCouponError(
            "対象商品（トートバッグ、キャップ、ネクタイ、ソックス）がカートに入っていません。"
          );
          setCouponSuccess("");
          return;
        }

        // 対象商品の合計が2,400円未満の場合はエラー
        if (accessoryTotal < 2400) {
          setCouponError(
            "対象商品の合計が¥" +
              accessoryTotal.toLocaleString() +
              "です。¥2,400以上でご利用いただけます。（あと¥" +
              (2400 - accessoryTotal).toLocaleString() +
              "）"
          );
          setCouponSuccess("");
          return;
        }
      }

      // 6666（ウェア・シューズ対象 14,000円以上で2,000円OFF）の場合の特別チェック
      if (newCoupon.code === "6666") {
        // すでに6666が適用されている場合は1枚しか使えない
        const alreadyApplied6666 = appliedCoupons.find((c) => c.code === "6666");
        if (alreadyApplied6666) {
          setCouponError("このクーポンはすでに適用されています。");
          setCouponSuccess("");
          return;
        }

        // 対象商品の合計金額を計算する
        let wearTotal = 0;
        for (let i = 0; i < cartItems.length; i++) {
          const item = cartItems[i];
          // 念のためnullチェック（フォールバック）
          if (!item || !item.product) {
            continue;
          }
          // 対象商品かどうかチェックする
          if (wearTargetIds.includes(item.product.id)) {
            const itemPrice = item.product.price || 0;
            const itemQuantity = item.quantity || 0;
            wearTotal = wearTotal + itemPrice * itemQuantity;
          }
        }

        // 対象商品がカートに入っていない場合はエラー
        if (wearTotal === 0) {
          setCouponError(
            "対象商品（Tシャツ、ジーンズ、スニーカー、セーター）がカートに入っていません。"
          );
          setCouponSuccess("");
          return;
        }

        // 対象商品の合計が14,000円未満の場合はエラー
        if (wearTotal < 14000) {
          setCouponError(
            "対象商品の合計が¥" +
              wearTotal.toLocaleString() +
              "です。¥14,000以上でご利用いただけます。（あと¥" +
              (14000 - wearTotal).toLocaleString() +
              "）"
          );
          setCouponSuccess("");
          return;
        }
      }

      // 7777（ランチタイム限定 決済手数料無料）の場合の特別チェック
      if (newCoupon.code === "7777") {
        // すでに7777が適用されている場合は1枚しか使えない
        const alreadyApplied7777 = appliedCoupons.find((c) => c.code === "7777");
        if (alreadyApplied7777) {
          setCouponError("このクーポンはすでに適用されています。");
          setCouponSuccess("");
          return;
        }

        // 現在の時刻を取得して、ランチタイム（12:00〜16:00）かどうか判定する
        const now = new Date();
        const currentHour = now.getHours();

        // 12時〜15時台（16:00未満）がランチタイム
        // currentHourが12以上16未満の場合にランチタイムとみなす
        const isLunchTime = currentHour >= 12 && currentHour < 16;

        // ランチタイム外の場合はエラーにする
        if (!isLunchTime) {
          // 現在の時刻を表示用にフォーマットする
          const currentMinutes = String(now.getMinutes()).padStart(2, "0");
          const currentTimeStr = currentHour + ":" + currentMinutes;

          setCouponError(
            "このクーポンはランチタイム（12:00〜16:00）限定です。現在の時刻は" +
              currentTimeStr +
              "です。ランチタイムにもう一度お試しください。"
          );
          setCouponSuccess("");
          return;
        }
      }

      // クーポンを適用済みリストに追加する
      setAppliedCoupons([...appliedCoupons, newCoupon]);
      setCouponCode(""); // 入力欄をクリアして次のクーポンを入力できるようにする
      setCouponError("");
      setCouponSuccess("クーポン「" + newCoupon.label + "」を適用しました！");
    } else {
      // 該当するクーポンがない場合
      setCouponError("無効なクーポンコードです。");
      setCouponSuccess("");
    }
  };

  // 指定したクーポンを解除するハンドラー
  // 引数にインデックスを受け取って、その1枚だけ解除する
  // ※同じコードのクーポンが複数ある場合（3333など）に1枚ずつ解除するためインデックスを使う
  const handleRemoveCoupon = (indexToRemove: number) => {
    // インデックスが範囲外の場合は何もしない（フォールバック）
    if (indexToRemove < 0 || indexToRemove >= appliedCoupons.length) {
      return;
    }
    // 指定されたインデックスのクーポンだけ除外する
    const updatedCoupons = appliedCoupons.filter((_c, index) => index !== indexToRemove);
    setAppliedCoupons(updatedCoupons);
    setCouponError("");
    setCouponSuccess("");
  };

  // クーポンによる合計割引額を計算する関数
  // 複数のクーポンの割引を順番に計算して合計する
  const getCouponDiscount = (): number => {
    // クーポンが1つも適用されていない場合は0を返す（フォールバック）
    if (!appliedCoupons || appliedCoupons.length === 0) {
      return 0;
    }

    // 商品の合計金額を取得する
    const subtotal = getTotalPrice() || 0;

    // 手数料を取得する
    const fee = getSelectedPaymentFee();

    // 各クーポンの割引額を計算して合計する
    let totalDiscount = 0;

    for (let i = 0; i < appliedCoupons.length; i++) {
      const coupon = appliedCoupons[i];

      // 念のためnullチェック（フォールバック）
      if (!coupon || !coupon.type) {
        continue;
      }

      if (coupon.type === "fixed") {
        // 100円引き
        totalDiscount = totalDiscount + 100;
      } else if (coupon.type === "free") {
        // 全額無料 → 商品合計 + 手数料を全部引く
        totalDiscount = subtotal + fee;
        // 無料クーポンがある場合はこれ以上計算しても意味がないので抜ける
        break;
      } else if (coupon.type === "percent") {
        // 10%OFF（商品合計の10%を引く、小数点以下は切り捨て）
        totalDiscount = totalDiscount + Math.floor(subtotal * 0.1);
      } else if (coupon.type === "item_fixed") {
        // デニムジーンズ1000円引き（1枚につき1000円引き）
        totalDiscount = totalDiscount + 1000;
      } else if (coupon.type === "target_fixed_400") {
        // 小物・アクセサリー対象 400円引き
        totalDiscount = totalDiscount + 400;
      } else if (coupon.type === "target_fixed_2000") {
        // ウェア・シューズ対象 2000円引き
        totalDiscount = totalDiscount + 2000;
      } else if (coupon.type === "lunchtime_fee_free") {
        // ランチタイム限定 決済手数料無料
        // 手数料分だけ割引する（手数料が0の場合は何も引かない、フォールバック）
        totalDiscount = totalDiscount + fee;
      }
    }

    // 割引額が商品合計+手数料を超えないようにする（フォールバック）
    const maxDiscount = subtotal + fee;
    if (totalDiscount > maxDiscount) {
      return maxDiscount;
    }

    return totalDiscount;
  };

  // 選択された決済方法の手数料を取得する関数
  const getSelectedPaymentFee = (): number => {
    // 決済方法が選択されていない場合は0を返す（フォールバック）
    if (!selectedPayment || selectedPayment === "") {
      return 0;
    }

    // 選択された決済方法を探す
    const foundMethod = paymentMethods.find((m) => m.id === selectedPayment);

    // 見つからない場合は0を返す（フォールバック）
    if (!foundMethod) {
      return 0;
    }

    // 手数料がundefinedやnullの場合は0を返す（フォールバック）
    if (foundMethod.fee === undefined || foundMethod.fee === null) {
      return 0;
    }

    return foundMethod.fee;
  };

  // セット割引の金額を計算する関数
  // デニムジーンズ（商品ID:2）とプレミアムTシャツ（商品ID:1）の両方がカートに入っていたら500円引き
  // クーポンではなく、自動的に適用される割引
  const getComboDiscount = (): number => {
    // カートが空の場合は0を返す（フォールバック）
    if (!cartItems || cartItems.length === 0) {
      return 0;
    }

    // プレミアムTシャツ（商品ID:1）がカートに入っているか確認する
    const hasTshirt = cartItems.find((item) => {
      // 念のためnullチェック（フォールバック）
      if (!item || !item.product) {
        return false;
      }
      return item.product.id === 1;
    });

    // デニムジーンズ（商品ID:2）がカートに入っているか確認する
    const hasJeans = cartItems.find((item) => {
      // 念のためnullチェック（フォールバック）
      if (!item || !item.product) {
        return false;
      }
      return item.product.id === 2;
    });

    // 両方カートに入っている場合は500円引き
    if (hasTshirt && hasJeans) {
      return 500;
    }

    // どちらか片方しかない場合は割引なし
    return 0;
  };

  // 注文の総合計金額を計算する関数（商品合計 + 手数料 - クーポン割引 - セット割引）
  const getGrandTotal = (): number => {
    // 商品の合計金額を取得する（nullの場合は0にする、フォールバック）
    const subtotal = getTotalPrice() || 0;

    // 手数料を取得する
    const fee = getSelectedPaymentFee();

    // クーポン割引を取得する
    const discount = getCouponDiscount();

    // セット割引を取得する
    const comboDiscount = getComboDiscount();

    // 合計を計算して返す（0未満にはならないようにする、フォールバック）
    const total = subtotal + fee - discount - comboDiscount;
    if (total < 0) {
      return 0;
    }
    return total;
  };

  // 決済方法が選択されたときのハンドラー
  const handleSelectPayment = (paymentId: string) => {
    // 念のためpaymentIdが存在するかチェック（フォールバック）
    if (!paymentId) {
      console.log("決済方法のIDが取得できませんでした");
      return;
    }
    setSelectedPayment(paymentId);
  };

  // 注文を確定するハンドラー
  const handleConfirmOrder = () => {
    // カートが空の場合は注文できない（フォールバック）
    if (!cartItems || cartItems.length === 0) {
      alert("カートに商品が入っていません。");
      navigate("/");
      return;
    }

    // 決済方法が選択されていない場合（フォールバック）
    if (!selectedPayment || selectedPayment === "") {
      alert("決済方法を選択してください。");
      return;
    }

    // 注文確定の確認ダイアログ
    // 手数料・クーポン割引を含めた総合計を表示する
    const fee = getSelectedPaymentFee();
    const discount = getCouponDiscount();
    const grandTotal = getGrandTotal();
    let confirmMessage = "注文を確定しますか？\n\n";
    confirmMessage = confirmMessage + "商品小計: ¥" + (getTotalPrice() ? getTotalPrice().toLocaleString() : "0") + "\n";
    // 手数料がある場合のみ手数料の行を表示する
    if (fee > 0) {
      confirmMessage = confirmMessage + "決済手数料: ¥" + fee.toLocaleString() + "\n";
    }
    // クーポン割引がある場合のみクーポンの行を表示する
    if (appliedCoupons && appliedCoupons.length > 0 && discount > 0) {
      // 適用中のクーポン名を全部つなげて表示する
      const couponNames = appliedCoupons.map((c) => c.label).join("、");
      confirmMessage = confirmMessage + "クーポン割引（" + couponNames + "）: -¥" + discount.toLocaleString() + "\n";
    }
    // セット割引がある場合のみセット割引の行を表示する
    const comboDisc = getComboDiscount();
    if (comboDisc > 0) {
      confirmMessage = confirmMessage + "セット割引（Tシャツ＋ジーンズ）: -¥" + comboDisc.toLocaleString() + "\n";
    }
    confirmMessage = confirmMessage + "合計金額: ¥" + (grandTotal ? grandTotal.toLocaleString() : "0");
    const confirmOrder = window.confirm(confirmMessage);

    if (confirmOrder) {
      // 注文確定処理（デモなので実際の決済は行わない）
      console.log("注文が確定されました");
      console.log("決済方法: " + selectedPayment);
      console.log("合計金額: " + getTotalPrice());

      // 注文番号を生成する（デモ用のランダムな番号）
      // 現在の日時をベースにして、ランダムな数字を付ける
      const now = new Date();
      const year = now.getFullYear();
      const month = String(now.getMonth() + 1).padStart(2, "0");
      const day = String(now.getDate()).padStart(2, "0");
      const randomNum = Math.floor(Math.random() * 900000) + 100000; // 6桁のランダムな数字
      const orderNumber = "ORD-" + year + month + day + "-" + randomNum;

      // 注文日時を文字列にフォーマットする
      const hours = String(now.getHours()).padStart(2, "0");
      const minutes = String(now.getMinutes()).padStart(2, "0");
      const seconds = String(now.getSeconds()).padStart(2, "0");
      const orderDate =
        year + "/" + month + "/" + day + " " + hours + ":" + minutes + ":" + seconds;

      // 決済方法の名前を取得する
      let paymentMethodName = "不明";
      const foundMethod = paymentMethods.find((m) => m.id === selectedPayment);
      if (foundMethod && foundMethod.name) {
        paymentMethodName = foundMethod.name;
      }

      // 注文データを作成する（注文明細ページに渡すため）
      // カートを空にする前にデータを取っておく
      const orderItems = cartItems.map((item) => {
        return {
          name: item.product ? item.product.name || "名称未設定" : "名称未設定",
          price: item.product ? item.product.price || 0 : 0,
          quantity: item.quantity || 0,
          image: item.product ? item.product.image || "" : "",
        };
      });

      const orderData = {
        orderNumber: orderNumber,
        orderDate: orderDate,
        items: orderItems,
        totalPrice: getTotalPrice() || 0,
        paymentMethodId: selectedPayment,
        paymentMethodName: paymentMethodName,
      };

      // カートを空にする
      clearCart();

      // 注文完了状態にする（フォールバック用）
      setIsOrderCompleted(true);

      // 注文明細ページに遷移する
      // navigateのstateに注文データを渡す
      navigate("/order-detail", { state: orderData });
    }
  };

  // お届け先入力ページに戻るハンドラー
  const handleBackToShipping = () => {
    navigate("/shipping");
  };

  // トップページに戻るハンドラー
  const handleBackToTop = () => {
    navigate("/");
  };

  // 注文完了後の画面を表示する
  if (isOrderCompleted) {
    return (
      <div style={{ padding: "20px", maxWidth: "700px", margin: "0 auto" }}>
        {/* 完了画面の枠（サクセスカラーのテーマを使う） */}
        <div
          style={{
            textAlign: "center",
            padding: "60px 20px",
            // サクセスカラーの背景とボーダーを使う
            backgroundColor: "var(--color-success-bg)",
            borderRadius: "var(--radius-lg)",
            border: "1px solid var(--color-success)",
          }}
        >
          {/* 完了アイコン */}
          <div style={{ fontSize: "60px", marginBottom: "20px" }}>✅</div>

          {/* 完了メッセージ（サクセスカラーで表示する） */}
          <h1 style={{ color: "var(--color-success)", marginBottom: "15px" }}>
            ご注文ありがとうございます！
          </h1>

          {/* 説明文 */}
          <p style={{ fontSize: "16px", color: "var(--color-text-secondary)", marginBottom: "30px" }}>
            ご注文を受け付けました。
            <br />
            確認メールをお送りしますのでご確認ください。
            <br />
            （デモのため実際にはメールは送信されません）
          </p>

          {/* トップに戻るボタン（btn-primaryクラスを使う） */}
          <button
            onClick={handleBackToTop}
            className="btn-primary"
          >
            トップページに戻る
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={{ padding: "20px", maxWidth: "700px", margin: "0 auto" }}>
      {/* ページのヘッダー部分 */}
      {/* borderBottomを削除して、page-headerクラスのクリーンなスタイルを使う */}
      <div className="page-header">
        <h1>決済方法の選択</h1>
      </div>

      {/* ====================================
          ランチタイム限定クーポンのバナー演出
          12:00〜16:00の間だけ表示される
          パチンコ風のスロット演出で7777を揃える
          ==================================== */}
      {isLunchTime && (
        <>
          {/* CSSアニメーション用のstyleタグ */}
          {/* インラインスタイルではkeyframesが定義できないのでstyleタグを使う */}
          <style>{`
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
          `}</style>

          {/* バナー本体 */}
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
            {/* 背景のキラキラエフェクト（装飾用のdiv） */}
            <div
              style={{
                position: "absolute" as const,
                top: "5px",
                left: "15px",
                fontSize: "20px",
                animation: "lunchtime-star-spin 1.5s linear infinite",
              }}
            >
              ✨
            </div>
            <div
              style={{
                position: "absolute" as const,
                top: "10px",
                right: "20px",
                fontSize: "18px",
                animation: "lunchtime-star-spin 2s linear infinite",
              }}
            >
              🌟
            </div>
            <div
              style={{
                position: "absolute" as const,
                bottom: "8px",
                left: "40px",
                fontSize: "16px",
                animation: "lunchtime-star-spin 1.8s linear infinite",
              }}
            >
              ⭐
            </div>
            <div
              style={{
                position: "absolute" as const,
                bottom: "5px",
                right: "50px",
                fontSize: "22px",
                animation: "lunchtime-star-spin 1.2s linear infinite",
              }}
            >
              💫
            </div>
            <div
              style={{
                position: "absolute" as const,
                top: "50%",
                left: "5px",
                fontSize: "14px",
                animation: "lunchtime-star-spin 2.5s linear infinite",
              }}
            >
              ✨
            </div>
            <div
              style={{
                position: "absolute" as const,
                top: "30%",
                right: "5px",
                fontSize: "14px",
                animation: "lunchtime-star-spin 1.7s linear infinite",
              }}
            >
              🎰
            </div>

            {/* 「激アツ！！」のタイトル部分 */}
            <div
              style={{
                textAlign: "center",
                animation: "lunchtime-shake 0.8s ease infinite",
              }}
            >
              <div
                style={{
                  fontSize: "14px",
                  color: "#fff",
                  fontWeight: "bold",
                  textShadow: "2px 2px 4px rgba(0,0,0,0.8)",
                  letterSpacing: "4px",
                  marginBottom: "5px",
                  animation: "lunchtime-flash 0.5s ease infinite",
                }}
              >
                🔥🔥🔥 激アツタイム突入 🔥🔥🔥
              </div>

              <div
                style={{
                  fontSize: "12px",
                  color: "#ffff00",
                  fontWeight: "bold",
                  textShadow: "1px 1px 3px rgba(0,0,0,0.8)",
                  marginBottom: "10px",
                }}
              >
                ⏰ ランチタイム限定（12:00〜16:00）⏰
              </div>
            </div>

            {/* スロット演出部分 */}
            <div
              style={{
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                gap: "8px",
                marginBottom: "10px",
              }}
            >
              {/* 4つのスロットリールを表示する */}
              {slotDigits.map((digit, index) => {
                // 7が揃っているかどうかで色やアニメーションを変える
                const isSeven = digit === "7";
                // そのリールがもう止まっているかどうか判定する
                // （7が表示されていれば止まっている）
                const isStopped = isSeven;

                return (
                  <div
                    key={index}
                    style={{
                      width: "60px",
                      height: "70px",
                      backgroundColor: isStopped ? "#1a0000" : "#222",
                      border: isStopped
                        ? "3px solid #ffd700"
                        : "3px solid #555",
                      borderRadius: "var(--radius-md)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: "40px",
                      fontWeight: "bold",
                      color: isStopped ? "#ff0000" : "#aaa",
                      fontFamily: "monospace",
                      textShadow: isStopped
                        ? "0 0 10px #ff0, 0 0 20px #ff6600, 0 0 30px #ff0000"
                        : "none",
                      animation: isStopped
                        ? "lunchtime-digit-glow 1s ease infinite"
                        : "none",
                      transition: "all 0.3s ease",
                    }}
                  >
                    {digit || "?"}
                  </div>
                );
              })}
            </div>

            {/* 揃った後のメッセージ */}
            {!slotSpinning && slotDigits.every((d) => d === "7") && (
              <div
                style={{
                  textAlign: "center",
                  animation: "lunchtime-bounce 0.6s ease infinite",
                }}
              >
                {/* 大当たり表示 */}
                <div
                  style={{
                    fontSize: "22px",
                    fontWeight: "bold",
                    color: "#fff",
                    textShadow:
                      "0 0 10px #ff0, 0 0 20px #ff0, 0 0 30px #ff6600, 0 0 40px #ff0000, 3px 3px 0px #000",
                    marginBottom: "6px",
                    letterSpacing: "3px",
                    animation: "lunchtime-flash 0.3s ease infinite",
                  }}
                >
                  🎉 大当たり！！！ 🎉
                </div>

                {/* クーポン案内 */}
                <div
                  style={{
                    fontSize: "15px",
                    color: "#ffff00",
                    fontWeight: "bold",
                    textShadow: "2px 2px 4px rgba(0,0,0,0.9)",
                    lineHeight: "1.6",
                  }}
                >
                  クーポンコード「<span
                    style={{
                      fontSize: "20px",
                      color: "#ff0",
                      letterSpacing: "4px",
                      textDecoration: "underline",
                      animation: "lunchtime-flash 0.4s ease infinite",
                    }}
                  >
                    7777
                  </span>」を入力で
                  <br />
                  <span
                    style={{
                      fontSize: "18px",
                      color: "#fff",
                      background: "rgba(255,0,0,0.7)",
                      padding: "2px 10px",
                      borderRadius: "4px",
                    }}
                  >
                    💰 決済手数料が無料！！💰
                  </span>
                </div>
              </div>
            )}

            {/* スロット回転中のメッセージ */}
            {slotSpinning && (
              <div
                style={{
                  textAlign: "center",
                  fontSize: "16px",
                  color: "#fff",
                  fontWeight: "bold",
                  textShadow: "2px 2px 4px rgba(0,0,0,0.8)",
                  animation: "lunchtime-flash 0.3s ease infinite",
                }}
              >
                リーチ...！！
              </div>
            )}
          </div>
        </>
      )}

      {/* 決済方法の選択肢を表示する */}
      <div style={{ marginBottom: "30px" }}>
        {paymentMethods && paymentMethods.length > 0 ? (
          // 決済方法の選択肢がある場合
          paymentMethods.map((method) => {
            // 念のためnullチェック（フォールバック）
            if (!method || !method.id) {
              return null;
            }

            // この決済方法が選択されているかどうか
            const isSelected = selectedPayment === method.id;

            return (
              <div
                key={method.id}
                onClick={() => handleSelectPayment(method.id)}
                style={{
                  padding: "20px",
                  marginBottom: "10px",
                  // 選択状態ではプライマリーカラーのボーダーと背景を使う
                  border: isSelected
                    ? "2px solid var(--color-primary)"
                    : "1px solid var(--color-border)",
                  borderRadius: "var(--radius-md)",
                  // 選択状態ではプライマリーカラーの薄い背景色を使う
                  backgroundColor: isSelected ? "var(--color-primary-bg)" : "var(--color-bg-card)",
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  gap: "15px",
                  transition: "all var(--transition-normal)",
                  // ホバー時にシャドウを付ける
                  boxShadow: "var(--shadow-sm)",
                }}
              >
                {/* アイコン */}
                <span style={{ fontSize: "30px" }}>
                  {method.icon || "💳"}
                </span>

                {/* 決済方法の情報 */}
                <div style={{ flex: 1 }}>
                  {/* 決済方法名 */}
                  <h3 style={{ margin: "0 0 5px 0" }}>
                    {method.name || "不明な決済方法"}
                  </h3>

                  {/* 説明文 */}
                  <p style={{ margin: 0, color: "var(--color-text-secondary)", fontSize: "14px" }}>
                    {method.description || ""}
                  </p>

                  {/* 手数料の表示 */}
                  {/* 無料の場合はサクセスカラー、有料の場合はミュートカラーを使う */}
                  <p
                    style={{
                      margin: "4px 0 0 0",
                      fontSize: "13px",
                      fontWeight: "bold",
                      color: method.fee && method.fee > 0 ? "var(--color-text-muted)" : "var(--color-success)",
                    }}
                  >
                    {method.fee !== undefined && method.fee !== null && method.fee > 0
                      ? "手数料: ¥" + method.fee.toLocaleString()
                      : "手数料: 無料"}
                  </p>
                </div>

                {/* 選択マーク（ラジオボタン風のドット） */}
                {/* 選択時はプライマリーカラーを使う */}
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
          })
        ) : (
          // 決済方法の選択肢がない場合（フォールバック）
          <p>利用可能な決済方法がありません。</p>
        )}
      </div>

      {/* クーポンコード入力セクション */}
      {/* カードスタイルに合わせた背景とボーダーを使う */}
      <div
        style={{
          padding: "20px",
          backgroundColor: "var(--color-bg-card)",
          borderRadius: "var(--radius-lg)",
          border: "1px solid var(--color-border)",
          marginBottom: "20px",
        }}
      >
        <h3 style={{ marginTop: 0, marginBottom: "15px" }}>🎫 クーポンコード</h3>

        {/* 適用済みクーポンの一覧を表示する */}
        {appliedCoupons && appliedCoupons.length > 0 && (
          <div style={{ marginBottom: "12px" }}>
            {appliedCoupons.map((coupon, couponIndex) => {
              // 念のためnullチェック（フォールバック）
              if (!coupon || !coupon.code) {
                return null;
              }

              return (
                <div
                  key={coupon.code + "-" + couponIndex}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    padding: "10px 15px",
                    marginBottom: "8px",
                    // サクセスカラーの背景とボーダーを使う
                    backgroundColor: "var(--color-success-bg)",
                    // 丸みのあるピル型にする
                    borderRadius: "var(--radius-full)",
                    border: "1px solid var(--color-success)",
                  }}
                >
                  <div>
                    {/* クーポン名（サクセスカラーで表示する） */}
                    <div style={{ fontWeight: "bold", color: "var(--color-success)", fontSize: "14px" }}>
                      ✅ {coupon.label || "不明なクーポン"}
                    </div>
                    {/* クーポンコード */}
                    <div style={{ fontSize: "12px", color: "var(--color-text-muted)", marginTop: "2px" }}>
                      コード: {coupon.code}
                    </div>
                  </div>

                  {/* クーポン解除ボタン（インデックスで1枚ずつ解除する） */}
                  <button
                    onClick={() => handleRemoveCoupon(couponIndex)}
                    className="btn-danger"
                    style={{
                      borderRadius: "var(--radius-full)",
                    }}
                  >
                    解除
                  </button>
                </div>
              );
            })}

            {/* 合計割引額の表示（エラーカラーで目立たせる） */}
            <div style={{ fontSize: "14px", color: "var(--color-error)", fontWeight: "bold", marginTop: "4px" }}>
              合計割引: -¥{getCouponDiscount().toLocaleString()}
            </div>
          </div>
        )}

        {/* クーポンコード入力フォーム（常に表示して追加入力できるようにする） */}
        <div>
          <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
            {/* 入力フィールド（input-fieldクラスを使う） */}
            <input
              type="text"
              value={couponCode || ""} // undefinedの場合は空文字にする（フォールバック）
              onChange={(e) => {
                // 念のためイベントが取得できるかチェック（フォールバック）
                if (e && e.target) {
                  setCouponCode(e.target.value || "");
                  // 入力が変わったらエラーをクリアする
                  setCouponError("");
                  setCouponSuccess("");
                }
              }}
              placeholder={
                appliedCoupons && appliedCoupons.length > 0
                  ? "別のクーポンコードを追加"
                  : "クーポンコードを入力"
              }
              // input-fieldクラスを使い、エラー時はエラースタイルも付ける
              className={"input-field" + (couponError ? " input-field-error" : "")}
              style={{
                flex: 1,
              }}
            />

            {/* 適用ボタン（グラデーションのスタイルを使う） */}
            <button
              onClick={handleApplyCoupon}
              style={{
                padding: "10px 20px",
                // グラデーションで目立たせる
                background: "linear-gradient(135deg, var(--color-primary), var(--color-primary-dark))",
                color: "white",
                border: "none",
                borderRadius: "var(--radius-md)",
                cursor: "pointer",
                fontSize: "14px",
                fontWeight: "600",
                whiteSpace: "nowrap",
                transition: "all var(--transition-normal)",
                boxShadow: "0 2px 8px rgba(99, 102, 241, 0.3)",
              }}
            >
              適用する
            </button>
          </div>

          {/* エラーメッセージ（エラーカラーを使う） */}
          {couponError && couponError !== "" && (
            <p style={{ color: "var(--color-error)", fontSize: "13px", marginTop: "8px", marginBottom: "0" }}>
              {couponError}
            </p>
          )}

          {/* 成功メッセージ（サクセスカラーを使う） */}
          {couponSuccess && couponSuccess !== "" && (
            <p style={{ color: "var(--color-success)", fontSize: "13px", marginTop: "8px", marginBottom: "0" }}>
              {couponSuccess}
            </p>
          )}
        </div>
      </div>

      {/* 注文内容のサマリー */}
      {/* 背景色とボーダー角丸をCSS変数で統一する */}
      <div
        style={{
          padding: "20px",
          backgroundColor: "var(--color-bg-elevated)",
          borderRadius: "var(--radius-lg)",
          marginBottom: "20px",
        }}
      >
        <h3 style={{ marginTop: 0 }}>ご注文内容</h3>

        {/* カートの中身を表示する */}
        {cartItems && cartItems.length > 0 ? (
          cartItems.map((item) => {
            // 念のためnullチェック（フォールバック）
            if (!item || !item.product) {
              return null;
            }

            return (
              <div
                key={item.product.id}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  padding: "5px 0",
                  borderBottom: "1px solid var(--color-border-light)",
                }}
              >
                <span>
                  {item.product.name || "名称未設定"} × {item.quantity || 0}
                </span>
                <span>
                  ¥
                  {item.product.price && item.quantity
                    ? (item.product.price * item.quantity).toLocaleString()
                    : "---"}
                </span>
              </div>
            );
          })
        ) : (
          // カートが空の場合（フォールバック）
          <p>カートに商品がありません。</p>
        )}

        {/* 商品小計 */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            marginTop: "15px",
            paddingTop: "10px",
            borderTop: "1px solid var(--color-border)",
          }}
        >
          <span>商品小計</span>
          <span>
            ¥
            {getTotalPrice() !== undefined && getTotalPrice() !== null
              ? getTotalPrice().toLocaleString()
              : "0"}
          </span>
        </div>

        {/* 決済手数料 */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            padding: "5px 0",
            color: getSelectedPaymentFee() > 0 ? "var(--color-error)" : "var(--color-text-secondary)",
          }}
        >
          <span>決済手数料</span>
          <span>
            {/* 決済方法が未選択の場合は「-」を表示する（フォールバック） */}
            {/* 無料はサクセスカラー、有料はエラーカラーで表示する */}
            {!selectedPayment || selectedPayment === ""
              ? "-"
              : getSelectedPaymentFee() > 0
                ? <span style={{ color: "var(--color-error)" }}>{"¥" + getSelectedPaymentFee().toLocaleString()}</span>
                : <span style={{ color: "var(--color-success)" }}>{"¥0（無料）"}</span>}
          </span>
        </div>

        {/* クーポン割引 */}
        {appliedCoupons && appliedCoupons.length > 0 && getCouponDiscount() > 0 && (
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              padding: "5px 0",
              color: "var(--color-success)",
              fontWeight: "bold",
            }}
          >
            <span>クーポン割引（{appliedCoupons.map((c) => c.label).join("、")}）</span>
            <span>-¥{getCouponDiscount().toLocaleString()}</span>
          </div>
        )}

        {/* セット割引（デニムジーンズ＋プレミアムTシャツが両方カートにある場合に自動適用） */}
        {getComboDiscount() > 0 && (
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              padding: "5px 0",
              color: "var(--color-warning)",
              fontWeight: "bold",
            }}
          >
            <span>セット割引（Tシャツ＋ジーンズ）</span>
            <span>-¥{getComboDiscount().toLocaleString()}</span>
          </div>
        )}

        {/* 総合計金額 */}
        {/* 上ボーダーにはCSS変数のテキストカラーを使う */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            marginTop: "5px",
            paddingTop: "10px",
            borderTop: "2px solid var(--color-text)",
            fontWeight: "bold",
            fontSize: "18px",
          }}
        >
          <span>合計（税込）</span>
          <span>
            ¥
            {getGrandTotal() !== undefined && getGrandTotal() !== null
              ? getGrandTotal().toLocaleString()
              : "0"}
          </span>
        </div>
      </div>

      {/* ボタン群 */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          marginTop: "20px",
        }}
      >
        {/* お届け先入力に戻るボタン（btn-secondaryクラスを使う） */}
        <button
          onClick={handleBackToShipping}
          className="btn-secondary"
        >
          ← お届け先に戻る
        </button>

        {/* 注文を確定するボタン（btn-accentクラスを使う） */}
        {/* 決済方法が未選択の場合は無効化（disabled）にする */}
        <button
          onClick={handleConfirmOrder}
          disabled={!selectedPayment || selectedPayment === ""}
          className="btn-accent"
          style={{
            // 無効化時はグレーアウトして押せないようにする
            opacity: selectedPayment && selectedPayment !== "" ? 1 : 0.5,
            cursor: selectedPayment && selectedPayment !== "" ? "pointer" : "not-allowed",
          }}
        >
          注文を確定する
        </button>
      </div>
    </div>
  );
};

// コンポーネントをエクスポートする
export default Payment;
