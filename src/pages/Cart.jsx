import { useState, useEffect } from "react";
import { useAppContext } from "../context/AppContext";
import { assets } from '../assets/assets';
import toast from "react-hot-toast";

const Cart = () => {

    const {
        products,
        currency,
        cartItems,
        removeFromCart,
        getCartCount,
        updateCartItem,
        navigate,
        getCartAmount,
        axios,
        user,
    } = useAppContext();

    const [addresses, setAddresses] = useState([]);
    const [showAddress, setShowAddress] = useState(false);
    const [selectedAddress, setSelectedAddress] = useState(null);
    const [paymentOption, setPaymentOption] = useState("COD");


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


    const subtotal = Number(getCartAmount());
    const tax = subtotal * 0.02;
    const total = subtotal + tax;


    const getUserAddress = async () => {
        try {
            const { data } = await axios.get('/api/address/get');

            if (data.success) {
                setAddresses(data.addresses);

                if (data.addresses.length > 0) {
                    setSelectedAddress(data.addresses[0]);
                }
            } else {
                toast.error(data.message);
            }
        } catch (error) {
            toast.error(error.message);
        }
    };


    const placeOrder = async () => {

        // if (cartArray.length === 0) {
        //     return toast.error("Cart is empty");
        // }

        // if (!selectedAddress) {
        //     return toast.error("Select delivery address");
        // }

        // try {
        //     const orderData = {
        //         items: cartItems,
        //         address: selectedAddress,
        //         paymentMethod: paymentOption
        //     };

        //     const { data } = await axios.post('/api/order/place', orderData);

        //     if (data.success) {
        //         toast.success("Order placed successfully");
        //         navigate("/orders");
        //     } else {
        //         toast.error(data.message);
        //     }

        // } catch (error) {
        //     toast.error(error.message);
        // }
    };


    useEffect(() => {
        if (user) {
            getUserAddress();
        }
    }, [user]);


    return products.length > 0 ? (
        <div className="flex flex-col md:flex-row mt-16">

            {/* LEFT SIDE */}
            <div className='flex-1 max-w-4xl'>

                <h1 className="text-3xl font-medium mb-6">
                    Shopping Cart <span className="text-sm text-indigo-500">{getCartCount()}</span>
                </h1>

                <div className="grid grid-cols-[2fr_1fr_1fr] text-gray-500 font-medium pb-3">
                    <p>Product Details</p>
                    <p className="text-center">Subtotal</p>
                    <p className="text-center">Action</p>
                </div>

                {cartArray.map((product) => {

                    const qty = cartItems[product._id] || 1;
                    const maxQty = Math.max(qty, 9);

                    return (
                        <div key={product._id} className="grid grid-cols-[2fr_1fr_1fr] items-center pt-3">

                            <div className="flex items-center gap-4">

                                <div
                                    onClick={() => {
                                        navigate(`/products/${product.category.toLowerCase()}/${product._id}`);
                                        scrollTo(0, 0);
                                    }}
                                    className="cursor-pointer w-24 h-24 border rounded overflow-hidden"
                                >
                                    <img src={product.images[0]} alt={product.name} className="w-full h-full object-cover" />
                                </div>

                                <div>
                                    <p className="font-semibold">{product.name}</p>

                                    <div className="text-sm text-gray-500 space-y-1">
                                        <p>Size: {product.size || "N/A"}</p>
                                        <p>Color: {product.color || "N/A"}</p>

                                        <div className="flex items-center gap-2">
                                            <span>Qty:</span>

                                            <select
                                                value={qty}
                                                onChange={(e) => updateCartItem(product._id, Number(e.target.value))}
                                                className="border px-2 py-1 rounded"
                                            >
                                                {Array.from({ length: maxQty }, (_, i) => i + 1).map(num => (
                                                    <option key={num} value={num}>{num}</option>
                                                ))}
                                            </select>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <p className="text-center">
                                {currency}{(product.offerPrice * qty).toFixed(2)}
                            </p>

                            <button
                                onClick={() => removeFromCart(product._id)}
                                className="mx-auto"
                            >
                                <img src={assets.remove_icon} className="w-6 h-6" />
                            </button>

                        </div>
                    );
                })}

                <button
                    onClick={() => {
                        navigate("/products");
                        scrollTo(0, 0);
                    }}
                    className="flex items-center mt-8 gap-2 text-indigo-500"
                >
                    <img src={assets.arrow_right_icon_colored} className="w-4" />
                    Continue Shopping
                </button>

            </div>

            {/* RIGHT SIDE */}
            <div className="max-w-[360px] w-full p-5 border mt-10 md:mt-0">

                <h2 className="text-xl font-medium">Order Summary</h2>
                <hr className="my-4" />

                {/* ADDRESS */}
                <div>
                    <p className="text-sm font-medium uppercase">Delivery Address</p>

                    <div className="relative mt-2">
                        <p className="text-gray-500">
                            {selectedAddress
                                ? `${selectedAddress.street}, ${selectedAddress.city}`
                                : "No address"}
                        </p>

                        <button
                            onClick={() => setShowAddress(!showAddress)}
                            className="text-indigo-500 text-sm"
                        >
                            Change
                        </button>

                        {showAddress && (
                            <div className="absolute bg-white border w-full mt-2">

                                {addresses.map((addr, i) => (
                                    <p
                                        key={i}
                                        onClick={() => {
                                            setSelectedAddress(addr);
                                            setShowAddress(false);
                                        }}
                                        className="p-2 hover:bg-gray-100 cursor-pointer"
                                    >
                                        {addr.street}, {addr.city}
                                    </p>
                                ))}

                                <p
                                    onClick={() => navigate("/add-address")}
                                    className="text-center p-2 text-indigo-500 cursor-pointer"
                                >
                                    Add Address
                                </p>

                            </div>
                        )}
                    </div>
                </div>

                {/* PAYMENT */}
                <div className="mt-6">
                    <p className="text-sm font-medium uppercase">Payment Method</p>

                    <select
                        value={paymentOption}
                        onChange={(e) => setPaymentOption(e.target.value)}
                        className="w-full border px-3 py-2 mt-2"
                    >
                        <option value="COD">Cash On Delivery</option>
                        <option value="Online">Online Payment</option>
                    </select>
                </div>

                <hr className="my-4" />

                {/* TOTALS */}
                <div className="space-y-2 text-gray-600">
                    <p className="flex justify-between">
                        <span>Price</span><span>{currency}{subtotal.toFixed(2)}</span>
                    </p>

                    <p className="flex justify-between">
                        <span>Tax (2%)</span><span>{currency}{tax.toFixed(2)}</span>
                    </p>

                    <p className="flex justify-between font-medium text-lg">
                        <span>Total</span><span>{currency}{total.toFixed(2)}</span>
                    </p>
                </div>

                <button
                    onClick={placeOrder}
                    className="w-full py-3 mt-6 bg-indigo-500 text-white"
                >
                    {paymentOption === "COD" ? "Place Order" : "Proceed to Checkout"}
                </button>

            </div>

        </div>
    ) : null;
};

export default Cart;