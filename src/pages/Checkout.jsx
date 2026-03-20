import React, { useState } from 'react'
import { useAppContext } from '../context/AppContext'
import MpesaSimple from '../components/payment';

const Checkout = () => {

    const {
        products,
        cartItems,
        getCartCount,
        getCartAmount,
    } = useAppContext();

    // ✅ FIX: define state
    const [paymentMethod, setPaymentMethod] = useState("mpesa");

    // -------------------- DERIVED CART --------------------
    const cartArray = Object.entries(cartItems)
        .map(([id, qty]) => {
            const product = products.find(p => p._id === id);
            if (!product) return null;

            return {
                ...product,
                quantity: qty
            };
        })
        .filter(Boolean);

    // -------------------- TOTALS --------------------
    const subtotal = Number(getCartAmount());
    const tax = subtotal * 0.02;
    const total = subtotal + tax;

    // ✅ FIX: empty cart guard
    if (cartArray.length === 0) {
        return (
            <div className="text-center py-20">
                <h1 className="text-2xl font-bold">Cart is empty</h1>
                <button
                    onClick={() => navigate("/products")}
                    className="mt-4 bg-indigo-500 text-white px-4 py-2 rounded"
                >
                    Continue Shopping
                </button>
            </div>
        );
    }

    return (
        <div className="container mx-auto px-4 py-8">

            <h1 className="text-3xl font-bold mb-8">Checkout</h1>

            <div className="grid lg:grid-cols-2 gap-8">

                {/* LEFT */}
                <div className="space-y-6">

                    <div className="border rounded-xl p-5 bg-white">
                        <h2 className="text-lg font-semibold mb-4">Payment Method</h2>

                        <label className="flex items-center gap-3 p-4 border rounded cursor-pointer">
                            <input
                                type="radio"
                                name="payment"
                                value="mpesa"
                                checked={paymentMethod === "mpesa"}
                                onChange={(e) => setPaymentMethod(e.target.value)}
                            />
                            <span>M-Pesa</span>
                        </label>

                        <label className="flex items-center gap-3 p-4 border rounded opacity-50 mt-2">
                            <input type="radio" disabled />
                            <span>Card (Coming soon)</span>
                        </label>

                    </div>
                    {paymentMethod === "mpesa" && <MpesaSimple amount={total} />}

                </div>

                {/* RIGHT */}
                <div>

                    <div className="border rounded-xl p-5 bg-white sticky top-4">

                        <h2 className="text-lg font-semibold mb-4">Order Summary</h2>

                        {/* ITEMS */}
                        <div className="space-y-3 max-h-60 overflow-y-auto">
                            {cartArray.map((product) => {

                                const qty = cartItems[product._id] || 1;

                                return (
                                    <div key={product._id} className="flex items-center gap-3">

                                        <div className="w-12 h-12 bg-gray-100 rounded overflow-hidden">
                                            <img
                                                src={product.images[0]}
                                                alt={product.name}
                                                className="w-full h-full object-cover"
                                            />
                                        </div>

                                        <div className="flex-1">
                                            <p className="text-sm font-medium">{product.name}</p>
                                            <p className="text-sm text-gray-500">Qty: {qty}</p>
                                        </div>

                                        <p className="text-sm font-medium">
                                            Ksh{(product.offerPrice * qty).toFixed(2)}
                                        </p>
                                    </div>
                                );
                            })}
                        </div>

                        <hr className="my-4" />

                        {/* TOTALS */}
                        <div className="space-y-2 text-sm">

                            <div className="flex justify-between">
                                <span>Items ({getCartCount()})</span>
                                <span>Ksh{subtotal.toFixed(2)}</span>
                            </div>

                            <div className="flex justify-between">
                                <span>Tax (2%)</span>
                                <span>Ksh{tax.toFixed(2)}</span>
                            </div>

                            <hr />

                            <div className="flex justify-between font-bold text-lg">
                                <span>Total</span>
                                <span>Ksh{total.toFixed(2)}</span>
                            </div>

                        </div>

                        <div className="text-center text-sm text-gray-500 mt-4">
                            <p> Secure payment</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default Checkout