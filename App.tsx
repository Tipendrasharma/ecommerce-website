import React, { useState, useMemo, useEffect } from 'react';
import { HashRouter as Router, Routes, Route, Link, useNavigate, useParams } from 'react-router-dom';
import { 
  Search, ShoppingCart, Heart, User as UserIcon, Menu, 
  Star, Truck, ShieldCheck, ChevronRight, Plus, Minus, Trash2, 
  MapPin, CreditCard, Package, Settings, LogOut, LayoutDashboard,
  Tag, Layers, TrendingUp, Mic, X, Sparkles, Loader2
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip as RechartsTooltip, ResponsiveContainer, LineChart, Line } from 'recharts';
import { AppProvider, useApp } from './store';
import { Product, SortOption } from './types';
import ChatBot from './components/ChatBot';
import { analyzeProductReviews } from './services/gemini';

// --- MOCK DATA ---
const CATEGORIES = ["All", "Mobiles", "Fashion", "Electronics", "Home", "Beauty", "Toys"];

const PRODUCTS: Product[] = [
  {
    id: 'p1',
    name: 'Google Pixel 9 Pro XL',
    category: 'Mobiles',
    price: 124999,
    originalPrice: 139999,
    rating: 4.8,
    reviews: 1240,
    image: 'https://picsum.photos/seed/pixel9/400/400',
    description: 'The smartest Pixel yet with Gemini Nano built-in. Incredible camera, all-day battery, and the best of Google AI.',
    features: ['Tensor G4', 'Super Actua Display', 'Advanced AI Editing', '7 Years Updates'],
    isBestSeller: true,
    stock: 50
  },
  {
    id: 'p2',
    name: 'Nike Air Zoom Pegasus 40',
    category: 'Fashion',
    price: 11895,
    originalPrice: 14995,
    rating: 4.5,
    reviews: 856,
    image: 'https://picsum.photos/seed/nike/400/400',
    description: 'A springy ride for every run. The familiar, just-for-you feel of the Pegasus returns to help you crush your goals.',
    features: ['React Foam', 'Zoom Air Unit', 'Breathable Mesh', 'Durable Traction'],
    stock: 120
  },
  {
    id: 'p3',
    name: 'Sony WH-1000XM5',
    category: 'Electronics',
    price: 26990,
    originalPrice: 34990,
    rating: 4.9,
    reviews: 3200,
    image: 'https://picsum.photos/seed/sony/400/400',
    description: 'Industry-leading noise cancellation, exceptional sound quality, and crystal-clear hands-free calling.',
    features: ['Noise Cancelling', '30h Battery', 'Multipoint Connection', 'Speak-to-Chat'],
    isBestSeller: true,
    stock: 25
  },
  {
    id: 'p4',
    name: 'Modern Sofa Set',
    category: 'Home',
    price: 45000,
    originalPrice: 60000,
    rating: 4.2,
    reviews: 150,
    image: 'https://picsum.photos/seed/sofa/400/400',
    description: 'Minimalist design 3-seater sofa with premium fabric upholstery and sturdy wooden legs.',
    features: ['Solid Wood', 'Premium Fabric', 'High Density Foam', 'Easy Assembly'],
    stock: 10
  },
  {
    id: 'p5',
    name: 'MacBook Air M3',
    category: 'Electronics',
    price: 114900,
    originalPrice: 134900,
    rating: 4.9,
    reviews: 540,
    image: 'https://picsum.photos/seed/macbook/400/400',
    description: 'Lean. Mean. M3 machine. Supercharged by the next-generation M3 chip.',
    features: ['M3 Chip', '18h Battery', 'Liquid Retina Display', 'Silent Design'],
    stock: 30
  },
    {
    id: 'p6',
    name: 'Levis Men Slim Fit Jeans',
    category: 'Fashion',
    price: 2499,
    originalPrice: 4599,
    rating: 4.3,
    reviews: 2100,
    image: 'https://picsum.photos/seed/jeans/400/400',
    description: 'Classic slim fit jeans made with sustainable cotton.',
    features: ['Stretchable', 'Cotton Blend', '5 Pocket Design', 'Machine Wash'],
    stock: 200
  }
];

// --- COMPONENTS ---

