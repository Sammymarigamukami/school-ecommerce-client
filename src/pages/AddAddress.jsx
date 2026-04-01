import React, { useState } from 'react';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import { assets } from '../assets/assets';
import { useAppContext } from '../context/AppContext';

const InputField = ({ type, placeholder, name, handleChange, value }) => (
  <input
    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg outline-none
    text-gray-700 focus:border-primary focus:ring-1 focus:ring-primary transition shadow-sm"
    type={type}
    placeholder={placeholder}
    onChange={handleChange}
    name={name}
    value={value}
    required
  />
);

const AddAddress = () => {
  const navigate = useNavigate();
  const { axios } = useAppContext(); 

  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    country: 'Kenya', // Default value
    street: '',
    city: '',
    state: 'Nairobi', 
    zipcode: '',
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const onSubmitHandler = async (e) => {
    e.preventDefault();
    try {
      // Payload structure: { address: { ...fields } }
      const payload = { address: formData };
      
      const { data } = await axios.post('/api/address/add', payload);
      
      if (data.success) {
        toast.success("Address saved successfully!");
        navigate('/cart');
      } else {
        toast.error(data.message || "Failed to save address");
      }
    } catch (error) {
      console.error('Error adding address:', error);
      toast.error(error.response?.data?.message || 'Server Error');
    }
  };

  return (
    <div className="mt-16 pb-16 px-4 md:px-10 max-w-6xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl md:text-3xl font-bold text-gray-800">
          Add Shipping <span className="text-primary">Address</span>
        </h1>
        <p className="text-gray-500 mt-2">Where should we deliver your herbal products?</p>
      </div>

      <div className="flex flex-col-reverse md:flex-row items-start justify-between gap-12">
        <div className="w-full max-w-lg">
          <form className="space-y-4" onSubmit={onSubmitHandler}>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <InputField
                handleChange={handleChange}
                value={formData.firstName}
                name="firstName"
                type="text"
                placeholder="First Name"
              />
              <InputField
                handleChange={handleChange}
                value={formData.lastName}
                name="lastName"
                type="text"
                placeholder="Last Name"
              />
            </div>

            {/* Country Select Field */}
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">Country</label>
              <select
                name="country"
                value={formData.country}
                onChange={handleChange}
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg outline-none text-gray-700 focus:border-primary shadow-sm bg-white"
              >
                <option value="Kenya">Kenya</option>
                <option value="Uganda">Uganda</option>
                <option value="Tanzania">Tanzania</option>
                <option value="Rwanda">Rwanda</option>
                <option value="United States">United States</option>
              </select>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <InputField
                handleChange={handleChange}
                value={formData.email}
                name="email"
                type="email"
                placeholder="Email Address"
              />
              <InputField
                handleChange={handleChange}
                value={formData.phone}
                name="phone"
                type="text"
                placeholder="Phone (e.g. 0712345678)"
              />
            </div>

            <InputField
              handleChange={handleChange}
              value={formData.street}
              name="street"
              type="text"
              placeholder="Street / Apartment / Office"
            />

            <div className="grid grid-cols-2 gap-4">
              <InputField
                handleChange={handleChange}
                value={formData.city}
                name="city"
                type="text"
                placeholder="City / Town"
              />
              <select
                name="state"
                value={formData.state}
                onChange={handleChange}
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg outline-none text-gray-700 focus:border-primary shadow-sm bg-white"
              >
                <option value="Nairobi">Nairobi</option>
                <option value="Mombasa">Mombasa</option>
                <option value="Kiambu">Kiambu</option>
                <option value="Nakuru">Nakuru</option>
                <option value="Kisumu">Kisumu</option>
              </select>
            </div>

            <InputField
              handleChange={handleChange}
              value={formData.zipcode}
              name="zipcode"
              type="text"
              placeholder="Zip Code"
            />

            <button
              type="submit"
              className="w-full mt-4 bg-primary text-white py-4 rounded-xl font-bold shadow-lg hover:bg-primary/90 transition-all active:scale-95 uppercase tracking-wider"
            >
              Save & Proceed to Checkout
            </button>
          </form>
        </div>

        <div className="hidden md:block w-full max-w-sm">
          <img
            src={assets.add_address_iamge}
            className="w-full h-auto rounded-2xl shadow-sm"
            alt="Delivery Illustration"
          />
        </div>
      </div>
    </div>
  );
};

export default AddAddress;