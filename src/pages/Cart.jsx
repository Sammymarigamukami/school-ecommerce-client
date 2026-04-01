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
    clearCart
  } = useAppContext();

  // --- UI & Selection States ---
  const [addresses, setAddresses] = useState([]);
  const [showAddress, setShowAddress] = useState(false);
  const [selectedAddress, setSelectedAddress] = useState(null);
  const [paymentOption, setPaymentOption] = useState("COD");
  const [selections, setSelections] = useState({});

  // --- M-Pesa Modal States ---
  const [showMpesaModal, setShowMpesaModal] = useState(false);
  const [mpesaPhone, setMpesaPhone] = useState("");

  // Convert cartItems object to array
  const cartArray = Object.entries(cartItems)
    .map(([id, qty]) => {
      const product = products.find(p => p._id === id);
      if (!product || qty <= 0) return null;
      return { ...product, quantity: qty };
    })
    .filter(Boolean);

  const subtotal = Number(getCartAmount());
  const tax = subtotal * 0.02;
  const total = subtotal + tax;

  // Set default selections (size/color)
  useEffect(() => {
    const defaults = {};
    cartArray.forEach(item => {
      if (!selections[item._id]) {
        defaults[item._id] = {
          size: item.sizes?.[0] || "Standard",
          color: item.colors?.[0] || "Default"
        };
      }
    });
    if (Object.keys(defaults).length > 0) {
      setSelections(prev => ({ ...prev, ...defaults }));
    }
  }, [cartArray]);

  // Sync user phone to M-Pesa input
  useEffect(() => {
    if (user?.phone) setMpesaPhone(user.phone);
    if (user) getUserAddress();
  }, [user]);

  const handleUpdateSelection = (id, field, value) => {
    setSelections(prev => ({
      ...prev,
      [id]: { ...prev[id], [field]: value }
    }));
  };

  const getUserAddress = async () => {
    try {
      const { data } = await axios.get('/api/address/get');
      if (data.success) {
        setAddresses(data.addresses);
        if (data.addresses.length > 0) setSelectedAddress(data.addresses[0]);
      }
    } catch (error) {
      toast.error("Error fetching addresses");
    }
  };

  // --- ORDER EXECUTION LOGIC ---