const Navbar: React.FC = () => {
  const { user, cart, searchQuery, setSearchQuery, setIsCartOpen, login, logout } = useApp();
  const navigate = useNavigate();
  const [isListening, setIsListening] = useState(false);

  const handleVoiceSearch = () => {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        alert("Microphone access not supported in this environment.");
        return;
    }
    setIsListening(true);
    // Simulate voice listening delay
    setTimeout(() => {
        setIsListening(false);
        setSearchQuery("Sony Headphones"); // Simulated result
        navigate('/?search=Sony Headphones');
    }, 2000);
  };

  return (
    <nav className="sticky top-0 z-40 bg-white border-b border-slate-200 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16 gap-4">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 flex-shrink-0">
            <div className="bg-blue-600 p-1.5 rounded-lg">
              <ShoppingCart className="w-6 h-6 text-white" />
            </div>
            <span className="font-bold text-xl bg-clip-text text-transparent bg-gradient-to-r from-blue-700 to-indigo-600">
              NexMart
            </span>
          </Link>

          {/* Search Bar */}
          <div className="hidden md:flex flex-1 max-w-2xl relative">
            <input
              type="text"
              placeholder="Search for products, brands and more"
              className="w-full bg-slate-100 border-none rounded-l-lg py-2.5 px-4 focus:ring-2 focus:ring-blue-500 outline-none transition-all"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <button onClick={handleVoiceSearch} className={`bg-slate-100 px-3 ${isListening ? 'text-red-500 animate-pulse' : 'text-slate-500'}`}>
               <Mic className="w-5 h-5" />
            </button>
            <button className="bg-blue-600 text-white px-6 rounded-r-lg hover:bg-blue-700 transition-colors">
              <Search className="w-5 h-5" />
            </button>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-4 md:gap-6">
            {user ? (
              <div className="relative group">
                <button className="flex items-center gap-2 text-slate-700 hover:text-blue-600 font-medium">
                  <img src={user.avatar} alt="User" className="w-8 h-8 rounded-full border border-slate-200" />
                  <span className="hidden md:inline">{user.name.split(' ')[0]}</span>
                </button>
                <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-xl border border-slate-100 py-2 hidden group-hover:block">
                   <Link to="/profile" className="block px-4 py-2 hover:bg-slate-50 text-sm">My Profile</Link>
                   <Link to="/admin" className="block px-4 py-2 hover:bg-slate-50 text-sm">Seller Dashboard</Link>
                   <button onClick={logout} className="block w-full text-left px-4 py-2 hover:bg-slate-50 text-sm text-red-600">Logout</button>
                </div>
              </div>
            ) : (
              <button onClick={login} className="bg-white text-blue-600 px-6 py-2 rounded-lg border border-blue-200 hover:bg-blue-50 font-medium transition-colors">
                Login
              </button>
            )}

            <button onClick={() => setIsCartOpen(true)} className="relative text-slate-700 hover:text-blue-600">
              <ShoppingCart className="w-6 h-6" />
              {cart.length > 0 && (
                <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs font-bold w-5 h-5 rounded-full flex items-center justify-center">
                  {cart.reduce((acc, item) => acc + item.quantity, 0)}
                </span>
              )}
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
};

const ProductCard: React.FC<{ product: Product }> = ({ product }) => {
  const { addToCart, toggleWishlist, wishlist } = useApp();
  const isLiked = wishlist.includes(product.id);
  const discount = Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100);

  return (
    <div className="bg-white rounded-xl border border-slate-100 shadow-sm hover:shadow-xl transition-all duration-300 group relative overflow-hidden">
      <button 
        onClick={(e) => { e.preventDefault(); toggleWishlist(product.id); }}
        className="absolute top-3 right-3 z-10 bg-white/80 backdrop-blur-sm p-2 rounded-full shadow-sm hover:text-red-500 transition-colors"
      >
        <Heart className={`w-4 h-4 ${isLiked ? 'fill-red-500 text-red-500' : 'text-slate-400'}`} />
      </button>
      
      <Link to={`/product/${product.id}`} className="block relative aspect-square overflow-hidden bg-slate-50">
        <img src={product.image} alt={product.name} className="w-full h-full object-contain p-6 group-hover:scale-105 transition-transform duration-500" />
        {product.isBestSeller && (
            <span className="absolute top-3 left-3 bg-yellow-400 text-yellow-900 text-xs font-bold px-2 py-1 rounded">Best Seller</span>
        )}
      </Link>

      <div className="p-4">
        <div className="mb-1 text-xs text-slate-500 uppercase font-semibold tracking-wider">{product.category}</div>
        <Link to={`/product/${product.id}`} className="block">
          <h3 className="font-medium text-slate-900 text-lg mb-1 line-clamp-1 group-hover:text-blue-600 transition-colors">{product.name}</h3>
        </Link>
        
        <div className="flex items-center gap-1 mb-3">
          <div className="bg-green-600 text-white text-xs font-bold px-1.5 py-0.5 rounded flex items-center gap-0.5">
            {product.rating} <Star className="w-3 h-3 fill-current" />
          </div>
          <span className="text-xs text-slate-400">({product.reviews})</span>
        </div>

        <div className="flex items-baseline gap-2 mb-4">
          <span className="text-xl font-bold text-slate-900">₹{product.price.toLocaleString()}</span>
          <span className="text-sm text-slate-400 line-through">₹{product.originalPrice.toLocaleString()}</span>
          <span className="text-sm text-green-600 font-semibold">{discount}% off</span>
        </div>

        <button 
            onClick={() => addToCart(product)}
            className="w-full bg-white text-blue-600 border border-blue-600 font-medium py-2 rounded-lg hover:bg-blue-600 hover:text-white transition-all"
        >
            Add to Cart
        </button>
      </div>
    </div>
  );
};

