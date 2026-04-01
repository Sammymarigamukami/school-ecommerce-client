import { createContext, useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { dummyProducts } from "../assets/assets";
import toast from "react-hot-toast";
import axios from "axios";

axios.defaults.withCredentials = true;
axios.defaults.baseURL = import.meta.env.VITE_BACKEND_URL;

export const AppContext = createContext();

export const AppContextProvider = ({children})=>{

    const currency = import.meta.env.VITE_CURRENCY;


    const navigate = useNavigate();// Initializes the map function from react-router-dom to allow programmatic navigation
    const [user, setUser] = useState(null)// Manages the current logged-in user's data
    const [isSeller, setIsSeller] = useState(false)// a boolean state indicating if the current user has seller privileges
    const [showUserLogin, setShowUserLogin] = useState(false)// controls the visibility of a user login interface
    const [products, setProducts] = useState([])
    const [searchQuery, setSearchQuery] = useState("")

    // fetch seller status
    const fetchSeller = async ()=> {
        try {
            const {data} = await axios.get('/api/seller/is-auth')
            if(data.success){
                setIsSeller(true)
            } else {
                setIsSeller(false)
            }
        } catch (error) {
            setIsSeller(false)
        }
    }

    // Fetch User Auth Status , User Data and Cart Items
    const fetchUser = async ()=>{
        try {
            const  {data}  = await axios.get('/api/user/is-auth');
            if (data.success && data.user) {
                setUser(data.user);
                console.log("USer fetched on refresh:",data.user)
            } else {
                setUser(null);
                console.log(" User not authorized or session expired");
            }
        } catch (error) {
            console.error("Error fetching user data:", error.message);
            toast.error("Session expired, Please login again")
            setCartItems({});
            setUser(null)
        }
    }


    // fetch All Product

    const fetchProducts = async ()=>{
        try {
            const { data } = await axios.get('/api/product/list')
            if(data.success){
                setProducts(data.products)
                console.log("Products fetched:", data.products);
            } else {
                toast.error(data.message)
            }
        } catch (error) {
            toast.error(error.message)
        }
    }

    // Cart State Management
    const [cartItems, setCartItems] = useState(() => {
        try {
            const storedCart = localStorage.getItem("cartItems");
            return storedCart ? JSON.parse(storedCart) : {};
          } catch (error) {
            console.error("Cart parse error:", error);
            return {};
        }
    });

    useEffect(() => {
        try {
            localStorage.setItem("cartItems", JSON.stringify(cartItems));
          } catch (error) {
            console.error("Cart save error:", error);
        }
    }, [cartItems]);

    // Add Product to cart
    const addToCart = (itemId) => {
        if (!itemId) return;

        setCartItems((prev) => {
            const updated = { ...prev };
            updated[itemId] = (updated[itemId] || 0) + 1;
            return updated;
        });

        toast.success("Added to cart");
    };


    // update cart Item quantity
    const updateCartItem = (itemId, quantity) => {
        if (!itemId) return;

        setCartItems((prev) => {
            const updated = { ...prev };

            if (quantity <= 0) {
                delete updated[itemId];
            } else {
                updated[itemId] = quantity;
            }

            return updated;
        });

        toast.success("Cart updated");
    };

    //Remove product from Cart
    const removeFromCart = (itemId) => {
        if (!itemId) return;

        setCartItems((prev) => {
            const updated = { ...prev };

            if (!updated[itemId]) return prev;

            updated[itemId] -= 1;

            if (updated[itemId] <= 0) {
                delete updated[itemId];
            }

            return updated;
        });

        toast.success("Removed from cart");
    };

    // Get cart item Count
    const getCartCount = () => {
        return Object.values(cartItems).reduce((acc, qty) => acc + qty, 0);
    };

    // Get Cart Total Amount
    const getCartAmount = () => {
        return Object.entries(cartItems).reduce((total, [itemId, qty]) => {
            const product = products.find((p) => p._id === itemId);

            if (!product || qty <= 0) return total;

            return total + product.offerPrice * qty;
        }, 0).toFixed(2);
    };

    useEffect(()=>{
        fetchUser()
        fetchSeller()
        fetchProducts()
    },[])

    const clearCart = () => {
        setCartItems({});
        toast.success("Cart cleared");
    };

    const value = {navigate, user, setUser, setIsSeller, isSeller, 
        showUserLogin, setShowUserLogin, products, currency, addToCart,
         updateCartItem, removeFromCart, cartItems, searchQuery, setSearchQuery,
         getCartAmount, getCartCount, axios, fetchProducts, clearCart
    }

    return <AppContext.Provider value={value}>
        {children}
        
    </AppContext.Provider>
}

export const useAppContext = () =>{
    return useContext(AppContext)
}
