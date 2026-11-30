
import {
  ArrowLeft,
  Check,
  ChevronRight,
  CreditCard,
  Landmark,
  MapPin,
  PackageCheck,
  ReceiptText,
  ShieldCheck,
  ShoppingBag,
  Smartphone,
  TicketPercent,
  Truck,
  Wallet
} from "lucide-react";

import {
  useEffect,
  useRef,
  useState
} from "react";

import {
  Link,
  useLocation,
  useNavigate
} from "react-router-dom";

import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";

import {
  getCustomerAddresses
} from "../services/addressService";

import {
  createCustomerOrder,
  createBuyNowOrder
} from "../services/orderService";
import CouponApplication from "../components/home/CouponApplication";
import {
  clearAppliedCoupon,
  getAppliedCoupon
} from "../services/appliedCouponStorage";

import "../styles/checkout.css";

/* ============================================================
   AUMVEDA — CHECKOUT
   STEP 17I.12

   CART COD + BUY NOW COD
   EXISTING UI AND CSS CLASSES PRESERVED
============================================================ */

const BUY_NOW_STORAGE_KEY = "aumveda_buy_now";

function formatPrice(value) {
  return new Intl.NumberFormat("en-IN", {
    maximumFractionDigits: 2
  }).format(Number(value || 0));
}

const PAYMENT_OPTIONS = [
  {
    id: "cod",
    method: "cod",
    title: "Cash on Delivery",
    subtitle: "Pay when your order is delivered",
    Icon: Truck
  },
  {
    id: "upi",
    method: "online",
    title: "UPI",
    subtitle: "Pay using any UPI app",
    Icon: Smartphone,
    comingSoon: true
  },
  {
    id: "card",
    method: "online",
    title: "Debit / Credit Card",
    subtitle: "Visa, Mastercard, RuPay & more",
    Icon: CreditCard,
    comingSoon: true
  },
  {
    id: "net-banking",
    method: "online",
    title: "Net Banking",
    subtitle: "Pay using your bank account",
    Icon: Landmark,
    comingSoon: true
  },
  {
    id: "wallet",
    method: "online",
    title: "Wallets",
    subtitle: "Paytm, PhonePe & more",
    Icon: Wallet,
    comingSoon: true
  }
];

function readBuyNowData() {
  try {
    const saved = sessionStorage.getItem(
      BUY_NOW_STORAGE_KEY
    );

    if (!saved) return null;

    const parsed = JSON.parse(saved);

    if (!parsed || !parsed.product) {
      return null;
    }

    return parsed;
  } catch (error) {
    console.error(
      "Unable to read Buy Now product:",
      error
    );
    return null;
  }
}

function getProduct(item) {
  return item?.product || {};
}

function getVariant(item) {
  return item?.variant || {};
}

function getItemQuantity(item) {
  return Number(item?.quantity || 1);
}

function getItemPrice(item) {
  const product = getProduct(item);
  const variant = getVariant(item);

  return Number(
    variant?.price ??
    item?.price ??
    product?.price ??
    0
  );
}

function getLineTotal(item) {
  return Number(
    item?.line_total ??
    item?.subtotal ??
    (
      getItemPrice(item) *
      getItemQuantity(item)
    )
  );
}

function parseCartItemIds(value) {
  if (value === null) {
    return null;
  }

  try {
    const itemIds = JSON.parse(value);
    if (
      !Array.isArray(itemIds) ||
      itemIds.length === 0 ||
      itemIds.some(itemId => typeof itemId !== "string" || !itemId)
    ) {
      return [];
    }

    return [...new Set(itemIds)];
  } catch (error) {
    console.error("Invalid selected cart item IDs:", error);
    return [];
  }
}

