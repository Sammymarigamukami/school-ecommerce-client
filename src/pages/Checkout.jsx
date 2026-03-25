import React, { useState, useEffect } from 'react'
import { useAppContext } from '../context/AppContext'
import MpesaSimple from '../components/payment';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';

const Checkout = () => {

    const {
        products,
        cartItems,
        getCartCount,
        getCartAmount,
        clearCart,
        user,
        navigate
    } = useAppContext();

    const [paymentMethod, setPaymentMethod] = useState("mpesa");
    const [addresses, setAddresses] = useState([]);
    const [selectedAddress, setSelectedAddress] = useState(null);
    const [showAddress, setShowAddress] = useState(false);

    const navigateHook = useNavigate();

    // Convert cartItems object to array
    const cartArray = Object.entries(cartItems)
        .map(([id, qty]) => {
            const product = products.find(p => p._id === id);
            if (!product) return null;
            return { ...product, quantity: qty };
        })
        .filter(Boolean);

    const subtotal = Number(getCartAmount());
    const tax = subtotal * 0.02;
    const total = subtotal + tax;

    // Fetch addresses if user exists
    const getUserAddress = async () => {
        try {
            const { data } = await axios.get('/api/address/get');
            if (data.success) {
                setAddresses(data.addresses);
                if (data.addresses.length > 0) setSelectedAddress(data.addresses[0]);
            } else {
                toast.error(data.message);
            }
        } catch (error) {
            toast.error(error.message);
        }
    }

    useEffect(() => {
        if (user) getUserAddress();
    }, [user]);

    // -------------------- PLACE ORDER --------------------
    const placeOrder = async () => {
        try {
            if (cartArray.length === 0) return alert("Cart is empty");
            if (!selectedAddress) return alert("Select delivery address");

            const items = cartArray.map(item => ({
                product: item._id,
                quantity: item.quantity,
                price: item.offerPrice
            }));

            if (paymentMethod === "COD") {
                const response = await axios.post("/api/order/cod", {
                    items,
                    address: selectedAddress
                });

                if (response.data.success) {
                    alert("Order placed successfully!");
                    clearCart();
                    navigateHook("/my-orders");
                } else {
                    alert(response.data.message);
                }

            } else if (paymentMethod === "mpesa") {
                const mpesaSuccess = await MpesaSimple({ amount: total });

                if (mpesaSuccess) {
                    const response = await axios.post("/api/order/online", {
                        items,
                        address: selectedAddress,
                        amountPaid: total
                    });

                    if (response.data.success) {
                        alert("Order placed successfully!");
                        clearCart();
                        navigateHook("/my-orders");
                    } else {
                        alert(response.data.message);
                    }
                } else {
                    alert("Payment failed, order not placed");
                }
            }
        } catch (error) {
            console.error(error);
            alert("Error placing order");
        }
    }

    // -------------------- RENDER EMPTY CART --------------------
    if (cartArray.length === 0) {
        return (
            <div className="text-center py-20">
                <h1 className="text-2xl font-bold">Cart is empty</h1>
                <button
                    onClick={() => navigateHook("/products")}
                    className="mt-4 bg-indigo-500 text-white px-4 py-2 rounded"
                >
                    Continue Shopping
                </button>
            </div>
        )
    }

    // -------------------- MAIN RENDER --------------------
    return (
        <div className="container mx-auto px-4 py-8">
            <h1 className="text-3xl font-bold mb-8">Checkout</h1>

            <div className="grid lg:grid-cols-2 gap-8">

                {/* LEFT: Payment & Products */}
                <div className="space-y-6">

                    {/* Payment Method */}
                    <div className="border rounded-xl p-5 bg-white">
                        <h2 className="text-lg font-semibold mb-4">Payment Method</h2>

                        <label className="flex items-center gap-3 p-4 border rounded cursor-pointer">
                            <input
                                type="radio"
                                name="payment"
                                value="mpesa"
                                checked={paymentMethod === "mpesa"}
                                onChange={e => setPaymentMethod(e.target.value)}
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

                {/* RIGHT: Order Summary */}
                <div className="border rounded-xl p-5 bg-white sticky top-4">

                    <h2 className="text-lg font-semibold mb-4">Order Summary</h2>

                    {/* Products */}
                    <div className="space-y-3 max-h-60 overflow-y-auto">
                        {cartArray.map(product => (
                            <div key={product._id} className="flex items-center gap-3">

                                <div className="w-12 h-12 bg-gray-100 rounded overflow-hidden">
                                    <img src={product.images[0]} alt={product.name} className="w-full h-full object-cover" />
                                </div>

                                <div className="flex-1">
                                    <p className="text-sm font-medium">{product.name}</p>
                                    <p className="text-sm text-gray-500">Qty: {product.quantity}</p>
                                </div>

                                <p className="text-sm font-medium">
                                    Ksh{(product.offerPrice * product.quantity).toFixed(2)}
                                </p>
                            </div>
                        ))}
                    </div>

                    <hr className="my-4" />

                    {/* Totals */}
                    <div className="space-y-2 text-sm">
                        <div className="flex justify-between"><span>Items ({getCartCount()})</span><span>Ksh{subtotal.toFixed(2)}</span></div>
                        <div className="flex justify-between"><span>Tax (2%)</span><span>Ksh{tax.toFixed(2)}</span></div>
                        <hr />
                        <div className="flex justify-between font-bold text-lg"><span>Total</span><span>Ksh{total.toFixed(2)}</span></div>
                    </div>

                    {/* Address */}
                    <div className="mt-4">
                        <p className="text-sm font-medium uppercase">Delivery Address</p>
                        <div className="relative mt-2">
                            <p className="text-gray-500">
                                {selectedAddress ? `${selectedAddress.street}, ${selectedAddress.city}` : "No address"}
                            </p>
                            <button onClick={() => setShowAddress(!showAddress)} className="text-indigo-500 text-sm">Change</button>

                            {showAddress && (
                                <div className="absolute bg-white border w-full mt-2 z-10">
                                    {addresses.map((addr, i) => (
                                        <p key={i} className="p-2 hover:bg-gray-100 cursor-pointer"
                                            onClick={() => { setSelectedAddress(addr); setShowAddress(false); }}>
                                            {addr.street}, {addr.city}
                                        </p>
                                    ))}
                                    <p onClick={() => navigateHook("/add-address")} className="text-center p-2 text-indigo-500 cursor-pointer">Add Address</p>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Place Order Button */}
                    <div className="my-4">
                        <button
                            onClick={placeOrder}
                            className="bg-green-500 text-white px-4 py-2 rounded mt-4 w-full"
                        >
                            Place Order
                        </button>
                    </div>

                    <div className="text-center text-sm text-gray-500 mt-4">
                        <p>Secure payment</p>
                    </div>

                </div>
            </div>
        </div>
    )
}

export default Checkout;