// --- ORDER EXECUTION LOGIC ---
  const executeOrder = async (method, phoneOverride = null) => {
    const userId = user?._id || localStorage.getItem('userId');
    if (!userId) return toast.error("Please login to checkout");

    const items = cartArray.map(item => ({
      product: item._id,
      name: item.name,
      price: item.offerPrice,
      quantity: item.quantity,
      image: item.images[0],
      size: selections[item._id]?.size,
      color: selections[item._id]?.color,
    }));

    // EXACT PAYLOAD STRUCTURE FOR BACKEND
    const payload = {
      phone: phoneOverride || mpesaPhone || selectedAddress.phone, 
      paymentType: method === "COD" ? "COD" : "onlinePayment",
      items: items,
      amount: total.toFixed(2),
      address: {
        fullName: `${selectedAddress.firstName} ${selectedAddress.lastName}`, 
        county: selectedAddress.state, 
        city: selectedAddress.city,
        street: selectedAddress.street,
        landmark: selectedAddress.zipcode || "N/A" 
      }
    };

    try {
      if (method === "COD") {
        const { data } = await axios.post('/api/order/cod', payload);
        if (data.success) {
          toast.success("Order placed successfully!");
          clearCart();
          navigate("/my-orders");
        }
      } else {
        toast.loading("Sending M-Pesa Prompt...");
        const { data } = await axios.post('/api/stkpush/initiatePayment', payload);
        toast.dismiss();
        
        if (data.success) {
          toast.success("STK Push sent! Enter PIN on your phone.");
          setShowMpesaModal(false);
          clearCart(); // Added clearCart here as well for successful payments
          navigate("/my-orders");
        } else {
          toast.error(data.message || "M-Pesa initialization failed");
        }
      }
    } catch (error) {
      toast.dismiss();
      console.error("Order Error:", error);
      toast.error(error.response?.data?.message || "Server Error");
    }
  };

  const handleCheckoutClick = () => {
    if (cartArray.length === 0) return toast.error("Cart is empty");
    if (!selectedAddress) return toast.error("Please select a delivery address");

    if (paymentOption === "Online") {
      setShowMpesaModal(true);
    } else {
      executeOrder("COD");
    }
  };

  if (cartArray.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-40">
        <img src={assets.cart_icon} className="w-20 opacity-20 mb-4" alt="" />
        <h1 className="text-2xl font-bold text-gray-400">Your cart is empty</h1>
        <button onClick={() => navigate("/products")} className="mt-6 bg-primary text-white px-8 py-3 rounded-full">
          Start Shopping
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col lg:flex-row mt-10 gap-10 px-4 md:px-10 mb-20 relative">
      
      {/* --- LEFT: PRODUCT LIST --- */}
      <div className="flex-1">
        <h1 className="text-2xl font-semibold mb-8 border-b pb-4">
          Shopping Cart ({getCartCount()} items)
        </h1>

        <div className="space-y-6">
          {cartArray.map((product) => (
            <div key={product._id} className="flex gap-4 md:gap-6 border-b pb-6 items-start">
              <div className="w-24 h-32 flex-shrink-0">
                <img src={product.images[0]} className="w-full h-full object-cover rounded" alt={product.name} />
              </div>

              <div className="flex-1">
                <div className="flex justify-between">
                  <p className="font-bold text-lg">{product.name}</p>
                  <p className="font-bold text-lg">{currency}{(product.offerPrice * product.quantity).toFixed(2)}</p>
                </div>
                
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mt-4">
                  <div className="flex flex-col gap-1">
                    <label className="text-xs text-gray-400 uppercase font-bold">Size</label>
                    <select
                      value={selections[product._id]?.size}
                      onChange={(e) => handleUpdateSelection(product._id, 'size', e.target.value)}
                      className="border rounded p-1 text-sm bg-white"
                    >
                      {product.sizes?.map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </div>

                  <div className="flex flex-col gap-1">
                    <label className="text-xs text-gray-400 uppercase font-bold">Color</label>
                    <select
                      value={selections[product._id]?.color}
                      onChange={(e) => handleUpdateSelection(product._id, 'color', e.target.value)}
                      className="border rounded p-1 text-sm bg-white capitalize"
                    >
                      {product.colors?.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </div>

                  <div className="flex flex-col gap-1">
                    <label className="text-xs text-gray-400 uppercase font-bold">Quantity</label>
                    <select
                      value={product.quantity}
                      onChange={(e) => updateCartItem(product._id, Number(e.target.value))}
                      className="border rounded p-1 text-sm bg-white"
                    >
                      {[...Array(10)].map((_, i) => <option key={i+1} value={i+1}>{i+1}</option>)}
                    </select>
                  </div>
                </div>

                <button 
                  onClick={() => removeFromCart(product._id)}
                  className="mt-4 text-red-500 text-sm flex items-center gap-1 hover:underline"
                >
                  <img src={assets.remove_icon} className="w-4" alt="" /> Remove Item
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* --- RIGHT: ORDER SUMMARY --- */}
      <div className="lg:w-96">
        <div className="bg-gray-50 p-6 rounded-xl border border-gray-100 sticky top-24">
          <h2 className="text-xl font-bold mb-6">Order Summary</h2>
          
          <div className="space-y-4 text-sm text-gray-600 pb-6 border-b">
            <div className="flex justify-between"><span>Subtotal</span><span>{currency}{subtotal.toFixed(2)}</span></div>
            <div className="flex justify-between"><span>Tax (2%)</span><span>{currency}{tax.toFixed(2)}</span></div>
            <div className="flex justify-between font-bold text-lg text-black pt-2">
              <span>Total</span><span>{currency}{total.toFixed(2)}</span>
            </div>
          </div>

          {/* Address Section */}
          <div className="mt-6">
            <p className="text-xs font-bold text-gray-400 uppercase mb-2">Delivery Address</p>
            {selectedAddress ? (
              <div className="p-3 bg-white border rounded text-sm relative">
                <p className="font-bold">{selectedAddress.fullName}</p>
                <p className="text-gray-500">{selectedAddress.street}, {selectedAddress.city}</p>
                <button 
                  onClick={() => setShowAddress(!showAddress)}
                  className="text-primary text-xs absolute top-3 right-3 underline"
                >
                  Change
                </button>
              </div>
            ) : (
              <button onClick={() => navigate("/add-address")} className="w-full py-2 border-dashed border-2 text-gray-400 text-sm rounded">
                + Add Address
              </button>
            )}
            
            {showAddress && (
              <div className="mt-2 bg-white border rounded-md shadow-lg max-h-40 overflow-y-auto z-10 relative">
                {addresses.map((addr, i) => (
                  <div 
                    key={i} 
                    onClick={() => { setSelectedAddress(addr); setShowAddress(false); }}
                    className="p-3 border-b last:border-0 hover:bg-gray-50 cursor-pointer text-sm"
                  >
                    {addr.street}, {addr.city}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Payment Method */}
          <div className="mt-8 flex flex-col gap-3">
            <p className="text-xs font-bold text-gray-400 uppercase">Payment Method</p>
            <div className="flex gap-3">
              <div 
                onClick={() => setPaymentOption("COD")}
                className={`flex-1 p-3 border rounded-lg cursor-pointer text-center transition-all ${paymentOption === 'COD' ? 'border-primary bg-primary/5 text-primary' : 'border-gray-200'}`}
              >
                <p className="text-sm font-bold">COD</p>
              </div>
              <div 
                onClick={() => setPaymentOption("Online")}
                className={`flex-1 p-3 border rounded-lg cursor-pointer text-center transition-all ${paymentOption === 'Online' ? 'border-primary bg-primary/5 text-primary' : 'border-gray-200'}`}
              >
                <p className="text-sm font-bold">Online</p>
              </div>
            </div>
          </div>

          <button
            onClick={handleCheckoutClick}
            className={`w-full py-4 mt-8 rounded-lg font-bold text-white shadow-lg transition-all active:scale-95 ${paymentOption === 'COD' ? 'bg-green-600' : 'bg-primary'}`}
          >
            {paymentOption === "COD" ? "PLACE COD ORDER" : "PAY NOW"}
          </button>
        </div>
      </div>

      {/* --- M-PESA POPUP MODAL --- */}
      {showMpesaModal && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-[100] px-4 backdrop-blur-sm">
          <div className="bg-white p-8 rounded-2xl shadow-2xl w-full max-w-md border border-gray-100">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold text-gray-800">M-Pesa Checkout</h3>
              <button onClick={() => setShowMpesaModal(false)} className="text-gray-400 hover:text-black transition-colors">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>
            
            <div className="mb-6 p-4 bg-green-50 rounded-lg border border-green-100">
              <p className="text-sm text-green-800">
                You are paying <strong>{currency}{total.toFixed(2)}</strong>. Please confirm your M-Pesa number below to receive the STK prompt.
              </p>
            </div>

            <div className="space-y-5">
              <div>
                <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">M-Pesa Phone Number</label>
                <input 
                  type="number"
                  placeholder="0712345678"
                  className="w-full border-2 border-gray-100 p-3 rounded-xl mt-2 focus:border-primary outline-none transition-all text-lg tracking-widest"
                  value={mpesaPhone}
                  onChange={(e) => setMpesaPhone(e.target.value)}
                />
              </div>

              <div className="flex gap-4 pt-2">
                <button 
                  onClick={() => setShowMpesaModal(false)}
                  className="flex-1 py-3 text-gray-500 font-semibold hover:text-gray-700"
                >
                  Cancel
                </button>
                <button 
                  onClick={() => executeOrder("Online", mpesaPhone)}
                  className="flex-[2] py-4 bg-green-600 text-white rounded-xl font-bold shadow-lg hover:bg-green-700 transition-all active:scale-95"
                >
                  SEND PROMPT
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Cart;