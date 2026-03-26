import React from 'react';
import { Link } from 'react-router-dom';

const AddProduct = () => {
  return (
    <div className="max-w-5xl mx-auto pb-12">
      <div className="flex items-center mb-8 border-b border-eva-outline-variant/30 pb-4">
        <Link to="/admin/products" className="text-eva-on-surface-variant hover:text-eva-primary transition-colors mr-4">
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 19l-7-7 7-7" /></svg>
        </Link>
        <h1 className="text-3xl font-serif text-eva-on-surface">Add New Product</h1>
      </div>

      <form className="space-y-10">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            
            {/* Basic Info */}
            <section className="bg-eva-surface-container-lowest p-8 shadow-[0_5px_30px_rgba(27,28,25,0.03)] outline outline-1 outline-eva-outline-variant/15">
              <h2 className="text-xl font-serif text-eva-on-surface mb-6">Basic Information</h2>
              <div className="space-y-6 font-sans">
                <div className="relative">
                  <input type="text" id="name" required className="w-full bg-transparent border-0 border-b border-eva-outline py-2 text-eva-on-surface placeholder:text-transparent focus:ring-0 focus:border-eva-primary peer transition-colors" placeholder="Product Name" />
                  <label htmlFor="name" className="absolute left-0 top-2 text-eva-on-surface-variant/70 text-sm transition-all peer-focus:-top-4 peer-focus:text-xs peer-focus:text-eva-primary peer-required:peer-valid:-top-4 peer-required:peer-valid:text-xs tracking-wide">Product Name</label>
                </div>

                <div className="relative pt-4">
                  <textarea id="description" rows={4} required className="w-full bg-transparent border border-eva-outline p-4 text-eva-on-surface placeholder:text-transparent focus:ring-0 focus:border-eva-primary peer transition-colors resize-none" placeholder="Description" />
                  <label htmlFor="description" className="absolute left-3 top-0 px-1 bg-eva-surface-container-lowest text-eva-on-surface-variant/70 text-sm transition-all peer-focus:-top-2 peer-focus:text-xs peer-focus:text-eva-primary peer-required:peer-valid:-top-2 peer-required:peer-valid:text-xs tracking-wide cursor-text">Description</label>
                </div>
              </div>
            </section>

            {/* Media */}
            <section className="bg-eva-surface-container-lowest p-8 shadow-[0_5px_30px_rgba(27,28,25,0.03)] outline outline-1 outline-eva-outline-variant/15">
              <h2 className="text-xl font-serif text-eva-on-surface mb-6">Media Gallery</h2>
              <div className="border-2 border-dashed border-eva-outline-variant/50 p-12 text-center hover:bg-eva-surface-container-low/50 transition-colors cursor-pointer group">
                <div className="w-12 h-12 mx-auto bg-eva-surface-container-high rounded-full flex items-center justify-center mb-4 group-hover:bg-eva-primary-fixed/30 transition-colors">
                  <svg className="w-6 h-6 text-eva-on-surface-variant group-hover:text-eva-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" /></svg>
                </div>
                <p className="text-eva-on-surface font-sans font-medium text-sm mb-1">Click to upload or drag and drop</p>
                <p className="text-eva-on-surface-variant font-sans text-xs">High resolution JPG or WebP (max 10 images)</p>
              </div>
            </section>

             {/* Variants */}
             <section className="bg-eva-surface-container-lowest p-8 shadow-[0_5px_30px_rgba(27,28,25,0.03)] outline outline-1 outline-eva-outline-variant/15">
              <div className="flex justify-between items-center mb-6">
                 <h2 className="text-xl font-serif text-eva-on-surface">Variants (SKUs)</h2>
                 <button type="button" className="text-eva-primary text-sm font-sans hover:text-eva-primary-container">+ Add Variant</button>
              </div>
              
              <div className="border border-eva-outline-variant/30 p-4 font-sans text-sm space-y-4">
                 <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="relative">
                      <input type="text" placeholder="Size (e.g. 6)" className="w-full bg-transparent border-0 border-b border-eva-outline py-2 text-eva-on-surface focus:ring-0 focus:border-eva-primary" />
                    </div>
                    <div className="relative">
                      <input type="text" placeholder="Metal (e.g. Gold)" className="w-full bg-transparent border-0 border-b border-eva-outline py-2 text-eva-on-surface focus:ring-0 focus:border-eva-primary" />
                    </div>
                    <div className="relative">
                      <input type="number" placeholder="Price (₹)" className="w-full bg-transparent border-0 border-b border-eva-outline py-2 text-eva-on-surface focus:ring-0 focus:border-eva-primary" />
                    </div>
                    <div className="relative">
                      <input type="number" placeholder="Stock Qty" className="w-full bg-transparent border-0 border-b border-eva-outline py-2 text-eva-on-surface focus:ring-0 focus:border-eva-primary" />
                    </div>
                 </div>
              </div>
            </section>
          </div>

          <div className="space-y-8">
            {/* Classification */}
            <section className="bg-eva-surface-container-lowest p-8 shadow-[0_5px_30px_rgba(27,28,25,0.03)] outline outline-1 outline-eva-outline-variant/15">
              <h2 className="text-xl font-serif text-eva-on-surface mb-6 border-b border-eva-outline-variant/30 pb-4">Organization</h2>
              <div className="space-y-6 font-sans">
                 <div className="relative">
                  <select className="w-full bg-transparent border-0 border-b border-eva-outline py-2 text-eva-on-surface focus:ring-0 focus:border-eva-primary appearance-none cursor-pointer">
                    <option value="" disabled selected>Select Category</option>
                    <option>Rings</option>
                    <option>Necklaces</option>
                    <option>Earrings</option>
                  </select>
                </div>
                <div className="relative">
                  <input type="text" required className="w-full bg-transparent border-0 border-b border-eva-outline py-2 text-eva-on-surface placeholder:text-transparent focus:ring-0 focus:border-eva-primary peer transition-colors" placeholder="Material (e.g. 18k Gold)" />
                  <label className="absolute left-0 top-2 text-eva-on-surface-variant/70 text-sm transition-all peer-focus:-top-4 peer-focus:text-xs peer-focus:text-eva-primary peer-required:peer-valid:-top-4 peer-required:peer-valid:text-xs tracking-wide">Material Details</label>
                </div>
                <div className="relative">
                  <input type="number" required className="w-full bg-transparent border-0 border-b border-eva-outline py-2 text-eva-on-surface placeholder:text-transparent focus:ring-0 focus:border-eva-primary peer transition-colors" placeholder="Weight (g)" />
                  <label className="absolute left-0 top-2 text-eva-on-surface-variant/70 text-sm transition-all peer-focus:-top-4 peer-focus:text-xs peer-focus:text-eva-primary peer-required:peer-valid:-top-4 peer-required:peer-valid:text-xs tracking-wide">Weight in Grams</label>
                </div>
              </div>
            </section>

             {/* Status */}
             <section className="bg-eva-surface-container-lowest p-8 shadow-[0_5px_30px_rgba(27,28,25,0.03)] outline outline-1 outline-eva-outline-variant/15">
              <h2 className="text-xl font-serif text-eva-on-surface mb-6 border-b border-eva-outline-variant/30 pb-4">Visibility</h2>
              <div className="space-y-4 font-sans text-sm">
                <label className="flex items-center justify-between cursor-pointer">
                  <span className="text-eva-on-surface">Active Status</span>
                  <div className="w-10 h-5 rounded-full relative bg-eva-primary transition-colors">
                    <span className="absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full transition-transform translate-x-5"></span>
                  </div>
                </label>
                <label className="flex items-center justify-between cursor-pointer">
                  <span className="text-eva-on-surface">Featured on Home</span>
                  <div className="w-10 h-5 rounded-full relative bg-eva-outline-variant/50 transition-colors">
                    <span className="absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full transition-transform translate-x-0"></span>
                  </div>
                </label>
              </div>
            </section>
          </div>
        </div>

        <div className="flex justify-end gap-4 border-t border-eva-outline-variant/30 pt-6">
           <Link to="/admin/products" className="px-8 py-3 text-sm font-medium text-eva-on-surface border border-eva-outline/30 hover:bg-eva-surface-container-low transition-colors uppercase tracking-widest font-sans">
              Discard
           </Link>
           <button type="submit" className="px-8 py-3 text-sm font-medium text-eva-on-primary bg-gradient-to-br from-eva-primary to-eva-primary-container hover:opacity-90 transition-opacity uppercase tracking-widest shadow-sm font-sans">
              Save Product
           </button>
        </div>
      </form>
    </div>
  );
};

export default AddProduct;
