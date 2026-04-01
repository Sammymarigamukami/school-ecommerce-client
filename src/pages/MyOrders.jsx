import React, { useState, useEffect } from 'react';
import { useAppContext } from '../context/AppContext';
import { useNavigate } from 'react-router-dom'; // Ensure Navigate is imported
import toast from 'react-hot-toast';

const MyOrders = () => {
  const [myOrders, setMyOrders] = useState([]);
  const { currency, axios, user } = useAppContext();
  const navigate = useNavigate();

  const fetchMyOrders = async () => {
    try {
      const { data } = await axios.get('/api/order/user');
      if (data.success) {
        // Since backend already sorts by newest, we just set the data
        setMyOrders(data.orders);
      }
    } catch (error) {
      toast.error("Failed to load orders");
    }
  };

  useEffect(() => {
    if (user) fetchMyOrders();
  }, [user]);

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'delivered': return 'text-green-600 bg-green-50';
      case 'shipped': return 'text-blue-600 bg-blue-50';
      case 'order placed': return 'text-orange-600 bg-orange-50';
      case 'cancelled': return 'text-red-600 bg-red-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  };

  return (
    <div className="mt-16 pb-16 px-4 md:px-10 max-w-6xl mx-auto">
      <div className="mb-10">
        <h1 className="text-3xl font-bold text-gray-800">My Orders</h1>
        <p className="text-gray-500 mt-2">Track and manage your recent purchases</p>
        <div className="w-20 h-1.5 bg-primary mt-4 rounded-full"></div>
      </div>

      <div className="space-y-8">
        {myOrders.length > 0 ? myOrders.map((order) => (
          <div key={order._id} className="bg-white border border-gray-200 rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-shadow">
            
            {/* Order Summary Header */}
            <div className="bg-gray-50 px-6 py-4 border-b flex flex-wrap justify-between items-center gap-4">
              <div className="flex gap-6 text-sm">
                <div>
                  <p className="text-gray-400 uppercase text-[10px] font-bold tracking-widest">Order Placed</p>
                  <p className="font-medium">{new Date(order.createdAt).toLocaleDateString()}</p>
                </div>
                <div>
                  <p className="text-gray-400 uppercase text-[10px] font-bold tracking-widest">Total Amount</p>
                  {/* Fixed field name from totalAmount to amount */}
                  <p className="font-bold text-primary">{currency}{order.amount || order.totalAmount}</p>
                </div>
                <div>
                  <p className="text-gray-400 uppercase text-[10px] font-bold tracking-widest">Status</p>
                  <span className={`px-2 py-0.5 rounded-full text-[11px] font-bold uppercase ${getStatusColor(order.status)}`}>
                    {order.status}
                  </span>
                </div>
              </div>
              
              <div className="text-right">
                <p className="text-gray-400 text-[10px] font-bold uppercase tracking-widest">Order ID</p>
                <p className="text-xs font-mono text-gray-600">#{order._id.slice(-8)}</p>
              </div>
            </div>

            {/* Order Items */}
            <div className="divide-y divide-gray-100">
              {order.items.map((item, idx) => (
                <div key={idx} className="p-6 flex flex-col md:flex-row gap-6 items-center">
                  <img 

                    src={item.product?.images?.[0] || item.image} 
                    alt={item.product?.name || item.name} 
                    className="w-24 h-24 object-cover rounded-lg border bg-gray-50"
                  />
                  
                  <div className="flex-1 text-center md:text-left">
                    {/* Fallback for name if product population fails */}
                    <h3 className="text-lg font-bold text-gray-800">{item.product?.name || item.name || "Product details unavailable"}</h3>
                    <div className="flex flex-wrap justify-center md:justify-start gap-4 mt-2 text-sm text-gray-500">
                      <p>Qty: <span className="text-gray-800 font-medium">{item.quantity}</span></p>
                      {item.size && <p>Size: <span className="text-gray-800 font-medium">{item.size}</span></p>}
                    </div>
                  </div>

                  <div className="flex flex-col items-center md:items-end gap-2">
                    {/* Fallback for price calculation */}
                    <p className="text-lg font-bold text-gray-800">
                      {currency}{((item.product?.offerPrice || item.price || 0) * item.quantity).toFixed(2)}
                    </p>
                    <button 
                      onClick={() => navigate(`/product/${item.product?._id || item.product}`)}
                      className="text-sm font-medium text-primary hover:text-primary/80 transition-colors">
                      View Product
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Footer / Payment Info */}
            <div className="px-6 py-4 bg-gray-50/50 border-t flex flex-col md:flex-row justify-between items-center gap-4">
              <div className="flex items-center gap-2">
                {/* Changed 'paid' to 'isPaid' to match your Schema */}
                <div className={`w-2.5 h-2.5 rounded-full ${order.isPaid ? 'bg-green-500' : 'bg-red-500'}`}></div>
                <p className="text-sm font-medium text-gray-700">
                  Payment: {order.isPaid ? 'Confirmed' : 'Pending/Failed'} ({order.paymentType})
                </p>
              </div>
              
              <div className="flex gap-4">
                <button 
                  onClick={fetchMyOrders}
                  className="px-4 py-2 text-sm font-bold border rounded-lg hover:bg-white transition-all"
                >
                  Refresh Status
                </button>
                <button className="px-4 py-2 text-sm font-bold bg-primary text-white rounded-lg hover:opacity-90 transition-all">
                  Get Support
                </button>
              </div>
            </div>
          </div>
        )) : (
          <div className="text-center py-20 bg-gray-50 rounded-3xl border-2 border-dashed">
            <p className="text-gray-400">You haven't placed any orders yet.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default MyOrders;