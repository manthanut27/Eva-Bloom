import React, { useState } from 'react';

const ProfileSettings = () => {
  const [formData, setFormData] = useState({
    fullName: 'Jane Doe',
    phoneNumber: '+91 98765 43210',
    email: 'jane.doe@example.com'
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    // Save logic
  };

  return (
    <div className="min-h-screen pt-24 pb-20 px-4 sm:px-6 lg:px-8 max-w-3xl mx-auto bg-eva-surface">
      <h1 className="text-4xl font-serif text-eva-on-surface mb-10 border-b border-eva-outline-variant/30 pb-4">Profile Settings</h1>

      <div className="bg-eva-surface-container-lowest p-8 shadow-[0_10px_40px_rgba(27,28,25,0.04)] outline outline-1 outline-eva-outline-variant/15">
        <form className="space-y-8 font-sans" onSubmit={handleSubmit}>
          
          <div className="space-y-6">
            <h2 className="text-xl font-serif text-eva-on-surface mb-6">Personal details</h2>
            
            <div className="relative">
              <input
                id="fullName"
                name="fullName"
                type="text"
                required
                className="w-full bg-transparent border-0 border-b border-eva-outline py-2 text-eva-on-surface placeholder:text-transparent focus:ring-0 focus:border-eva-primary peer transition-colors"
                placeholder="Full Name"
                value={formData.fullName}
                onChange={handleChange}
              />
              <label htmlFor="fullName" className="absolute left-0 top-2 text-eva-on-surface-variant/70 text-sm transition-all peer-focus:-top-4 peer-focus:text-xs peer-focus:text-eva-primary peer-required:peer-valid:-top-4 peer-required:peer-valid:text-xs tracking-wide">
                Full Name
              </label>
            </div>

            <div className="relative">
              <input
                id="phoneNumber"
                name="phoneNumber"
                type="tel"
                className="w-full bg-transparent border-0 border-b border-eva-outline py-2 text-eva-on-surface placeholder:text-transparent focus:ring-0 focus:border-eva-primary peer transition-colors"
                placeholder="Phone Number"
                value={formData.phoneNumber}
                onChange={handleChange}
              />
              <label htmlFor="phoneNumber" className="absolute left-0 top-2 text-eva-on-surface-variant/70 text-sm transition-all peer-focus:-top-4 peer-focus:text-xs peer-focus:text-eva-primary peer-required:peer-valid:-top-4 peer-required:peer-valid:text-xs tracking-wide">
                Phone Number
              </label>
            </div>
          </div>

          <div className="space-y-6 pt-6 border-t border-eva-outline-variant/30">
            <h2 className="text-xl font-serif text-eva-on-surface mb-6">Account email</h2>
            <div className="relative opacity-60">
              <input
                id="email"
                type="email"
                disabled
                className="w-full bg-transparent border-0 border-b border-eva-outline py-2 text-eva-on-surface focus:ring-0 cursor-not-allowed"
                value={formData.email}
              />
              <label className="absolute left-0 -top-4 text-xs text-eva-on-surface-variant tracking-wide">
                Email Address
              </label>
            </div>
            <p className="text-xs text-eva-on-surface-variant">To change your email address, please contact Concierge.</p>
          </div>

          <div className="pt-8">
            <button
              type="submit"
              className="px-10 flex justify-center py-3 border border-transparent rounded-none shadow-sm text-sm font-medium text-eva-on-primary bg-gradient-to-br from-eva-primary to-eva-primary-container hover:opacity-90 transition-opacity focus:outline-none uppercase tracking-widest"
            >
              Save Changes
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ProfileSettings;
