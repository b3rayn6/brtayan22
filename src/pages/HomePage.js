import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Header from '../components/Header';
import Hero from '../components/Hero';
import CategoryFilter from '../components/CategoryFilter';
import FeaturedProducts from '../components/FeaturedProducts';
import ProductGrid from '../components/ProductGrid';
import Footer from '../components/Footer';
import MobileBottomNav from '../components/MobileBottomNav';
import ContactFloatingButton from '../components/ContactFloatingButton';
import ProductDetail from '../components/ProductDetail';
import { getAllProducts, getFeaturedProducts, getProductsByCategory } from '../utils/productService';
import { categories } from '../mock/categories';
import { useNavigate } from 'react-router-dom';

const HomePage = () => {
  const navigate = useNavigate();
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [products, setProducts] = useState([]);
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  // Cargar productos de Supabase
  useEffect(() => {
    const fetchProducts = async () => {
      setIsLoading(true);
      try {
        const allProducts = await getAllProducts();
        setProducts(allProducts);
        
        const featured = allProducts.filter(p => p.featured); // Filtrar destacados localmente
        setFeaturedProducts(featured);
        
        // Filtrar por la categoría seleccionada inicialmente o todos
        if (selectedCategory === 'all') {
          setFilteredProducts(allProducts);
        } else if (selectedCategory === 'onOffer') { // Manejar la categoría de ofertas
          setFilteredProducts(allProducts.filter(p => p.onOffer));
        } else {
          setFilteredProducts(allProducts.filter(p => p.category === selectedCategory));
        }
        
        setError(null);
      } catch (err) {
        console.error('Error fetching products:', err);
        setError('Error al cargar los productos. Por favor, recarga la página.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchProducts();
  }, [selectedCategory]); // Dependencia de selectedCategory para re-filtrar

  const handleCategoryChange = (category) => {
    setSelectedCategory(category);
    // El useEffect de arriba se encargará de filtrar y actualizar filteredProducts
    
    // Scroll suave a la sección de productos
    document.getElementById('products-section').scrollIntoView({ 
      behavior: 'smooth',
      block: 'start'
    });
  };

  const handleLogoClick = () => {
    // Verificar si el administrador está logueado
    const isAdminLoggedIn = localStorage.getItem('adminLoggedIn') === 'true';
    if (isAdminLoggedIn) {
      navigate('/admin');
    }
  };

  const handleProductClick = (product) => {
    setSelectedProduct(product);
  };

  const handleExploreProducts = () => {
    setSelectedCategory('all');
    document.getElementById('products-section').scrollIntoView({ 
      behavior: 'smooth',
      block: 'start'
    });
  };

  const handleSeeOffers = () => {
    setSelectedCategory('onOffer'); // Establecer la categoría a 'onOffer'
    document.getElementById('products-section').scrollIntoView({ 
      behavior: 'smooth',
      block: 'start'
    });
  };

  return (
    <motion.div 
      className="min-h-screen bg-white pb-16 md:pb-0" // Añadido padding-bottom para el menú móvil
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.8 }}
    >
      <Header 
        onLogoClick={handleLogoClick}
        onCategoryChange={handleCategoryChange}
      />
      
      <main>
        <Hero 
          onExploreProducts={handleExploreProducts}
          onSeeOffers={handleSeeOffers}
        />
        
        {!isLoading && featuredProducts.length > 0 && (
          <FeaturedProducts products={featuredProducts} onProductClick={handleProductClick} />
        )}
        
        <CategoryFilter 
          categories={categories.concat([{ id: 'onOffer', name: 'Ofertas', icon: '🔥' }])} // Añadir categoría de ofertas al filtro
          selectedCategory={selectedCategory}
          onCategoryChange={handleCategoryChange}
        />
        
        <div id="products-section">
          <ProductGrid 
            products={filteredProducts}
            selectedCategory={selectedCategory}
            onProductClick={handleProductClick}
            isLoading={isLoading}
            error={error}
            title={selectedCategory === 'onOffer' ? 'Productos en Oferta' : 'Productos Disponibles'}
          />
        </div>
      </main>
      
      <Footer />
      
      {/* Navegación inferior para móviles */}
      <MobileBottomNav />
      
      {/* Botón flotante de contacto */}
      <ContactFloatingButton />

      {/* Modal de detalle de producto */}
      <AnimatePresence>
        {selectedProduct && (
          <ProductDetail 
            product={selectedProduct} 
            onClose={() => setSelectedProduct(null)} 
          />
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default HomePage;