const Footer = () => (
  <footer className="bg-slate-900 text-slate-300 pt-16 pb-8 mt-20">
    <div className="max-w-7xl mx-auto px-4">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
        <div>
          <div className="flex items-center gap-2 mb-6">
            <div className="bg-blue-600 p-1.5 rounded-lg">
              <ShoppingCart className="w-5 h-5 text-white" />
            </div>
            <span className="font-bold text-xl text-white">NexMart</span>
          </div>
          <p className="text-sm leading-relaxed">India's most advanced e-commerce platform featuring AI-driven shopping experiences and lightning-fast delivery.</p>
        </div>
        <div>
          <h4 className="text-white font-bold mb-4">Shop</h4>
          <ul className="space-y-2 text-sm">
            <li>Electronics</li>
            <li>Fashion</li>
            <li>Home & Furniture</li>
            <li>Grocery</li>
          </ul>
        </div>
        <div>
          <h4 className="text-white font-bold mb-4">Support</h4>
          <ul className="space-y-2 text-sm">
            <li>Track Order</li>
            <li>Return Policy</li>
            <li>Customer Care</li>
            <li>Seller Support</li>
          </ul>
        </div>
        <div>
          <h4 className="text-white font-bold mb-4">Contact</h4>
          <div className="space-y-2 text-sm">
            <p>1800 202 9898</p>
            <p>help@nexmart.in</p>
            <div className="flex gap-4 mt-4">
                <div className="w-8 h-8 bg-white/10 rounded-full flex items-center justify-center hover:bg-blue-600 cursor-pointer transition-colors">FB</div>
                <div className="w-8 h-8 bg-white/10 rounded-full flex items-center justify-center hover:bg-blue-600 cursor-pointer transition-colors">TW</div>
                <div className="w-8 h-8 bg-white/10 rounded-full flex items-center justify-center hover:bg-blue-600 cursor-pointer transition-colors">IG</div>
            </div>
          </div>
        </div>
      </div>
      <div className="border-t border-slate-800 pt-8 text-center text-xs">
        © 2025 NexMart Pvt Ltd. All rights reserved.
      </div>
    </div>
  </footer>
);