function Checkout() {
  const navigate = useNavigate();
  const location = useLocation();

  /* ========================================================
     AUTH & CART
  ======================================================== */

  const {
    user,
    isAuthenticated,
    loading: authLoading
  } = useAuth();

  const {
    items,
    loading: cartLoading,
    updateCartItem,
    refreshCart
  } = useCart();

  /* ========================================================
     CHECKOUT MODE
  ======================================================== */

  const searchParams = new URLSearchParams(
    location.search
  );

  const isBuyNow =
    searchParams.get("mode") === "buy-now";

  const requestedAddressId =
    searchParams.get("addressId");
  const requestedCartItemIds = parseCartItemIds(
    searchParams.get("cartItemIds")
  );
  const requestedCartItemIdSet =
    requestedCartItemIds === null
      ? null
      : new Set(requestedCartItemIds);

  const authReturnState = {
    from: {
      pathname: location.pathname,
      search: location.search
    }
  };

  const addressReturnState = {
    returnToCheckout: true,
    checkoutSearch: location.search
  };

  const buyNowData = isBuyNow
    ? (
        location.state?.buyNow ||
        readBuyNowData()
      )
    : null;

  const buyNowProduct =
    buyNowData?.product || null;

  const buyNowVariant =
    buyNowProduct?.variant || {};

  const buyNowVariantId =
    buyNowData?.variantId ||
    buyNowData?.variant_id ||
    buyNowVariant?.id ||
    buyNowProduct?.variant_id ||
    null;

  const buyNowQuantity = Math.max(
    1,
    Number(buyNowData?.quantity || 1)
  );

  const buyNowPrice = Number(
    buyNowVariant?.price ??
    buyNowProduct?.price ??
    0
  );

  const buyNowItems = buyNowProduct
    ? [
        {
          id: `buy-now-${buyNowProduct.id}`,
          quantity: buyNowQuantity,
          price: buyNowPrice,
          line_total: buyNowPrice * buyNowQuantity,
          product: buyNowProduct,
          variant: buyNowVariant
        }
      ]
    : [];

  const selectedCartItems =
    requestedCartItemIdSet === null
      ? (items || [])
      : (items || []).filter(item =>
          requestedCartItemIdSet.has(String(item.id))
        );
  const invalidCartSelection =
    requestedCartItemIds !== null &&
    (
      requestedCartItemIds.length === 0 ||
      requestedCartItemIds.some(
        itemId =>
          !(items || []).some(
            item => String(item.id) === itemId
          )
      )
    );
  const checkoutItems = isBuyNow
    ? buyNowItems
    : invalidCartSelection
      ? []
      : selectedCartItems;

  const checkoutSubtotal = isBuyNow
    ? buyNowPrice * buyNowQuantity
    : checkoutItems.reduce(
        (total, item) => total + getLineTotal(item),
        0
      );
  const couponContextKey = checkoutItems
    .map(item =>
      `${item?.variant?.id || item?.variant_id || item?.variantId || item?.id}:${Number(item?.quantity || 1)}`
    )
    .sort()
    .join("|");

  /* ========================================================
     ADDRESS STATE
  ======================================================== */

  const [addresses, setAddresses] = useState([]);
  const [addressesLoading, setAddressesLoading] =
    useState(true);
  const [addressError, setAddressError] = useState("");
  const [selectedAddressId, setSelectedAddressId] =
    useState("");
  const [addressPickerOpen, setAddressPickerOpen] =
    useState(false);

  /* ========================================================
     PAYMENT & SUBMISSION
  ======================================================== */

  const [paymentMethod, setPaymentMethod] =
    useState("cod");
  const [selectedPaymentOption, setSelectedPaymentOption] =
    useState("cod");

  const [placingOrder, setPlacingOrder] =
    useState(false);
  const [updatingCartItemId, setUpdatingCartItemId] =
    useState(null);

  const [orderError, setOrderError] =
    useState("");
  const [orderSuccessVisible, setOrderSuccessVisible] =
    useState(false);
  const [orderSuccessMessage, setOrderSuccessMessage] =
    useState(
      "Thank you for shopping with AUMVEDA. Your order has been received."
    );

  const [appliedCoupon, setAppliedCoupon] =
    useState(getAppliedCoupon);
  const [buyNowCoupon, setBuyNowCoupon] = useState(null);
  const [couponSheetOpen, setCouponSheetOpen] =
    useState(false);

  const submittingRef = useRef(false);

  /* ========================================================
     LOAD ADDRESSES
  ======================================================== */

  useEffect(() => {
    if (authLoading || !user?.id) {
      return;
    }

    let cancelled = false;

    async function loadAddresses() {
      try {
        setAddressesLoading(true);
        setAddressError("");

        const result = await getCustomerAddresses(
          user.id
        );

        if (cancelled) return;

        const nextAddresses = Array.isArray(result)
          ? result
          : Array.isArray(result?.data)
            ? result.data
            : [];

        setAddresses(nextAddresses);

        const preferredAddress =
          nextAddresses.find(
            address =>
              requestedAddressId &&
              String(address.id) ===
                String(requestedAddressId)
          ) ||
          nextAddresses.find(
            address => address.is_default
          ) ||
          nextAddresses[0] ||
          null;

        setSelectedAddressId(
          preferredAddress?.id || ""
        );

      } catch (error) {
        if (cancelled) return;

        console.error(
          "Checkout address loading failed:",
          error
        );

        setAddressError(
          error?.message ||
          "Unable to load your saved addresses."
        );
      } finally {
        if (!cancelled) {
          setAddressesLoading(false);
        }
      }
    }

    loadAddresses();

    return () => {
      cancelled = true;
    };
  }, [
    authLoading,
    user?.id,
    requestedAddressId
  ]);

  /* ========================================================
     SELECTED ADDRESS & TOTALS
  ======================================================== */

  const selectedAddress =
    addresses.find(
      address =>
        String(address.id) ===
        String(selectedAddressId)
    ) || null;

  const deliveryCharge = 0;
  const effectiveCoupon = isBuyNow ? buyNowCoupon : appliedCoupon;
  const couponDiscount = effectiveCoupon?.applied
    ? Math.min(
        checkoutSubtotal,
        Number(effectiveCoupon.discount_amount || 0)
      )
    : 0;
  const total = Math.max(
    0,
    checkoutSubtotal + deliveryCharge - couponDiscount
  );

  async function changeCheckoutQuantity(item, nextQuantity) {
    if (isBuyNow || placingOrder || updatingCartItemId !== null) {
      return;
    }

    const quantity = Number(nextQuantity);
    const variant = getVariant(item);
    const product = getProduct(item);
    const stock = Number(
      variant?.stock_quantity ??
      product?.stock_quantity ??
      0
    );

    if (!Number.isInteger(quantity) || quantity < 1) {
      return;
    }

    if (stock > 0 && quantity > stock) {
      setOrderError(`Only ${stock} item${stock === 1 ? "" : "s"} available.`);
      return;
    }

    setUpdatingCartItemId(String(item.id));
    setOrderError("");

    try {
      await updateCartItem(item.id, quantity);
    } catch (error) {
      console.error("Checkout quantity update failed:", error);
      setOrderError(
        error?.message ||
        "Unable to update this quantity. Please try again."
      );
    } finally {
      setUpdatingCartItemId(null);
    }
  }

  /* ========================================================
     BACK
  ======================================================== */

  function handleBack() {
    if (placingOrder) return;

    if (isBuyNow) {
      navigate("/products");
    } else {
      navigate("/cart");
    }
  }

  /* ========================================================
     PLACE ORDER
  ======================================================== */

  async function handlePlaceOrder() {
    if (submittingRef.current || placingOrder) {
      return;
    }

    setAddressError("");
    setOrderError("");

    if (!selectedAddress) {
      setAddressError(
        "Please select a delivery address before continuing."
      );
      return;
    }

    if (paymentMethod !== "cod") {
      setOrderError(
        "Online payment is not connected yet. " +
        "Please select Cash on Delivery."
      );
      return;
    }

    if (!checkoutItems.length) {
      setOrderError(
        "Your checkout does not contain any products."
      );
      return;
    }

    if (isBuyNow && !buyNowVariantId) {
      setOrderError(
        "The selected product variant is missing. " +
        "Please return to Products and select Buy Now again."
      );
      return;
    }

    if (!isBuyNow && cartLoading) {
      setOrderError(
        "Your cart is still loading. Please try again."
      );
      return;
    }

    submittingRef.current = true;
    setPlacingOrder(true);

    try {
      let createdOrder;

      if (isBuyNow) {
        createdOrder = await createBuyNowOrder({
          addressId: selectedAddress.id,
          variantId: buyNowVariantId,
          quantity: buyNowQuantity,
          paymentMethod: "cod",
          couponCode: effectiveCoupon?.applied
            ? effectiveCoupon.code
            : null,
          couponPlacement: effectiveCoupon?.applied
            ? effectiveCoupon.placement
            : null
        });
      } else {
        createdOrder = await createCustomerOrder({
          addressId: selectedAddress.id,
          paymentMethod: "cod",
          cartItemIds: requestedCartItemIds,
          couponCode: effectiveCoupon?.applied
            ? effectiveCoupon.code
            : null,
          couponPlacement: effectiveCoupon?.applied
            ? effectiveCoupon.placement
            : null
        });
      }

      console.info(
        "AUMVEDA order created:",
        createdOrder.order_number,
        createdOrder.order_id
      );

      if (createdOrder.cartRestoreWarning) {
        window.alert(createdOrder.cartRestoreWarning);
      }

      if (isBuyNow) {
        sessionStorage.removeItem(
          BUY_NOW_STORAGE_KEY
        );
      } else {
        clearAppliedCoupon();

        try {
          await refreshCart?.();
        } catch (refreshError) {
          console.error(
            "Cart refresh after order failed:",
            refreshError
          );
        }
      }

      setOrderSuccessMessage(
        "Thank you for shopping with AUMVEDA. Your order has been received."
      );
      setOrderSuccessVisible(true);

    } catch (error) {
      console.error(
        "Checkout order placement failed:",
        error
      );

      setOrderError(
        error?.message ||
        "Unable to place the order. " +
        "Please check My Orders before trying again."
      );
    } finally {
      submittingRef.current = false;
      setPlacingOrder(false);
    }
  }

  /* ========================================================
     LOADING
  ======================================================== */

  if (authLoading) {
    return (
      <main className="checkout-page checkout-page--loading">
        <div className="checkout-loading">
          <div className="checkout-loading__spinner" />
          <p>Preparing checkout...</p>
        </div>
      </main>
    );
  }

  if (
    !isBuyNow &&
    cartLoading &&
    !checkoutItems.length
  ) {
    return (
      <main className="checkout-page checkout-page--loading">
        <div className="checkout-loading">
          <div className="checkout-loading__spinner" />
          <p>Loading your order...</p>
        </div>
      </main>
    );
  }

  /* ========================================================
     ORDER SUCCESS MODAL
  ======================================================== */

  if (orderSuccessVisible) {
    return (
      <main className="checkout-page checkout-page--success">
        <div
          className="checkout-success-overlay"
          role="dialog"
          aria-modal="true"
          aria-labelledby="checkout-success-title"
        >
          <section className="checkout-success-card">
            <div className="checkout-success-icon" aria-hidden="true">
              <Check size={32} strokeWidth={2.5} />
            </div>

            <h1
              id="checkout-success-title"
              className="checkout-success-title"
            >
              Order placed successfully!
            </h1>

            <p className="checkout-success-message">
              {orderSuccessMessage}
            </p>

            <div className="checkout-success-actions">
              <button
                type="button"
                className="checkout-success-btn checkout-success-btn--primary"
                onClick={() => navigate("/orders", { replace: true })}
              >
                View Orders
              </button>

              <button
                type="button"
                className="checkout-success-btn checkout-success-btn--secondary"
                onClick={() => navigate("/", { replace: true })}
              >
                Continue Shopping
              </button>
            </div>
          </section>
        </div>
      </main>
    );
  }

  /* ========================================================
     EMPTY CHECKOUT
  ======================================================== */

  if (!checkoutItems.length) {
    return (
      <main className="checkout-page checkout-page--empty">
        <div className="checkout-empty">
          <div className="checkout-empty__icon">
            <ShoppingBag size={32} />
          </div>

          <span>AUMVEDA CHECKOUT</span>

          <h1>
            {isBuyNow
              ? "Product unavailable"
              : invalidCartSelection
                ? "Selection unavailable"
                : "Your cart is empty"}
          </h1>

          <p>
            {isBuyNow
              ? "Return to Products and choose an item to purchase."
              : invalidCartSelection
                ? "Some selected products are no longer in your cart. Return to your cart and select items again."
                : "Add products to your cart before proceeding to checkout."}
          </p>

          <Link to={invalidCartSelection ? "/cart" : "/products"}>
            {invalidCartSelection ? "Return to Cart" : "Explore Products"}
            <ChevronRight size={16} />
          </Link>
        </div>
      </main>
    );
  }

  if (!isAuthenticated) {
    return (
      <main className="checkout-page checkout-page--empty">
        <div className="checkout-empty">
          <div className="checkout-empty__icon">
            <ShoppingBag size={32} />
          </div>

          <span>AUMVEDA CHECKOUT</span>

          <h1>Sign in to continue</h1>

          <p>
            Sign in or create an account to add a delivery address
            and continue with your order.
          </p>

          <Link to="/login" state={authReturnState}>
            Sign in
            <ChevronRight size={16} />
          </Link>

          <Link to="/signup" state={authReturnState}>
            Create account
            <ChevronRight size={16} />
          </Link>

          <Link to={isBuyNow ? "/products" : "/cart"}>
            Back
            <ChevronRight size={16} />
          </Link>
        </div>
      </main>
    );
  }

  /* ========================================================
     CHECKOUT PAGE
  ======================================================== */

  return (
    <main className="checkout-page">
      <div className="checkout-container">

        <header className="checkout-mobile-header" aria-label="Checkout navigation">
          <button
            type="button"
            onClick={handleBack}
            disabled={placingOrder}
            aria-label={isBuyNow ? "Back to products" : "Back to cart"}
          >
            <ArrowLeft size={15} />
          </button>

          <h1>Checkout</h1>

          <ShieldCheck size={23} aria-hidden="true" />
        </header>

        <div className="checkout-layout">
          <div className="checkout-main">

            {/* STEP 1 — ADDRESS */}

            <section className="checkout-card checkout-card--address">
              <div className="checkout-card__heading checkout-card__heading--compact">
                <div className="checkout-section-icon">
                  <MapPin size={20} />
                </div>

                <h2>Deliver to</h2>

                {selectedAddress ? (
                  <button
                    type="button"
                    className="checkout-change-button"
                    onClick={() =>
                      setAddressPickerOpen(current => !current)
                    }
                    disabled={placingOrder}
                  >
                    {addressPickerOpen ? "Done" : "Change"}
                    <ChevronRight size={16} />
                  </button>
                ) : (
                  <Link
                    className="checkout-change-button"
                    to="/profile"
                    state={addressReturnState}
                  >
                    Add Address
                    <ChevronRight size={16} />
                  </Link>
                )}
              </div>

              {addressError && (
                <div
                  className="checkout-message checkout-message--error"
                  role="alert"
                >
                  {addressError}
                </div>
              )}

              {addressesLoading ? (
                <div className="checkout-address-loading">
                  <div className="checkout-mini-spinner" />
                  Loading your addresses...
                </div>
              ) : addresses.length === 0 ? (
                <div className="checkout-no-address">
                  <MapPin size={24} />

                  <div>
                    <h3>No delivery address</h3>
                    <p>
                      Add an address from your profile
                      before continuing.
                    </p>
                  </div>

                  <Link
                    to="/profile"
                    state={addressReturnState}
                  >
                    Add Address
                    <ChevronRight size={14} />
                  </Link>
                </div>
              ) : (
                <>
                  {selectedAddress && !addressPickerOpen && (
                    <div className="checkout-address-summary">
                      <div className="checkout-address-summary__identity">
                        <strong>{selectedAddress.recipient_name}</strong>
                        {selectedAddress.label && (
                          <span>{selectedAddress.label.toUpperCase()}</span>
                        )}
                      </div>
                      <p>
                        {[
                          selectedAddress.address_line1,
                          selectedAddress.address_line2,
                          selectedAddress.city,
                          selectedAddress.state,
                          selectedAddress.postal_code
                        ]
                          .filter(Boolean)
                          .join(", ")}
                      </p>
                      {selectedAddress.phone && (
                        <small>{selectedAddress.phone}</small>
                      )}
                    </div>
                  )}

                  {(addressPickerOpen || !selectedAddress) && (
                    <>
                      <div className="checkout-addresses">
                        {addresses.map(address => {
                          const selected =
                            String(selectedAddressId) ===
                            String(address.id);

                          return (
                            <button
                              key={address.id}
                              type="button"
                              disabled={placingOrder}
                              className={
                                selected
                                  ? "checkout-address checkout-address--selected"
                                  : "checkout-address"
                              }
                              onClick={() => {
                                setSelectedAddressId(address.id);
                                setAddressPickerOpen(false);
                                setAddressError("");
                                setOrderError("");
                              }}
                            >
                              <div className="checkout-address__radio">
                                {selected && <Check size={12} />}
                              </div>

                              <div className="checkout-address__content">
                                <div className="checkout-address__top">
                                  <strong>{address.label || "Address"}</strong>
                                  {address.is_default && <span>Default</span>}
                                </div>
                                <h3>{address.recipient_name}</h3>
                                <p>
                                  {[
                                    address.address_line1,
                                    address.address_line2,
                                    address.city,
                                    address.state,
                                    address.postal_code,
                                    address.country
                                  ]
                                    .filter(Boolean)
                                    .join(", ")}
                                </p>
                                {address.phone && <small>{address.phone}</small>}
                              </div>
                            </button>
                          );
                        })}
                      </div>

                      <Link
                        className="checkout-manage-address"
                        to="/profile"
                        state={addressReturnState}
                      >
                        Manage Addresses
                        <ChevronRight size={13} />
                      </Link>
                    </>
                  )}
                </>
              )}
            </section>

            {/* STEP 2 — ITEMS */}

            <section className="checkout-card checkout-card--items">
              <div className="checkout-card__heading checkout-card__heading--compact">
                <div className="checkout-section-icon">
                  <ShoppingBag size={20} />
                </div>

                <h2>
                  Order Summary{" "}
                  <span className="checkout-item-count">
                    ({checkoutItems.length}{" "}
                    {checkoutItems.length === 1 ? "Item" : "Items"})
                  </span>
                </h2>

                {!isBuyNow && (
                  <Link className="checkout-change-button" to="/cart">
                    Edit Items
                    <ChevronRight size={16} />
                  </Link>
                )}
                {isBuyNow && (
                  <Link className="checkout-change-button" to="/products">
                    Change
                    <ChevronRight size={16} />
                  </Link>
                )}
              </div>

              <div className="checkout-products">
                {checkoutItems.map(item => {
                  const product = getProduct(item);
                  const variant = getVariant(item);
                  const quantity = getItemQuantity(item);
                  const stock = Number(
                    variant?.stock_quantity ??
                    product?.stock_quantity ??
                    0
                  );
                  const lineTotal = getLineTotal(item);

                  return (
                    <div
                      key={item.id}
                      className="checkout-product"
                    >
                      <div className="checkout-product__image">
                        {product.image ? (
                          <img
                            src={product.image}
                            alt={
                              product.name ||
                              "AUMVEDA product"
                            }
                          />
                        ) : (
                          <ShoppingBag size={22} />
                        )}
                      </div>

                      <div className="checkout-product__details">
                        <strong>
                          {product.name ||
                            "AUMVEDA Product"}
                        </strong>

                        {variant.name && (
                          <span>{variant.name}</span>
                        )}

                        {isBuyNow ? (
                          <small>Qty: {quantity}</small>
                        ) : (
                          <div className="checkout-quantity">
                            <button
                              type="button"
                              aria-label={`Decrease ${product.name || "product"} quantity`}
                              disabled={
                                quantity <= 1 ||
                                cartLoading ||
                                updatingCartItemId !== null ||
                                placingOrder
                              }
                              onClick={() =>
                                changeCheckoutQuantity(item, quantity - 1)
                              }
                            >
                              −
                            </button>
                            <span>{quantity}</span>
                            <button
                              type="button"
                              aria-label={`Increase ${product.name || "product"} quantity`}
                              disabled={
                                cartLoading ||
                                updatingCartItemId !== null ||
                                placingOrder ||
                                (stock > 0 && quantity >= stock)
                              }
                              onClick={() =>
                                changeCheckoutQuantity(item, quantity + 1)
                              }
                            >
                              +
                            </button>
                          </div>
                        )}
                      </div>

                      <div className="checkout-product__price">
                        ₹{formatPrice(lineTotal)}
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* STEP 3 — PAYMENT */}

            <section className="checkout-card checkout-card--payment">
              <div className="checkout-card__heading checkout-card__heading--compact">
                <div className="checkout-section-icon">
                  <CreditCard size={20} />
                </div>

                <div className="checkout-payment-heading">
                  <h2>Payment Method</h2>
                  <p>Choose a payment option</p>
                </div>
              </div>

              <div className="checkout-payment-options">
                {PAYMENT_OPTIONS.map(option => {
                  const OptionIcon = option.Icon;
                  const selected = selectedPaymentOption === option.id;

                  return (
                    <button
                      key={option.id}
                      type="button"
                      disabled={placingOrder}
                      className={[
                        "checkout-payment",
                        selected && "checkout-payment--selected",
                        option.comingSoon && "checkout-payment--coming-soon"
                      ].filter(Boolean).join(" ")}
                      onClick={() => {
                        setSelectedPaymentOption(option.id);
                        setPaymentMethod(option.method);
                        setAddressError("");
                        setOrderError("");
                      }}
                    >
                      <span className="checkout-payment__icon">
                        <OptionIcon size={20} />
                      </span>

                      <span className="checkout-payment__copy">
                        <strong>{option.title}</strong>
                        <small>{option.subtitle}</small>
                      </span>

                      {option.comingSoon && (
                        <span className="checkout-payment__availability">
                          Coming soon
                        </span>
                      )}

                      <span className="checkout-payment__radio">
                        {selected && <Check size={11} />}
                      </span>
                    </button>
                  );
                })}
              </div>

              {paymentMethod === "online" && (
                <div className="checkout-payment-note">
                  Online payments are coming soon. Please choose Cash on Delivery
                  to place your order.
                </div>
              )}
            </section>

          </div>

          <aside className="checkout-summary">
            <button
              type="button"
              className="checkout-coupon-row"
              onClick={() => setCouponSheetOpen(true)}
              aria-label="Apply a coupon"
            >
              <span className="checkout-section-icon">
                <TicketPercent size={20} />
              </span>
              <span className="checkout-coupon-row__content">
                <strong>Apply Coupon</strong>
                {effectiveCoupon?.applied ? (
                  <small className="checkout-coupon-row__applied">
                    <Check size={14} />
                    {effectiveCoupon.code} applied — saving ₹
                    {formatPrice(couponDiscount)}
                  </small>
                ) : (
                  <small>Save more on this order</small>
                )}
              </span>
              <ChevronRight size={19} />
            </button>

            <section className="checkout-card checkout-price-card">
              <div className="checkout-card__heading checkout-card__heading--compact">
                <div className="checkout-section-icon">
                  <ReceiptText size={20} />
                </div>
                <h2>Price Details</h2>
              </div>

              <div className="checkout-price-rows">
                <div>
                  <span>
                    Item Total ({checkoutItems.length}{" "}
                    {checkoutItems.length === 1 ? "Item" : "Items"})
                  </span>
                  <strong>₹{formatPrice(checkoutSubtotal)}</strong>
                </div>

                {couponDiscount > 0 && (
                  <div className="checkout-price-row--discount">
                    <span>Coupon Discount</span>
                    <strong>- ₹{formatPrice(couponDiscount)}</strong>
                  </div>
                )}

                <div>
                  <span className="checkout-price-delivery-label">
                    Delivery Charges
                    <span
                      className="checkout-price-info"
                      title="Delivery is free for this order."
                      aria-label="Delivery is free for this order"
                    >
                      i
                    </span>
                  </span>
                  <strong className="checkout-free">FREE</strong>
                </div>
              </div>

              <div className="checkout-price-total">
                <strong>Total Amount</strong>
                <strong>₹{formatPrice(total)}</strong>
              </div>
            </section>

            {orderError && (
              <div
                className="checkout-message checkout-message--error"
                role="alert"
                aria-live="polite"
              >
                {orderError}
              </div>
            )}

            {isBuyNow && !buyNowVariantId && (
              <div className="checkout-message checkout-message--error" role="alert">
                This product's variant was not provided. Return to Products and
                try Buy Now again.
              </div>
            )}

            <div className="checkout-summary__actions">
              <button
                type="button"
                className="checkout-place-order"
                onClick={handlePlaceOrder}
                disabled={
                  placingOrder ||
                  !selectedAddress ||
                  addressesLoading ||
                  (!isBuyNow && cartLoading) ||
                  paymentMethod !== "cod" ||
                  (isBuyNow && !buyNowVariantId)
                }
              >
                {placingOrder ? "Placing Order..." : "Place Order"}
                {!placingOrder && <ChevronRight size={18} />}
              </button>

              {!selectedAddress && (
                <p className="checkout-summary-warning">
                  Select a delivery address to continue.
                </p>
              )}

              <div className="checkout-summary-trust">
                <span>
                  <ShieldCheck size={17} />
                  <small>Secure<br />Payments</small>
                </span>
                <span>
                  <Truck size={17} />
                  <small>Fast<br />Delivery</small>
                </span>
                <span>
                  <PackageCheck size={17} />
                  <small>Easy<br />Returns</small>
                </span>
              </div>
            </div>
          </aside>
        </div>

        <div className="checkout-sticky-footer">
          <div className="checkout-sticky-footer__inner">
            <div className="checkout-sticky-footer__total">
              <span>Total Payable</span>
              <strong>₹{formatPrice(total)}</strong>
            </div>

            <button
              type="button"
              className="checkout-place-order"
              onClick={handlePlaceOrder}
              disabled={
                placingOrder ||
                !selectedAddress ||
                addressesLoading ||
                (!isBuyNow && cartLoading) ||
                paymentMethod !== "cod" ||
                (isBuyNow && !buyNowVariantId)
              }
            >
              {placingOrder ? "Placing Order..." : "Place Order"}
              {!placingOrder && <ChevronRight size={18} />}
            </button>
          </div>
        </div>

        {couponSheetOpen && (
          <div
            className="checkout-coupon-overlay"
            role="presentation"
            onMouseDown={event => {
              if (event.target === event.currentTarget) {
                setCouponSheetOpen(false);
              }
            }}
          >
            <section
              className="checkout-coupon-sheet"
              role="dialog"
              aria-modal="true"
              aria-labelledby="checkout-coupon-title"
            >
              <div className="checkout-coupon-sheet__handle" />
              <div className="checkout-coupon-sheet__header">
                <h2 id="checkout-coupon-title">Apply Coupon</h2>
                <button
                  type="button"
                  onClick={() => setCouponSheetOpen(false)}
                  aria-label="Close coupons"
                >
                  ×
                </button>
              </div>
              <div className="checkout-coupon-sheet__content">
                <CouponApplication
                  placement="checkout"
                  subtotal={checkoutSubtotal}
                  coupon={effectiveCoupon}
                  onChange={isBuyNow ? setBuyNowCoupon : setAppliedCoupon}
                  variantId={isBuyNow ? buyNowVariantId : null}
                  quantity={isBuyNow ? buyNowQuantity : null}
                  contextKey={couponContextKey}
                  persist={!isBuyNow}
                  showHeading={false}
                  compact
                />
              </div>
            </section>
          </div>
        )}
      </div>
    </main>
  );
}

export default Checkout;
