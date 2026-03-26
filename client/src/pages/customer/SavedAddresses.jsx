import React, { useState } from 'react';

const SavedAddresses = () => {
  const [showAddForm, setShowAddForm] = useState(false);

  return (
    <div className="min-h-screen pt-24 pb-20 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto bg-eva-surface">
      <div className="flex justify-between items-end mb-10 border-b border-eva-outline-variant/30 pb-4">
        <h1 className="text-4xl font-serif text-eva-on-surface">Saved Addresses</h1>
        {!showAddForm && (
          <button 
            onClick={() => setShowAddForm(true)}
            className="flex items-center text-sm font-sans font-medium text-eva-primary hover:text-eva-primary-container transition-colors"
          >
            + Add New Address
          </button>
        )}
      </div>

      {showAddForm && (
        <div className="bg-eva-surface-container-lowest p-8 shadow-[0_10px_40px_rgba(27,28,25,0.04)] outline outline-1 outline-eva-outline-variant/15 mb-10 animate-fade-in">
          <h2 className="text-2xl font-serif text-eva-on-surface mb-6">Add New Address</h2>
          <form className="space-y-6 font-sans">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="relative">
                <input type="text" id="first-name" required className="w-full bg-transparent border-0 border-b border-eva-outline py-2 text-eva-on-surface placeholder:text-transparent focus:ring-0 focus:border-eva-primary peer transition-colors" placeholder="First Name" />
                <label htmlFor="first-name" className="absolute left-0 top-2 text-eva-on-surface-variant/70 text-sm transition-all peer-focus:-top-4 peer-focus:text-xs peer-focus:text-eva-primary peer-required:peer-valid:-top-4 peer-required:peer-valid:text-xs tracking-wide">First Name</label>
              </div>
              <div className="relative">
                <input type="text" id="last-name" required className="w-full bg-transparent border-0 border-b border-eva-outline py-2 text-eva-on-surface placeholder:text-transparent focus:ring-0 focus:border-eva-primary peer transition-colors" placeholder="Last Name" />
                <label htmlFor="last-name" className="absolute left-0 top-2 text-eva-on-surface-variant/70 text-sm transition-all peer-focus:-top-4 peer-focus:text-xs peer-focus:text-eva-primary peer-required:peer-valid:-top-4 peer-required:peer-valid:text-xs tracking-wide">Last Name</label>
              </div>
            </div>

            <div className="relative">
              <input type="text" id="address-label" required className="w-full bg-transparent border-0 border-b border-eva-outline py-2 text-eva-on-surface placeholder:text-transparent focus:ring-0 focus:border-eva-primary peer transition-colors" placeholder="Address Label (e.g. Home, Office)" />
              <label htmlFor="address-label" className="absolute left-0 top-2 text-eva-on-surface-variant/70 text-sm transition-all peer-focus:-top-4 peer-focus:text-xs peer-focus:text-eva-primary peer-required:peer-valid:-top-4 peer-required:peer-valid:text-xs tracking-wide">Address Label (e.g., Home, Office)</label>
            </div>

            <div className="relative">
              <input type="text" id="address" required className="w-full bg-transparent border-0 border-b border-eva-outline py-2 text-eva-on-surface placeholder:text-transparent focus:ring-0 focus:border-eva-primary peer transition-colors" placeholder="Full Address" />
              <label htmlFor="address" className="absolute left-0 top-2 text-eva-on-surface-variant/70 text-sm transition-all peer-focus:-top-4 peer-focus:text-xs peer-focus:text-eva-primary peer-required:peer-valid:-top-4 peer-required:peer-valid:text-xs tracking-wide">Full Address</label>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="relative">
                <input type="text" id="city" required className="w-full bg-transparent border-0 border-b border-eva-outline py-2 text-eva-on-surface placeholder:text-transparent focus:ring-0 focus:border-eva-primary peer transition-colors" placeholder="City" />
                <label htmlFor="city" className="absolute left-0 top-2 text-eva-on-surface-variant/70 text-sm transition-all peer-focus:-top-4 peer-focus:text-xs peer-focus:text-eva-primary peer-required:peer-valid:-top-4 peer-required:peer-valid:text-xs tracking-wide">City</label>
              </div>
              <div className="relative">
                <input type="text" id="postal-code" required className="w-full bg-transparent border-0 border-b border-eva-outline py-2 text-eva-on-surface placeholder:text-transparent focus:ring-0 focus:border-eva-primary peer transition-colors" placeholder="Postal / Zip Code" />
                <label htmlFor="postal-code" className="absolute left-0 top-2 text-eva-on-surface-variant/70 text-sm transition-all peer-focus:-top-4 peer-focus:text-xs peer-focus:text-eva-primary peer-required:peer-valid:-top-4 peer-required:peer-valid:text-xs tracking-wide">Postal / Zip Code</label>
              </div>
            </div>

            <div className="flex items-center">
              <input id="set-default" type="checkbox" className="h-4 w-4 bg-transparent border-eva-outline text-eva-primary focus:ring-eva-primary-fixed focus:ring-offset-eva-surface" />
              <label htmlFor="set-default" className="ml-2 block text-eva-on-surface-variant font-sans text-sm">
                Set as default address
              </label>
            </div>

            <div className="flex space-x-4 pt-4">
              <button type="submit" className="px-8 py-3 text-sm font-medium text-eva-on-primary bg-gradient-to-br from-eva-primary to-eva-primary-container hover:opacity-90 transition-opacity uppercase tracking-widest shadow-sm">
                Save Address
              </button>
              <button type="button" onClick={() => setShowAddForm(false)} className="px-8 py-3 text-sm font-medium text-eva-on-surface border border-eva-outline/30 hover:bg-eva-surface-container-low transition-colors uppercase tracking-widest">
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-eva-surface-container-lowest p-6 shadow-[0_5px_30px_rgba(27,28,25,0.03)] outline outline-1 outline-eva-primary/40 relative">
          <div className="absolute top-6 right-6 px-2 py-1 bg-eva-primary-fixed/30 text-eva-primary text-xs font-medium uppercase tracking-widest font-sans">
            Default
          </div>
          <h3 className="font-serif text-lg text-eva-on-surface mb-1">Home</h3>
          <p className="text-eva-on-surface text-sm font-sans mb-4">Jane Doe</p>
          <p className="text-eva-on-surface-variant text-sm font-sans leading-relaxed mb-6">
            123 Atelier Way, Apt 4B<br />
            Mumbai, Maharashtra 400001<br />
            India
          </p>
          <div className="flex space-x-4 text-sm font-sans">
            <button className="text-eva-primary hover:text-eva-primary-container border-b border-transparent hover:border-eva-primary transition-colors">Edit</button>
            <button className="text-eva-on-surface-variant hover:text-eva-error border-b border-transparent hover:border-eva-error transition-colors">Delete</button>
          </div>
        </div>

        <div className="bg-eva-surface-container-lowest p-6 shadow-[0_5px_30px_rgba(27,28,25,0.03)] outline outline-1 outline-eva-outline-variant/15 hover:outline-eva-outline transition-colors relative">
          <h3 className="font-serif text-lg text-eva-on-surface mb-1">Office</h3>
          <p className="text-eva-on-surface text-sm font-sans mb-4">Jane Doe</p>
          <p className="text-eva-on-surface-variant text-sm font-sans leading-relaxed mb-6">
            45 Corporate Avenue, Floor 9<br />
            Mumbai, Maharashtra 400051<br />
            India
          </p>
          <div className="flex space-x-4 text-sm font-sans mt-auto">
            <button className="text-eva-primary hover:text-eva-primary-container border-b border-transparent hover:border-eva-primary transition-colors">Edit</button>
            <button className="text-eva-on-surface-variant hover:text-eva-error border-b border-transparent hover:border-eva-error transition-colors">Delete</button>
            <span className="text-eva-outline-variant text-xs flex items-center px-2">|</span>
            <button className="text-eva-on-surface hover:text-eva-primary transition-colors">Set as Default</button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SavedAddresses;