const CartDrawer = () => {
  const { isCartOpen, setIsCartOpen, cart, updateQuantity, removeFromCart } = useApp();
  const navigate = useNavigate();
  const total = cart.reduce((acc, item) => acc + (item.price * item.quantity), 0);

  if (!isCartOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setIsCartOpen(false)} />
      <div className="relative w-full max-w-md bg-white h-full shadow-2xl flex flex-col animate-in slide-in-from-right duration-300">
        <div className="p-4 border-b flex justify-between items-center bg-slate-50">
          <h2 className="font-bold text-lg">Shopping Cart ({cart.length})</h2>
          <button onClick={() => setIsCartOpen(false)} className="p-2 hover:bg-slate-200 rounded-full">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {cart.length === 0 ? (
            <div className="text-center py-20 text-slate-400">
                <ShoppingCart className="w-16 h-16 mx-auto mb-4 opacity-20" />
                <p>Your cart is empty</p>
            </div>
          ) : (
            cart.map(item => (
              <div key={item.id} className="flex gap-4 bg-white border p-3 rounded-xl">
                <img src={item.image} alt={item.name} className="w-20 h-20 object-contain bg-slate-50 rounded-lg" />
                <div className="flex-1">
                  <h3 className="font-medium text-sm line-clamp-1">{item.name}</h3>
                  <p className="text-slate-500 text-xs mb-2">{item.category}</p>
                  <div className="flex justify-between items-center">
                    <span className="font-bold">₹{item.price.toLocaleString()}</span>
                    <div className="flex items-center gap-3 bg-slate-50 rounded-lg p-1">
                        <button onClick={() => updateQuantity(item.id, -1)} className="p-1 hover:bg-white rounded shadow-sm"><Minus className="w-3 h-3" /></button>
                        <span className="text-xs font-medium w-4 text-center">{item.quantity}</span>
                        <button onClick={() => updateQuantity(item.id, 1)} className="p-1 hover:bg-white rounded shadow-sm"><Plus className="w-3 h-3" /></button>
                    </div>
                  </div>
                </div>
                <button onClick={() => removeFromCart(item.id)} className="text-slate-300 hover:text-red-500 self-start">
                    <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))
          )}
        </div>

        <div className="p-4 border-t bg-slate-50">
          <div className="flex justify-between mb-4">
            <span className="text-slate-600">Total Amount</span>
            <span className="font-bold text-lg">₹{total.toLocaleString()}</span>
          </div>
          <button 
            onClick={() => { setIsCartOpen(false); navigate('/checkout'); }}
            disabled={cart.length === 0}
            className="w-full bg-blue-600 text-white py-3 rounded-xl font-bold hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            Proceed to Checkout
          </button>
        </div>
      </div>
    </div>
  );
};

// --- PAGES ---

const HomePage = () => {
  const { searchQuery } = useApp();
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [sortOption, setSortOption] = useState<SortOption>(SortOption.POPULARITY);

  // Filter Logic
  const filteredProducts = useMemo(() => {
    let result = [...PRODUCTS];
    
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      result = result.filter(p => p.name.toLowerCase().includes(q) || p.category.toLowerCase().includes(q));
    }

    if (selectedCategory !== "All") {
      result = result.filter(p => p.category === selectedCategory);
    }

    switch(sortOption) {
      case SortOption.LOW_TO_HIGH: result.sort((a,b) => a.price - b.price); break;
      case SortOption.HIGH_TO_LOW: result.sort((a,b) => b.price - a.price); break;
      case SortOption.NEWEST: result.reverse(); break; // Mock implementation
    }

    return result;
  }, [searchQuery, selectedCategory, sortOption]);

  return (
    <div className="min-h-screen bg-slate-50 pb-20">
      <Navbar />
      <CartDrawer />
      <ChatBot />

      {/* Hero Section */}
      {!searchQuery && (
        <div className="bg-gradient-to-r from-blue-600 to-indigo-700 h-[400px] relative overflow-hidden">
           <div className="absolute inset-0 opacity-20 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')]"></div>
           <div className="max-w-7xl mx-auto px-4 h-full flex items-center relative z-10">
              <div className="w-full md:w-1/2 text-white space-y-6">
                <span className="bg-white/20 text-white px-3 py-1 rounded-full text-sm font-medium backdrop-blur-md border border-white/20">
                   AI Powered Shopping
                </span>
                <h1 className="text-5xl font-bold leading-tight">Discover Future <br/>Tech Today</h1>
                <p className="text-blue-100 text-lg">Experience the next generation of shopping with smart recommendations and voice-activated search.</p>
                <button className="bg-white text-blue-600 px-8 py-3 rounded-lg font-bold hover:bg-blue-50 transition-colors shadow-lg">
                  Explore Deals
                </button>
              </div>
              <div className="hidden md:block w-1/2 h-full relative">
                 <img src="https://pngimg.com/d/iphone_14_PNG20.png" alt="Hero" className="absolute bottom-0 right-0 h-[90%] object-contain drop-shadow-2xl" />
              </div>
           </div>
        </div>
      )}

      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Filters Header */}
        <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
          <div className="flex overflow-x-auto pb-2 no-scrollbar gap-2 w-full md:w-auto">
            {CATEGORIES.map(cat => (
              <button 
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${selectedCategory === cat ? 'bg-blue-600 text-white shadow-md' : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'}`}
              >
                {cat}
              </button>
            ))}
          </div>
          
          <div className="flex items-center gap-2">
            <span className="text-sm text-slate-500">Sort by:</span>
            <select 
              className="bg-white border border-slate-200 text-slate-700 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block p-2"
              value={sortOption}
              onChange={(e) => setSortOption(e.target.value as SortOption)}
            >
               {Object.values(SortOption).map(opt => <option key={opt} value={opt}>{opt}</option>)}
            </select>
          </div>
        </div>

        {/* Product Grid */}
        {filteredProducts.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {filteredProducts.map(product => (
                <ProductCard key={product.id} product={product} />
            ))}
            </div>
        ) : (
            <div className="text-center py-20">
                <h3 className="text-xl font-semibold text-slate-700">No products found</h3>
                <p className="text-slate-500">Try checking your spelling or use different keywords.</p>
            </div>
        )}
      </div>
      <Footer />
    </div>
  );
};

