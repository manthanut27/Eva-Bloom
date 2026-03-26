const fs = require('fs');
const path = require('path');

const basePath = path.join(__dirname, 'client', 'src', 'pages');

const filesToCreate = [
  'SharedWishlist.jsx',
  'auth/Login.jsx',
  'auth/Register.jsx',
  'auth/ForgotPassword.jsx',
  'customer/Checkout.jsx',
  'customer/OrderSuccess.jsx',
  'customer/OrderHistory.jsx',
  'customer/OrderDetail.jsx',
  'customer/MyWishlist.jsx',
  'customer/SavedAddresses.jsx',
  'customer/MyReturns.jsx',
  'customer/ProfileSettings.jsx',
  'admin/Dashboard.jsx',
  'admin/ProductList.jsx',
  'admin/AddProduct.jsx',
  'admin/EditProduct.jsx',
  'admin/AllOrders.jsx',
  'admin/AdminOrderDetail.jsx',
  'admin/ReturnRequests.jsx',
  'admin/Coupons.jsx',
  'admin/ReviewModeration.jsx',
  'admin/Customers.jsx',
  'admin/AuditLogs.jsx'
];

filesToCreate.forEach(file => {
  const fullPath = path.join(basePath, file);
  const dir = path.dirname(fullPath);
  
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }

  const componentName = path.basename(file, '.jsx');
  
  const content = `import React from 'react';

const ${componentName} = () => {
  return (
    <div className="min-h-screen pt-24 pb-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      <h1 className="text-4xl font-serif text-eva-on-surface mb-8">${componentName}</h1>
      <div className="bg-eva-surface-container-low rounded-lg p-8 outline outline-1 outline-eva-outline-variant/15">
        <p className="text-eva-on-surface-variant font-sans">This is the ${componentName} page.</p>
      </div>
    </div>
  );
};

export default ${componentName};
`;

  if (!fs.existsSync(fullPath)) {
    fs.writeFileSync(fullPath, content);
    console.log("Created " + file);
  } else {
    console.log("Skipped " + file + " (already exists)");
  }
});

console.log("Scaffolding complete.");
