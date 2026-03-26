import { Link } from 'react-router-dom';


const wishlistItems = [
  { id: 1, name: 'Lumina Gold Ring', price: '₹ 45,000', image: 'https://images.unsplash.com/photo-1605100804763-247f67b254a4?auto=format&fit=crop&q=80&w=400', inStock: true },
  { id: 2, name: 'Eternity Diamond Necklace', price: '₹ 1,20,000', image: 'https://images.unsplash.com/photo-1599643478512-32b0dd821422?auto=format&fit=crop&q=80&w=400', inStock: false },
  { id: 3, name: 'Aura Pearl Earrings', price: '₹ 32,500', image: 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&q=80&w=400', inStock: true },
];

const MyWishlist = () => {
  return (
    <div className="min-h-screen pt-24 pb-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto bg-eva-surface">
      <div className="flex justify-between items-end mb-10 border-b border-eva-outline-variant/30 pb-4">
        <h1 className="text-4xl font-serif text-eva-on-surface">My Wishlist</h1>
        <button className="flex items-center text-sm font-sans font-medium text-eva-primary hover:text-eva-primary-container transition-colors">
          <svg className="w-4 h-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" /></svg>
          Share Wishlist
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
        {wishlistItems.map((item) => (
          <div key={item.id} className="group relative bg-eva-surface-container-lowest p-4 shadow-[0_5px_30px_rgba(27,28,25,0.03)] outline outline-1 outline-eva-outline-variant/15 hover:outline-eva-primary/30 transition-all duration-300">
            <button className="absolute top-6 right-6 z-20 text-eva-on-surface-variant hover:text-eva-error transition-colors p-1 bg-eva-surface/80 rounded-full backdrop-blur-sm shadow-sm">
               <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M6 18L18 6M6 6l12 12" /></svg>
            </button>

            <Link to={`/product/${item.id}`} className="block relative aspect-[4/5] bg-eva-surface-container-low mb-4 overflow-hidden">
              <img src={item.image} alt={item.name} className="object-cover w-full h-full mix-blend-multiply group-hover:scale-105 transition-transform duration-700 ease-out" />
              
              {!item.inStock && (
                <div className="absolute inset-x-0 bottom-0 bg-eva-surface-container-high/90 backdrop-blur-sm text-center py-2 text-xs font-sans font-medium text-eva-on-surface uppercase tracking-widest border-t border-eva-outline-variant">
                  Out of Stock
                </div>
              )}
            </Link>

            <div className="space-y-4">
              <div>
                <Link to={`/product/${item.id}`}>
                  <h3 className="text-eva-on-surface font-serif text-lg tracking-wide group-hover:text-eva-primary transition-colors">{item.name}</h3>
                </Link>
                <p className="text-eva-on-surface-variant font-sans text-sm mt-1">{item.price}</p>
              </div>

              <button 
                disabled={!item.inStock}
                className={`w-full py-2.5 text-xs font-medium font-sans uppercase tracking-widest border ${item.inStock ? 'border-eva-primary text-eva-primary hover:bg-eva-primary hover:text-eva-on-primary' : 'border-eva-outline-variant text-eva-on-surface-variant cursor-not-allowed'} transition-colors`}
              >
                {item.inStock ? 'Add to Cart' : 'Notify Me'}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default MyWishlist;