const ProductDetailPage = () => {
  const { id } = useParams();
  const { addToCart } = useApp();
  const product = PRODUCTS.find(p => p.id === id);
  const [aiSummary, setAiSummary] = useState<any>(null);
  const [loadingAi, setLoadingAi] = useState(false);

  useEffect(() => {
    if(product) {
        setLoadingAi(true);
        // Simulate AI delay
        setTimeout(async () => {
             const mockReviews = [
                 "Great battery life and amazing camera.",
                 "A bit expensive but worth it.",
                 "The screen is beautiful.",
                 "Delivery was fast."
             ];
             const result = await analyzeProductReviews(product.name, mockReviews);
             try {
                if(result) setAiSummary(JSON.parse(result));
             } catch(e) {
                 // Fallback mock
                 setAiSummary({
                     pros: ["Exceptional build quality", "Top-tier performance", "Great value for money"],
                     con: "Price point is high for some users"
                 });
             }
             setLoadingAi(false);
        }, 1500);
    }
  }, [product]);

  if (!product) return <div>Product not found</div>;

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <CartDrawer />
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-0">
            {/* Image Gallery */}
            <div className="p-8 bg-white flex items-center justify-center border-b md:border-b-0 md:border-r border-slate-100">
               <img src={product.image} alt={product.name} className="max-w-full max-h-[500px] object-contain hover:scale-105 transition-transform" />
            </div>

            {/* Details */}
            <div className="p-8 lg:p-12">
              <div className="flex items-center gap-2 mb-2">
                 <span className="text-blue-600 font-semibold text-sm uppercase tracking-wide">{product.category}</span>
                 {product.isBestSeller && <span className="bg-yellow-100 text-yellow-800 text-xs font-bold px-2 py-1 rounded">Best Seller</span>}
              </div>
              
              <h1 className="text-3xl font-bold text-slate-900 mb-4">{product.name}</h1>
              
              <div className="flex items-center gap-4 mb-6">
                 <div className="bg-green-600 text-white px-2 py-1 rounded text-sm font-bold flex items-center gap-1">
                    {product.rating} <Star className="w-3 h-3 fill-current" />
                 </div>
                 <span className="text-slate-500 text-sm">{product.reviews} Verified Reviews</span>
              </div>

              <div className="text-4xl font-bold text-slate-900 mb-2">
                ₹{product.price.toLocaleString()} 
                <span className="text-lg text-slate-400 line-through font-normal ml-3">₹{product.originalPrice.toLocaleString()}</span>
              </div>
              <p className="text-green-600 font-medium mb-6">Inclusive of all taxes</p>

              {/* AI Summary Block */}
              <div className="bg-gradient-to-br from-indigo-50 to-blue-50 p-5 rounded-xl border border-indigo-100 mb-8">
                 <div className="flex items-center gap-2 mb-3 text-indigo-700 font-bold">
                    <Sparkles className="w-4 h-4" />
                    <span>AI Review Summary</span>
                 </div>
                 {loadingAi ? (
                     <div className="flex items-center gap-2 text-sm text-slate-500">
                        <Loader2 className="w-4 h-4 animate-spin" /> Analyzing 1,200+ reviews...
                     </div>
                 ) : aiSummary ? (
                     <div className="grid gap-2 text-sm">
                        {aiSummary.pros?.map((pro:string, i:number) => (
                            <div key={i} className="flex gap-2 text-slate-700">
                                <span className="text-green-500">✓</span> {pro}
                            </div>
                        ))}
                        <div className="flex gap-2 text-slate-700 mt-1">
                             <span className="text-red-500">!</span> {aiSummary.con}
                        </div>
                     </div>
                 ) : null}
              </div>

              <div className="space-y-4 mb-8">
                 <h3 className="font-semibold text-slate-900">Key Features</h3>
                 <div className="grid grid-cols-2 gap-3">
                    {product.features.map((f, i) => (
                        <div key={i} className="flex items-center gap-2 text-sm text-slate-600 bg-slate-50 p-2 rounded">
                            <div className="w-1.5 h-1.5 rounded-full bg-blue-500" /> {f}
                        </div>
                    ))}
                 </div>
              </div>

              <div className="flex gap-4">
                 <button 
                   onClick={() => addToCart(product)}
                   className="flex-1 bg-yellow-400 text-yellow-900 font-bold py-4 rounded-xl hover:bg-yellow-500 transition-colors flex justify-center items-center gap-2"
                 >
                    <ShoppingCart className="w-5 h-5" /> Add to Cart
                 </button>
                 <button className="flex-1 bg-orange-600 text-white font-bold py-4 rounded-xl hover:bg-orange-700 transition-colors">
                    Buy Now
                 </button>
              </div>
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
};

