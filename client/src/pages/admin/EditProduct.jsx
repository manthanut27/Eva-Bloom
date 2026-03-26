import React from 'react';
import AddProduct from './AddProduct';

// Since the Edit Product and Add Product forms share 95% of UI logic, 
// we reuse the AddProduct UI component and wrap it. 
// In a real implementation with API, this component would fetch data and pass it as initial props to AddProduct/ProductForm.
const EditProduct = () => {
  return (
    <div>
      <div className="max-w-5xl mx-auto pt-2 pb-6">
         <div className="bg-eva-surface-container-low p-4 text-sm font-sans text-eva-on-surface-variant border-l-4 border-eva-primary">
            Editing existing product: <span className="font-medium text-eva-on-surface">Lumina Gold Ring (SKU-101)</span>
         </div>
      </div>
      <AddProduct />
    </div>
  );
};

export default EditProduct;