const CheckoutPage = () => {
    const { cart, user, clearCart } = useApp();
    const navigate = useNavigate();
    const [step, setStep] = useState(1); // 1: Address, 2: Payment, 3: Success
    const total = cart.reduce((acc, item) => acc + (item.price * item.quantity), 0);

    const handleOrder = () => {
        setStep(3);
        clearCart();
        // Mock API call
        setTimeout(() => navigate('/profile'), 3000);
    };

    if(step === 3) return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50">
            <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mb-4">
                <ShieldCheck className="w-8 h-8" />
            </div>
            <h2 className="text-2xl font-bold text-slate-900 mb-2">Order Placed Successfully!</h2>
            <p className="text-slate-500 mb-6">Redirecting to your orders...</p>
        </div>
    );

    return (
        <div className="min-h-screen bg-slate-50">
            <Navbar />
            <div className="max-w-4xl mx-auto px-4 py-8">
                <h1 className="text-2xl font-bold mb-6">Checkout</h1>
                <div className="flex flex-col lg:flex-row gap-8">
                    {/* Left Side: Steps */}
                    <div className="flex-1 space-y-6">
                        {/* Address Step */}
                        <div className={`bg-white p-6 rounded-xl border ${step === 1 ? 'border-blue-500 ring-1 ring-blue-500' : 'border-slate-200'}`}>
                            <h3 className="font-bold flex items-center gap-2 mb-4 text-lg">
                                <span className="bg-slate-100 w-8 h-8 rounded-full flex items-center justify-center text-sm">1</span>
                                Delivery Address
                            </h3>
                            {user ? (
                                <div className="pl-10">
                                    <div className="bg-slate-50 p-4 rounded-lg border border-slate-200 flex justify-between items-start">
                                        <div>
                                            <p className="font-bold">{user.name}</p>
                                            <p className="text-sm text-slate-600 mt-1">{user.addresses[0].street}, {user.addresses[0].city}</p>
                                            <p className="text-sm text-slate-600">{user.addresses[0].state} - {user.addresses[0].zip}</p>
                                        </div>
                                        <button className="text-blue-600 text-sm font-medium">Change</button>
                                    </div>
                                    {step === 1 && (
                                        <button onClick={() => setStep(2)} className="mt-4 bg-blue-600 text-white px-6 py-2 rounded-lg font-medium hover:bg-blue-700">
                                            Deliver Here
                                        </button>
                                    )}
                                </div>
                            ) : (
                                <div className="pl-10 text-red-500">Please login to view addresses</div>
                            )}
                        </div>

                        {/* Payment Step */}
                        <div className={`bg-white p-6 rounded-xl border ${step === 2 ? 'border-blue-500 ring-1 ring-blue-500' : 'border-slate-200 opacity-70'}`}>
                             <h3 className="font-bold flex items-center gap-2 mb-4 text-lg">
                                <span className="bg-slate-100 w-8 h-8 rounded-full flex items-center justify-center text-sm">2</span>
                                Payment Options
                            </h3>
                            {step === 2 && (
                                <div className="pl-10 space-y-3">
                                    <label className="flex items-center gap-3 p-3 border rounded-lg cursor-pointer hover:bg-slate-50">
                                        <input type="radio" name="payment" defaultChecked />
                                        <CreditCard className="text-slate-500" />
                                        <span>Credit / Debit Card</span>
                                    </label>
                                    <label className="flex items-center gap-3 p-3 border rounded-lg cursor-pointer hover:bg-slate-50">
                                        <div className="w-5 h-5 bg-purple-600 rounded-full flex items-center justify-center text-[10px] text-white font-bold">Pe</div>
                                        <span>PhonePe / UPI</span>
                                    </label>
                                    <label className="flex items-center gap-3 p-3 border rounded-lg cursor-pointer hover:bg-slate-50">
                                        <Truck className="text-slate-500" />
                                        <span>Cash on Delivery</span>
                                    </label>
                                    <button onClick={handleOrder} className="mt-4 w-full bg-orange-600 text-white py-3 rounded-lg font-bold hover:bg-orange-700">
                                        Pay ₹{total.toLocaleString()}
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Right Side: Summary */}
                    <div className="w-full lg:w-80">
                        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm sticky top-24">
                             <h3 className="font-bold text-slate-500 uppercase text-sm mb-4">Price Details</h3>
                             <div className="space-y-3 text-sm mb-4 border-b border-slate-100 pb-4">
                                 <div className="flex justify-between">
                                     <span>Price ({cart.length} items)</span>
                                     <span>₹{total.toLocaleString()}</span>
                                 </div>
                                 <div className="flex justify-between text-green-600">
                                     <span>Discount</span>
                                     <span>- ₹1,200</span>
                                 </div>
                                 <div className="flex justify-between text-green-600">
                                     <span>Delivery Charges</span>
                                     <span>FREE</span>
                                 </div>
                             </div>
                             <div className="flex justify-between font-bold text-lg mb-4">
                                 <span>Total Amount</span>
                                 <span>₹{(total - 1200 > 0 ? total - 1200 : total).toLocaleString()}</span>
                             </div>
                             <div className="text-xs text-green-600 font-medium">
                                 You will save ₹1,200 on this order
                             </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

const AdminDashboard = () => {
    const salesData = [
        { name: 'Mon', sales: 4000 },
        { name: 'Tue', sales: 3000 },
        { name: 'Wed', sales: 2000 },
        { name: 'Thu', sales: 2780 },
        { name: 'Fri', sales: 1890 },
        { name: 'Sat', sales: 2390 },
        { name: 'Sun', sales: 3490 },
    ];

    return (
        <div className="min-h-screen bg-slate-100 flex">
            {/* Sidebar */}
            <div className="w-64 bg-slate-900 text-slate-300 hidden md:flex flex-col">
                <div className="h-16 flex items-center px-6 font-bold text-white text-xl border-b border-slate-800">NexAdmin</div>
                <div className="flex-1 p-4 space-y-2">
                    <div className="p-3 bg-blue-600 text-white rounded-lg flex items-center gap-3 cursor-pointer"><LayoutDashboard size={20}/> Dashboard</div>
                    <div className="p-3 hover:bg-slate-800 rounded-lg flex items-center gap-3 cursor-pointer"><Package size={20}/> Products</div>
                    <div className="p-3 hover:bg-slate-800 rounded-lg flex items-center gap-3 cursor-pointer"><ShoppingCart size={20}/> Orders</div>
                    <div className="p-3 hover:bg-slate-800 rounded-lg flex items-center gap-3 cursor-pointer"><UserIcon size={20}/> Users</div>
                </div>
            </div>

            {/* Main Content */}
            <div className="flex-1 overflow-y-auto">
                <div className="bg-white shadow-sm border-b h-16 flex items-center justify-between px-8">
                    <h2 className="font-bold text-lg">Dashboard Overview</h2>
                    <Link to="/" className="text-sm text-blue-600 font-medium">Back to Store</Link>
                </div>
                
                <div className="p-8 max-w-6xl mx-auto">
                    {/* Stats Cards */}
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
                         <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                             <div className="text-slate-500 text-sm mb-1">Total Sales</div>
                             <div className="text-2xl font-bold">₹45.2L</div>
                             <div className="text-green-500 text-xs mt-2 flex items-center gap-1"><TrendingUp size={12}/> +12%</div>
                         </div>
                         <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                             <div className="text-slate-500 text-sm mb-1">Total Orders</div>
                             <div className="text-2xl font-bold">1,240</div>
                             <div className="text-green-500 text-xs mt-2 flex items-center gap-1"><TrendingUp size={12}/> +5%</div>
                         </div>
                         <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                             <div className="text-slate-500 text-sm mb-1">Pending</div>
                             <div className="text-2xl font-bold">34</div>
                             <div className="text-orange-500 text-xs mt-2">Needs Action</div>
                         </div>
                    </div>

                    {/* Charts */}
                    <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm mb-8">
                        <h3 className="font-bold mb-6">Weekly Sales Analytics</h3>
                        <div className="h-[300px]">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={salesData}>
                                    <XAxis dataKey="name" />
                                    <YAxis />
                                    <RechartsTooltip />
                                    <Bar dataKey="sales" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                     {/* Recent Orders */}
                     <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                        <div className="px-6 py-4 border-b">
                            <h3 className="font-bold">Recent Orders</h3>
                        </div>
                        <table className="w-full text-sm text-left">
                            <thead className="bg-slate-50 text-slate-500">
                                <tr>
                                    <th className="px-6 py-3">Order ID</th>
                                    <th className="px-6 py-3">Customer</th>
                                    <th className="px-6 py-3">Amount</th>
                                    <th className="px-6 py-3">Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                <tr className="border-b">
                                    <td className="px-6 py-4">#ORD-001</td>
                                    <td className="px-6 py-4">Rahul Sharma</td>
                                    <td className="px-6 py-4">₹12,400</td>
                                    <td className="px-6 py-4"><span className="bg-green-100 text-green-800 px-2 py-1 rounded text-xs font-bold">Delivered</span></td>
                                </tr>
                                <tr className="border-b">
                                    <td className="px-6 py-4">#ORD-002</td>
                                    <td className="px-6 py-4">Sneha Gupta</td>
                                    <td className="px-6 py-4">₹4,599</td>
                                    <td className="px-6 py-4"><span className="bg-blue-100 text-blue-800 px-2 py-1 rounded text-xs font-bold">Shipped</span></td>
                                </tr>
                            </tbody>
                        </table>
                     </div>
                </div>
            </div>
        </div>
    );
}

const UserProfilePage = () => {
    const { user } = useApp();
    if(!user) return <div>Please login</div>;

    return (
        <div className="min-h-screen bg-slate-50">
            <Navbar />
            <div className="max-w-5xl mx-auto px-4 py-8">
                 <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden mb-6">
                     <div className="bg-gradient-to-r from-blue-600 to-indigo-600 h-32"></div>
                     <div className="px-8 pb-8">
                         <div className="relative -mt-12 mb-4">
                             <img src={user.avatar} className="w-24 h-24 rounded-full border-4 border-white bg-white" alt="" />
                         </div>
                         <h1 className="text-2xl font-bold">{user.name}</h1>
                         <p className="text-slate-500">{user.email}</p>
                     </div>
                 </div>

                 <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                     <div className="md:col-span-2 space-y-6">
                         <div className="bg-white p-6 rounded-xl border border-slate-200">
                             <h3 className="font-bold mb-4">Order History</h3>
                             <div className="space-y-4">
                                 {/* Mock Order */}
                                 <div className="border rounded-lg p-4 flex gap-4 items-center">
                                     <div className="bg-slate-100 p-2 rounded">
                                         <Package className="text-slate-500" />
                                     </div>
                                     <div className="flex-1">
                                         <div className="flex justify-between">
                                            <span className="font-bold">Google Pixel 9 Pro XL</span>
                                            <span className="text-sm text-slate-500">Delivered on Oct 12</span>
                                         </div>
                                         <p className="text-sm text-slate-500">Order #ORD-8821 • ₹124,999</p>
                                     </div>
                                     <button className="text-blue-600 text-sm font-medium">View</button>
                                 </div>
                             </div>
                         </div>
                     </div>
                     <div>
                         <div className="bg-white p-6 rounded-xl border border-slate-200">
                             <h3 className="font-bold mb-4">Saved Addresses</h3>
                             <div className="p-3 border rounded-lg bg-slate-50 mb-3">
                                 <div className="flex justify-between mb-1">
                                     <span className="text-xs bg-slate-200 px-2 py-0.5 rounded text-slate-600 font-bold">HOME</span>
                                 </div>
                                 <p className="text-sm font-medium">{user.name}</p>
                                 <p className="text-xs text-slate-500 mt-1">{user.addresses[0].street}, {user.addresses[0].city} - {user.addresses[0].zip}</p>
                             </div>
                         </div>
                     </div>
                 </div>
            </div>
        </div>
    );
}

// --- MAIN APP COMPONENT ---

const App: React.FC = () => {
  return (
    <AppProvider>
      <Router>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/product/:id" element={<ProductDetailPage />} />
          <Route path="/checkout" element={<CheckoutPage />} />
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="/profile" element={<UserProfilePage />} />
        </Routes>
      </Router>
    </AppProvider>
  );
};

export default App;