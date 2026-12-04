import { useState, useEffect, useMemo } from 'react';
import {
  Container,
  Navbar,
  Row,
  Col,
  Button,
  Offcanvas,
  Modal,
  Form
} from 'react-bootstrap';
import { menuItems, categories, deliveryZones } from './data/menu';
import ProductCustomizerModal from './components/ProductCustomizerModal';
import './App.css';
import { sendOrderToTelegram } from './services/telegram';
import LegalModal from './components/LegalModal';
import ExpandableText from './components/ExpandableText';


// Lista de métodos de pago completa
const PAYMENT_METHODS = [
  'Pago Móvil',
  'Zelle',
  'Zinli',
  'Binance Pay (USDT)',
  'Efectivo Divisas ($)',
  'Efectivo Bolívares (Bs.)',
  'Punto de Venta (Solo Pick Up)'
];

// Bancos para Pago Móvil
const VENEZUELAN_BANKS = [
  'Banesco',
  'Banco de Venezuela',
  'Mercantil',
  'BBVA Provincial',
  'Banco Nacional de Crédito (BNC)',
  'Bancaribe',
  'Banco Exterior',
  'Banco Bicentenario',
  'Banplus',
  '100% Banco',
  'Dancor / Otros'
];

// Configuración de promociones automáticas por día (0 = Domingo, 3 = Miércoles, 4 = Jueves, 5 = Viernes)
const DAILY_PROMOS = [
  {
    id: 'promo-cheese-miercoles',
    days: [3], // Miércoles
    name: 'Promo de Cheese',
    image: '/promo_cheese.webp',
    type: 'simple',
    price: 8.0,
    description: 'Cheese Burger especial de Miércoles.'
  },
  {
    id: 'promo-humboldt-jueves',
    days: [4], // Jueves
    name: 'Promo Humboldt Tranqui',
    image: '/promo_humboldt.webp',
    type: 'combo_qty',
    options: [
      { label: '1x Humboldt Tranqui', qty: 1, price: 6.5 },
      { label: '2x Humboldt Tranqui', qty: 2, price: 12.0 }
    ],
    description: '1 por $6.50 o 2 por $12.00.'
  },
  /*
  {
    id: 'promo-sanguchito-viernes',
    days: [5], // Viernes
    name: 'Promo Sanguchito a la Plancha',
    image: '/promo_sanguchito.webp',
    type: 'combo_qty',
    options: [
      { label: '1x Sanguchito a la Plancha', qty: 1, price: 7.0 },
      { label: '2x Sanguchito a la Plancha', qty: 2, price: 12.0 }
    ],
    description: '1 por $7.00 o 2 por $12.00.'
  },
  */
  /*
  {
    id: 'promo-carne-pollo-domingo',
    days: [0], // Domingo
    name: 'Promo Carne o Pollo',
    image: '/promo_domingo.webp',
    type: 'choice',
    price: 6.0,
    choices: ['Carne', 'Pollo'],
    description: 'Elige tu favorita entre Carne o Pollo por solo $6.00.'
  },
 
  {
    id: 'promo-bf-pico-espejo',
    days: [5, 0], // Viernes y Domingo
    name: 'Pico Espejo - Promo Black Friday',
    image: '/promoblackfriday2.webp',
    type: 'combo_qty',
    options: [
      { label: '1 Carne + Papas ($7.50)', qty: 1, price: 7.5 },
      { label: '2 Carnes + Papas ($8.50)', qty: 1, price: 8.5 },
      { label: '3 Carnes + Papas ($10.00)', qty: 1, price: 10.0 }
    ],
    description: 'Pan de papa 80g, carne de res, facilisitas Kraft, salsa M1 y mermelada de tocineta + papas francesas.'
  },
  {
    id: 'promo-bf-pico-bonpland',
    days: [5, 0], // Viernes y Domingo
    name: 'Pico Bonpland - Promo Black Friday',
    image: '/promoblackfriday1.webp',
    type: 'combo_qty',
    options: [
      { label: 'Solo Hamburguesa ($6.99)', qty: 1, price: 6.99 },
      { label: 'Combo con Papas y Refresco ($10.00)', qty: 1, price: 10.0 }
    ],
    description: 'Pan de papa 80g, 140g pechuga a la plancha, stick fries, salsa blanca con champiñones y tocineta, queso de año y pimienta.'
  }
   */
];
 

const getTodayPromos = () => {
  const venezuelaDate = new Date(
    new Date().toLocaleString('en-US', { timeZone: 'America/Caracas' })
  );
  const currentDay = venezuelaDate.getDay();
  return DAILY_PROMOS.filter((p) => p.days.includes(currentDay));
};
// Postres sugeridos antes de ir a pagar
const DESSERT_UPSELLS = [
  {
    id: 'postre-torta-chocolate',
    name: 'Torta de Chocolate',
    price: 3.5,
    image: '/chocolate.webp',
    note: null
  },
  {
    id: 'postre-torta-zanahoria',
    name: 'Torta de Zanahoria',
    price: 3.5,
    image: '/zanahoria.webp',
    note: null
  },
  {
    id: 'postre-galletas',
    name: 'Galletas',
    price: 3.0,
    image: '/galletas.webp',
    note: 'Pregunta por el sabor disponible'
  }
];
// Datos oficiales de pago de Cumbre Food
const PAYMENT_INFO = {
  pagoMovil: {
    banco: 'Bancamiga (0172)',
    telefono: '0416-8769923',
    cedula: 'V-10132565'
  },
  zelle: {
    email: 'aniesjb@hotmail.com',
    titular: 'anies jardines',
    min: 15
  },
  zinli: {
    email: 'edgarezb01@gmail.com',
    titular: 'Edgar Zambrano',
    
  },
  binance: {
    payId: '161520281',
    email: 'edgarezb01@gmail.com',
    titular: 'EdgarZ01',
    
  }
};

const getFallbackImage = (category) => {
  switch (category) {
    case 'entradas':
      return '/tequenos_nevados.jpg';
    case 'hamburguesas_pollo':
      return '/bonpland.webp';
    case 'hamburguesas_carne':
    case 'hamburguesas_chuleta':
      return '/chesse_buguer.webp';
    case 'combos':
      return '/combo_cheeseburger_conpapas.jpg';
    case 'platos':
      return '/bosquepino.webp';
    default:
      return '/hero_background.jpg';
  }
};

const generateOrderId = () => {
  const randomSuffix = Math.floor(1000 + Math.random() * 9000);
  return `CF-${randomSuffix}`;
};

// Reemplaza la comprobación del horario por esta:
 const checkIsOpen = () => {
  const now = new Date();
  const vzlaDate = new Date(now.toLocaleString('en-US', { timeZone: 'America/Caracas' }));
  const day = vzlaDate.getDay(); // 0: Domingo, 1: Lunes, 2: Martes, ..., 6: Sábado
  const hours = vzlaDate.getHours();
  const minutes = vzlaDate.getMinutes();
  const currentTime = hours + minutes / 60;

  // Lunes (1): Cerrado todo el día
  /*if (day === 1) return false;
  */
  // Lunes (1) o Sábado (6 - cierre especial): Cerrado todo el día
  if (day === 1 || day === 6) return false;

  // Martes (2): 5:00 PM (17:00) a 10:00 PM (22:00)
  if (day === 2) {
    return currentTime >= 17 && currentTime < 22;
  }

  // Miércoles a Domingo (0, 3, 4, 5, 6): 1:00 PM (13:00) a 10:00 PM (22:00)
  return currentTime >= 13 && currentTime < 22;
};

function App() {
  const [checkoutStep, setCheckoutStep] = useState(1);
  const [copiedText, setCopiedText] = useState(false);

  const [isOpen] = useState(() => checkIsOpen());
  const [showClosedModal, setShowClosedModal] = useState(() => !checkIsOpen());

  // Control de la promo del día
  const [todayPromos] = useState(() => getTodayPromos());
  const [currentPromoIndex, setCurrentPromoIndex] = useState(0);
  const activePromo = todayPromos[currentPromoIndex] || null;
  const [showPromoModal, setShowPromoModal] = useState(false);
  const [promoSelectionIndex, setPromoSelectionIndex] = useState(0);
  const [promoMeatChoice, setPromoMeatChoice] = useState('Carne');

  // Abre el modal siempre que haya promo para hoy al cargar/recargar la página (después del aviso de cerrado si aplica)
  useEffect(() => {
    if (todayPromos.length > 0 && !showClosedModal) {
      setShowPromoModal(true);
    }
  }, [todayPromos, showClosedModal]);

  // Cierra el modal sin guardarlo en sessionStorage para que vuelva a salir al recargar
  const handleClosePromoModal = () => {
    if (currentPromoIndex + 1 < todayPromos.length) {
      setCurrentPromoIndex((prev) => prev + 1);
      setPromoSelectionIndex(0);
    } else {
      setShowPromoModal(false);
    }
  };

  const handleAddPromoToCart = () => {
    if (!activePromo) return;

    let finalName = activePromo.name;
    let finalPrice = activePromo.price;
    let finalDetails = [{ label: 'Promoción', value: 'Promo del Día' }];

    if (activePromo.type === 'combo_qty') {
      const opt = activePromo.options[promoSelectionIndex] || activePromo.options[0];
      finalName = activePromo.name;
      finalPrice = opt.price;
      finalDetails.push({ label: 'Opción Promo', value: opt.label });
    } else if (activePromo.type === 'choice') {
      finalName = `${activePromo.name} (${promoMeatChoice})`;
      finalDetails.push({ label: 'Proteína', value: promoMeatChoice });
    }

    handleAddCustomizedToCart({
      id: `${activePromo.id}-${Date.now()}`,
      name: finalName,
      price: finalPrice,
      quantity: 1,
      image: activePromo.image,
      category: 'combos',
      customizationDetails: finalDetails
    });

    handleClosePromoModal();
    setShowCart(true);
  };
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [showLegalModal, setShowLegalModal] = useState(false);
  const [cashAmountPaid, setCashAmountPaid] = useState('');
  const [cashPhotoFile, setCashPhotoFile] = useState(null);
  // Estados para el cupón de descuento
  const [couponCode, setCouponCode] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState(null); // 'CUMBREMDA' o null
  const [couponError, setCouponError] = useState('');
 

  const [bcvRate, setBcvRate] = useState(() => {
    const cached = localStorage.getItem('cumbre_bcv_rate');
    return cached ? Number(cached) : 48.5;
  });

  useEffect(() => {
    const fetchBcvRate = async () => {
      try {
        const res = await fetch('https://ve.dolarapi.com/v1/dolares/oficial');
        if (res.ok) {
          const data = await res.json();
          const rate = data.promedio || data.price;
          if (rate && !isNaN(rate)) {
            setBcvRate(Number(rate));
            localStorage.setItem('cumbre_bcv_rate', String(rate));
            return;
          }
        }
      } catch (err) {
        console.warn('Fallo primario BCV, intentando respaldo...', err);
      }

      try {
        const fallbackRes = await fetch('https://rates.dolarvzla.com/bcv/latest.json');
        if (fallbackRes.ok) {
          const fallbackData = await fallbackRes.json();
          const rate = fallbackData.usd || fallbackData.rate;
          if (rate && !isNaN(rate)) {
            setBcvRate(Number(rate));
            localStorage.setItem('cumbre_bcv_rate', String(rate));
          }
        }
      } catch (fallbackErr) {
        console.error('Error cargando tasa BCV de respaldo:', fallbackErr);
      }
    };

    fetchBcvRate();
  }, []);

  const formatBs = (dollars) => {
    const bsAmount = (Number(dollars) || 0) * bcvRate;
    return new Intl.NumberFormat('es-VE', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(bsAmount);
  };


  const [cart, setCart] = useState(() => {
    try {
      const saved = localStorage.getItem('cumbre_cart');
      if (!saved) return [];
      const parsed = JSON.parse(saved);
      if (!Array.isArray(parsed)) return [];

      return parsed
        .filter((item) => item && typeof item === 'object')
        .map((item) => {
          const rawPrice = Number(item.price);
          const rawQty = Number(item.quantity);
          const validPrice = !isNaN(rawPrice) && rawPrice >= 0 ? rawPrice : 0;
          const validQty = !isNaN(rawQty) && rawQty > 0 ? Math.floor(rawQty) : 1;

          let details = [];
          if (Array.isArray(item.customizationDetails)) {
            details = item.customizationDetails
              .map((d) => {
                if (typeof d === 'string') return { label: 'Opción', value: d };
                if (d && typeof d === 'object') {
                  return {
                    label: String(d.label || 'Opción'),
                    value: String(d.value || '')
                  };
                }
                return null;
              })
              .filter(Boolean);
          } else if (typeof item.customizationSummary === 'string' && item.customizationSummary) {
            details = item.customizationSummary.split('|').map((s) => {
              const parts = s.split(':');
              if (parts.length >= 2) {
                return { label: parts[0].trim(), value: parts.slice(1).join(':').trim() };
              }
              return { label: 'Detalle', value: s.trim() };
            });
          }

          return {
            id: item.id || `item-${Date.now()}`,
            cartItemId:
              item.cartItemId ||
              `${item.id || 'item'}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
            name: String(item.name || 'Producto'),
            price: validPrice,
            quantity: validQty,
            image: item.image || getFallbackImage(item.category),
            category: item.category || 'otros',
            customizationDetails: details,
            customizationSummary:
              item.customizationSummary ||
              details.map((d) => `${d.label}: ${d.value}`).join(' | '),
            basePrice: Number(item.basePrice) || validPrice,
            rawOptions: item.rawOptions || {}
          };
        });
    } catch (error) {
      console.error('Error al inicializar el carrito desde localStorage:', error);
      return [];
    }
  });

  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  const [showCart, setShowCart] = useState(false);
  const [showCheckoutModal, setShowCheckoutModal] = useState(false);
  const [showDessertUpsell, setShowDessertUpsell] = useState(false);

  const handleAddDessertUpsell = (dessert) => {
    handleAddCustomizedToCart({
      id: dessert.id,
      name: dessert.name,
      price: dessert.price,
      quantity: 1,
      image: dessert.image,
      category: 'postres',
      customizationDetails: dessert.note
        ? [{ label: 'Nota', value: dessert.note }]
        : []
    });
  };
  const handleDecreaseDessertUpsell = (dessertId) => {
    setCart((prevCart) =>
      prevCart
        .map((item) =>
          item.id === dessertId
            ? { ...item, quantity: item.quantity - 1 }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleContinueFromDessertsToCheckout = () => {
    setShowDessertUpsell(false);
    setCheckoutStep(1);
    setCurrentOrderId(generateOrderId());
    setShowCheckoutModal(true);
  };
  const [currentOrderId, setCurrentOrderId] = useState(() => generateOrderId());

  const [customizingProduct, setCustomizingProduct] = useState(null);
  const [showCustomizer, setShowCustomizer] = useState(false);

  // Formulario Checkout
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [deliveryMode, setDeliveryMode] = useState('delivery'); // 'delivery' o 'pickup'
  const [selectedZoneId, setSelectedZoneId] = useState(() => {
    const firstDelivery = deliveryZones.find((z) => z.id !== 'pickup');
    return firstDelivery ? firstDelivery.id : 'pickup';
  });
  const [customerAddress, setCustomerAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('');
  const [notes, setNotes] = useState('');

  // Datos específicos de pago
  const [customerIdCard, setCustomerIdCard] = useState('');
  const [bankOrigin, setBankOrigin] = useState('Banesco');
  const [paymentReference, setPaymentReference] = useState('');
  const [paymentSenderName, setPaymentSenderName] = useState(''); // Titular de Zelle/Zinli/Binance
  const [receiptFile, setReceiptFile] = useState(null);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [orderSuccessData, setOrderSuccessData] = useState(null);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        alert('Por favor, sube un formato de imagen válido (JPG, PNG, JPEG).');
        return;
      }
      setReceiptFile(file);
    }
  };

  useEffect(() => {
    try {
      localStorage.setItem('cumbre_cart', JSON.stringify(cart));
    } catch (e) {
      console.error('Error guardando el carrito en localStorage:', e);
    }
  }, [cart]);

  const handleOpenCustomizer = (product) => {
    setCustomizingProduct(product);
    setShowCustomizer(true);
  };

  const handleAddCustomizedToCart = (customizedItem) => {
    if (!customizedItem) return;

    const validPrice =
      typeof customizedItem.price === 'number' && !isNaN(customizedItem.price)
        ? customizedItem.price
        : Number(customizedItem.price) || 0;

    const validQuantity =
      typeof customizedItem.quantity === 'number' && customizedItem.quantity > 0
        ? Math.floor(customizedItem.quantity)
        : 1;

    // Acepta customizationDetails tanto como arreglo directo o si viene en 'details'
    const details = Array.isArray(customizedItem.customizationDetails)
      ? customizedItem.customizationDetails
      : Array.isArray(customizedItem.details)
      ? customizedItem.details
      : [];

    const sanitizedItem = {
      ...customizedItem,
      id: customizedItem.id || 'item',
      name: customizedItem.name || 'Producto',
      price: validPrice,
      quantity: validQuantity,
      image: customizedItem.image || getFallbackImage(customizedItem.category),
      category: customizedItem.category || 'otros',
      customizationDetails: details,
      customizationSummary:
        customizedItem.customizationSummary ||
        details.map((d) => `${d.label}: ${d.value}`).join(' | '),
      notes: (customizedItem.notes || '').trim()
    };

    setCart((prevCart) => {
      // Convertimos los detalles e ingredientes a texto para comparar
      const incomingDetailsStr = JSON.stringify(sanitizedItem.customizationDetails);
      const incomingNotes = sanitizedItem.notes.toLowerCase();

      // Buscamos si ya existe exactamente el mismo producto con la MISMA personalización y notas
      const existingIndex = prevCart.findIndex((item) => {
        const currentDetailsStr = JSON.stringify(item.customizationDetails || []);
        const currentNotes = (item.notes || '').trim().toLowerCase();

        return (
          item.id === sanitizedItem.id &&
          item.price === sanitizedItem.price &&
          currentDetailsStr === incomingDetailsStr &&
          currentNotes === incomingNotes
        );
      });

      if (existingIndex > -1) {
        // Son exactamente idénticas: suma la cantidad
        const updated = [...prevCart];
        updated[existingIndex] = {
          ...updated[existingIndex],
          quantity: updated[existingIndex].quantity + sanitizedItem.quantity
        };
        return updated;
      }

      // Si tienen acompañantes, precios o personalizaciones distintas: se agrega como tarjeta nueva e independiente
      const uniqueCartId = `${sanitizedItem.id}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      return [...prevCart, { ...sanitizedItem, cartItemId: uniqueCartId }];
    });
  };

  const updateQuantity = (cartItemId, delta) => {
    setCart((prevCart) =>
      prevCart
        .map((item) => {
          if (item.cartItemId === cartItemId) {
            const newQty = item.quantity + delta;
            return newQty > 0 ? { ...item, quantity: newQty } : null;
          }
          return item;
        })
        .filter(Boolean)
    );
  };

  const removeFromCart = (cartItemId) => {
    setCart((prevCart) => prevCart.filter((item) => item.cartItemId !== cartItemId));
  };

  const clearCart = () => {
    if (window.confirm('¿Deseas vaciar todos los productos de tu mochila?')) {
      setCart([]);
    }
  };

  const getBaseProductQuantityInCart = (productId) => {
    return cart
      .filter((i) => i.id === productId)
      .reduce((sum, item) => sum + item.quantity, 0);
  };

  const subtotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [cart]
  );
  const selectedZone = useMemo(
    () => deliveryZones.find((z) => z.id === selectedZoneId) || deliveryZones[0],
    [selectedZoneId]
  );
 const deliveryCost = selectedZone ? selectedZone.price : 0;

// Descuento del 10% si se aplicó el cupón CUMBREMDA
const discountAmount = useMemo(() => {
    return 0;
  }, [appliedCoupon, subtotal]);

const grandTotal = Math.max(0, subtotal - discountAmount + deliveryCost);
  const totalItemsCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

const handleApplyCoupon = () => {
    const code = couponCode.trim().toUpperCase();
    setCouponError('');
    if (!code) return;

    if (code === 'CUMBREMDA' || code === 'CUMBRE7K') {
      setAppliedCoupon(null);
      setCouponError('Este cupón ha vencido.');
      return;
    }

    setAppliedCoupon(null);
    setCouponError('Cupón inválido o no reconocido.');
  };

  const handleRemoveCoupon = () => {
    setAppliedCoupon(null);
    setCouponCode('');
    setCouponError('');
  };
  const filteredItems = useMemo(() => {
    // Hora y fecha oficial de Venezuela
    const vzlaDate = new Date(
      new Date().toLocaleString('en-US', { timeZone: 'America/Caracas' })
    );

    // Se activa automáticamente a partir de mañana (30 de octubre de 2026 a las 00:00)
    const competenciaReleaseDate = new Date('2026-10-30T00:00:00-04:00');
    const isCompetenciaActive = vzlaDate >= competenciaReleaseDate;

    return menuItems.filter((item) => {
      // Si aún no es 30 de octubre, oculta la hamburguesa de competencia
      if (item.id === 'h_bonpland_competencia' && !isCompetenciaActive) {
        return false;
      }

      const matchesCategory =
        selectedCategory === 'all' || item.category === selectedCategory;
      const query = searchQuery.trim().toLowerCase();
      const matchesSearch =
        query === '' ||
        item.name.toLowerCase().includes(query) ||
        (item.description && item.description.toLowerCase().includes(query));

      return matchesCategory && matchesSearch;
    });
  }, [selectedCategory, searchQuery]);

  const handleOpenCheckout = () => {
    setShowCart(false);
    setShowDessertUpsell(true);
  };

  const handleBackToCart = () => {
    setShowCheckoutModal(false);
    setCheckoutStep(1);
    setShowCart(true);
  };

  const handleProceedToStep2 = () => {
    if (selectedZoneId !== 'pickup' && !customerAddress.trim()) {
      alert('Por favor indica tu dirección exacta de entrega y punto de referencia.');
      return;
    }
    setCheckoutStep(2);
  };

  const handleCopyPaymentDetails = (text) => {
    navigator.clipboard.writeText(text);
    setCopiedText(true);
    setTimeout(() => setCopiedText(false), 2000);
  };

 const handleCheckout = async (e) => {
    e.preventDefault();
    if (cart.length === 0) return;

    if (!paymentMethod) {
      alert('Por favor selecciona un método de pago para continuar.');
      return;
    }

    if (!customerName.trim()) {
      alert('Por favor indica tu Nombre y Apellido.');
      return;
    }

    if (!customerPhone.trim()) {
      alert('Por favor indica tu Teléfono de contacto (WhatsApp).');
      return;
    }

    // Identificador para métodos digitales internacionales
    const isDigitalInternational = ['Zelle', 'Zinli', 'Binance Pay (USDT)'].includes(paymentMethod);

    // Validación de monto mínimo ÚNICAMENTE para Zelle
    if (paymentMethod === 'Zelle' && grandTotal < 15) {
      alert('El monto mínimo para cancelar con Zelle es de $15.00.');
      return;
    }

    if (!termsAccepted) {
      alert('Debes aceptar los Términos y Condiciones y la Política de Privacidad para enviar tu pedido.');
      return;
    }

    // Validaciones para Zelle, Zinli o Binance (titular y capture obligatorios)
    if (isDigitalInternational) {
      if (!paymentSenderName.trim()) {
        alert(`Por favor coloca el Nombre del titular de la cuenta que envió el pago por ${paymentMethod}.`);
        return;
      }
      if (!receiptFile) {
        alert(`Es obligatorio adjuntar la captura del comprobante para verificar tu pago por ${paymentMethod}.`);
        return;
      }
    }

    // Validaciones Pago Móvil
    if (paymentMethod === 'Pago Móvil') {
      if (!customerIdCard.trim()) {
        alert('Por favor ingresa la cédula del titular del Pago Móvil.');
        return;
      }
      if (!paymentReference.trim() || paymentReference.trim().length < 4) {
        alert('Por favor ingresa al menos los últimos 4 dígitos de la referencia.');
        return;
      }
      if (!receiptFile) {
        alert('Por favor adjunta la captura de pantalla del comprobante de Pago Móvil.');
        return;
      }
    }

    // Validación para Efectivo Divisas ($)
    if (paymentMethod === 'Efectivo Divisas ($)') {
      const paid = parseFloat(cashAmountPaid);
      if (!paid || paid < grandTotal) {
        alert(`Por favor indica el monto con el que pagarás (debe ser igual o mayor a $${grandTotal.toFixed(2)}).`);
        return;
      }
      if (!receiptFile) {
        alert('Es obligatorio adjuntar una foto de los billetes para verificar su estado.');
        return;
      }
    }

    setIsSubmitting(true);
    const orderId = currentOrderId || generateOrderId();
    const cashPaid = parseFloat(cashAmountPaid) || grandTotal;
    const cashChange = cashPaid > grandTotal ? cashPaid - grandTotal : 0;

    const orderPayload = {
      orderId,
      customerName: customerName.trim(),
      customerIdCard: customerIdCard.trim() || 'N/A',
      customerPhone: customerPhone.trim(),
      deliveryZone: deliveryMode === 'pickup' ? 'Pick Up: Feria C.C. Plaza Mayor' : selectedZone.name,
      deliveryAddress: deliveryMode === 'pickup' ? null : customerAddress.trim(),
      deliveryCost: deliveryMode === 'pickup' ? 0 : deliveryCost,
      subtotal,
      discountAmount,
      couponApplied: appliedCoupon || 'Ninguno',
      grandTotal,
      grandTotalBs: formatBs(grandTotal),
      bcvRate: bcvRate.toFixed(2),
      paymentMethod,
      bankOrigin: paymentMethod === 'Pago Móvil' ? bankOrigin : 'N/A',
      paymentReference: paymentMethod === 'Pago Móvil' ? paymentReference.trim() : 'N/A',
      paymentSenderName: isDigitalInternational ? paymentSenderName.trim() : 'N/A',
      cashAmountPaid: paymentMethod === 'Efectivo Divisas ($)' ? `$${cashPaid.toFixed(2)}` : 'N/A',
      cashChangeDue: paymentMethod === 'Efectivo Divisas ($)' ? `$${cashChange.toFixed(2)}` : 'N/A',
      notes: notes.trim(),
      items: cart
    };

    try {
      await sendOrderToTelegram(orderPayload, receiptFile);
      setOrderSuccessData(orderPayload);
      setCart([]);
      localStorage.removeItem('cumbre_cart');
    } catch (error) {
      console.error('Error al procesar comanda:', error);
      alert('Hubo un problema al enviar tu pedido. Por favor intenta nuevamente.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-vh-100 d-flex flex-column" style={{ backgroundColor: 'var(--cf-bg-main)' }}>
      {/* NAVBAR */}
      <Navbar sticky="top" className="cf-navbar py-2 px-3">
        <Container className="d-flex align-items-center justify-content-between">
          <div className="d-flex align-items-center gap-3">
            <a
              href="#home"
              className="cf-brand d-flex align-items-center gap-2"
              onClick={() => {
                setSelectedCategory('all');
                setSearchQuery('');
              }}
            >
              <img 
                src="/logocumbrefood.png" 
                alt="Logo Cumbre" 
                style={{ height: '38px', width: 'auto', objectFit: 'contain' }} 
              />
              <span
                className="fw-black"
                style={{
                  background: 'linear-gradient(135deg, #ffffff 25%, #f59e0b 80%, #d97706 100%)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  letterSpacing: '1.5px',
                  fontSize: '1.4rem',
                  fontWeight: '900'
                }}
              >
                CUMBRE
              </span>
            </a>
            <div 
              className="d-none d-md-inline-flex cf-nav-badge" 
              style={{ cursor: 'pointer' }}
              onClick={() => !isOpen && setShowClosedModal(true)}
            >
              <span 
                className="cf-nav-badge-dot" 
                style={{ backgroundColor: isOpen ? '#22c55e' : '#ef4444' }}
              ></span>
              <span>Mérida • {isOpen ? 'Abierto' : 'Cerrado'}</span>
            </div>
          </div>

          <div className="d-flex align-items-center gap-2">
            <button
              type="button"
              className="cf-cart-btn"
              onClick={() => setShowCart(true)}
              aria-label="Ver Mochila de Pedidos"
            >
              <span>🛒</span>
              <span className="d-none d-sm-inline">Mi Mochila</span>
              {totalItemsCount > 0 && (
                <span className="cf-cart-badge-count">{totalItemsCount}</span>
              )}
            </button>
          </div>
        </Container>
      </Navbar>

      {/* HERO BANNER */}
      <section className="cf-hero">
        <Container>
          <div className="cf-hero-badges">
            <span className="cf-hero-badge-pill fire">🔥 SABOR ARTESANAL DE ALTURA</span>
            <span className="cf-hero-badge-pill highlight">📍 Pick Up: Feria C.C. Plaza Mayor</span>
            <span className="cf-hero-badge-pill">🛵 Delivery Activo en Toda Mérida</span>
          </div>

          <h1 className="cf-hero-title">
            Hamburguesas y Platos de <span className="cf-brand-highlight">Altura</span>
          </h1>
          <p className="cf-hero-subtitle">
            Inspiradas en los picos más altos de la Sierra Nevada.<br />
            ¡Haz cumbre con nosotros!
          </p>

          <div className="cf-hero-search-wrapper">
            <div className="cf-search-box">
              <span className="cf-search-icon">🔍</span>
              <input
                type="text"
                className="cf-search-input"
                placeholder="¿Qué te provoca hoy? Busca por nombre o ingredientes..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                aria-label="Buscar productos"
              />
              {searchQuery && (
                <button
                  type="button"
                  className="cf-search-clear-btn"
                  onClick={() => setSearchQuery('')}
                  title="Limpiar búsqueda"
                >
                  ✕
                </button>
              )}
            </div>
            {searchQuery && (
              <div className="cf-search-results-count">
                Mostrando {filteredItems.length} resultado{filteredItems.length !== 1 ? 's' : ''} para "{searchQuery}"
              </div>
            )}
          </div>
        </Container>
      </section>

      {/* CATEGORÍAS */}
      <div className="cf-category-nav-wrapper">
        <Container>
          <div className="category-scroll">
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                className={`cf-category-pill ${selectedCategory === cat.id ? 'active' : ''}`}
                onClick={() => setSelectedCategory(cat.id)}
              >
                <span>{cat.name}</span>
              </button>
            ))}
          </div>
        </Container>
      </div>

      {/* CATÁLOGO DE PRODUCTOS */}
      <main className="flex-grow-1 pb-5">
        <Container>
          {filteredItems.length === 0 ? (
            <div className="cf-empty-state">
              <span className="cf-empty-icon">🔍</span>
              <h4 className="fw-bold text-white mb-2">No encontramos coincidencias</h4>
              <p className="text-cf-muted small mb-4">
                No hay productos que coincidan con tu búsqueda "{searchQuery}".
              </p>
              <Button
                variant="outline-warning"
                className="rounded-pill px-4 fw-bold"
                onClick={() => { setSearchQuery(''); setSelectedCategory('all'); }}
              >
                Ver todo el Menú
              </Button>
            </div>
          ) : (
            <Row xs={1} sm={2} lg={3} xl={3} className="g-4">
              {filteredItems.map((item) => {
                const qtyInCart = getBaseProductQuantityInCart(item.id);
                const categoryObj = categories.find((c) => c.id === item.category);

                return (
                  <Col key={item.id}>
                    <div className="product-card">
                      <div
                        className="product-card-img-wrap"
                        onClick={() => !item.outOfStock && handleOpenCustomizer(item)}
                        style={{ cursor: 'pointer' }}
                      >
                        <img
                          src={item.image}
                          alt={item.name}
                          className="product-card-img"
                          loading="lazy"
                          decoding="async"
                          onError={(e) => {
                            e.currentTarget.onerror = null;
                            e.currentTarget.src = getFallbackImage(item.category);
                          }}
                        />

                        <div className="price-tag">
                          ${item.price.toFixed(2)}
                        </div>

                        {categoryObj && (
                          <div className="product-card-cat-badge">
                            {categoryObj.name}
                          </div>
                        )}
                      </div>

                      <div className="product-card-body">
                        <h3
                          className="product-card-title"
                          onClick={() => !item.outOfStock && handleOpenCustomizer(item)}
                          style={{ cursor: 'pointer' }}
                        >
                          {item.name}
                        </h3>
                        {/* Después */}
                        <ExpandableText text={item.description} maxChars={80} />

                        <div className="mt-auto pt-2">
                          <button
                            type="button"
                            className={`btn-cf-add ${item.outOfStock ? 'opacity-50' : ''}`}
                            disabled={item.outOfStock}
                            onClick={() => !item.outOfStock && handleOpenCustomizer(item)}
                            style={item.outOfStock ? { cursor: 'not-allowed', backgroundColor: '#57534e' } : {}}
                          >
                            <span>
                              {item.outOfStock
                                ? '🚫 Agotado por hoy'
                                : qtyInCart > 0
                                ? `+ Agregar (${qtyInCart} en Mochila)`
                                : '+ Agregar'}
                            </span>
                          </button>
                        </div>
                      </div>
                    </div>
                  </Col>
                );
              })}
            </Row>
          )}
        </Container>
      </main>

      {/* MODAL PERSONALIZADOR */}
      <ProductCustomizerModal
        show={showCustomizer}
        onHide={() => setShowCustomizer(false)}
        product={customizingProduct}
        onAddToCart={handleAddCustomizedToCart}
        getFallbackImage={getFallbackImage}
      />

      {/* BARRA FLOTANTE INFERIOR */}
      {totalItemsCount > 0 && !showCart && !showCheckoutModal && (
        <aside className="floating-cart-bar" aria-label="Resumen rápido de pedido">
          <div className="floating-cart-content" onClick={() => setShowCart(true)}>
            <div className="floating-cart-info">
              <div className="floating-cart-icon-wrap">
                <span>🛒</span>
                <span className="floating-cart-badge">{totalItemsCount}</span>
              </div>
              <div className="floating-cart-text">
                <span className="floating-cart-label">Tu Mochila</span>
                <span className="floating-cart-total">${subtotal.toFixed(2)}</span>
              </div>
            </div>
            <button
              type="button"
              className="btn-floating-view"
              onClick={(e) => {
                e.stopPropagation();
                setShowCart(true);
              }}
            >
              <span>Ver Mochila</span>
              <span>→</span>
            </button>
          </div>
        </aside>
      )}

      {/* FASE 1: OFFCANVAS DE MOCHILA */}
      <Offcanvas
        show={showCart}
        onHide={() => setShowCart(false)}
        placement="end"
        className="cf-offcanvas"
      >
        <Offcanvas.Header className="cf-offcanvas-header d-flex align-items-center justify-content-between">
          <div className="cf-offcanvas-title">
            <span>🎒</span>
            <span>Tu Mochila ({totalItemsCount})</span>
          </div>
          <button
            type="button"
            className="btn-close btn-close-white-custom"
            onClick={() => setShowCart(false)}
            aria-label="Cerrar mochila"
          ></button>
        </Offcanvas.Header>

        <Offcanvas.Body className="d-flex flex-column p-3">
          {cart.length === 0 ? (
            <div className="text-center my-auto py-5 text-cf-muted">
              <span className="fs-1 d-block mb-3">🎒</span>
              <h5 className="fw-bold text-white mb-2">Tu mochila está vacía</h5>
              <p className="small text-cf-muted mb-4">
                Explora el menú y agrega tus productos favoritos.
              </p>
              <Button
                variant="warning"
                className="rounded-pill fw-bold px-4"
                onClick={() => setShowCart(false)}
              >
                Explorar Menú
              </Button>
            </div>
          ) : (
            <>
              <div className="d-flex justify-content-between align-items-center mb-3 px-1">
                <span className="small text-cf-muted fw-bold">PRODUCTOS EN TU MOCHILA</span>
                <button
                  type="button"
                  className="btn btn-link text-danger text-decoration-none p-0 small fw-semibold"
                  onClick={clearCart}
                >
                  Vaciar Mochila
                </button>
              </div>

              <div className="cf-cart-items-scroll flex-grow-1 mb-3">
                {cart.map((item) => {
                  const itemSubtotal = item.price * item.quantity;

                  return (
                    <div key={item.cartItemId} className="cf-cart-item">
                      <img
                        src={item.image}
                        alt={item.name}
                        className="cf-cart-item-img"
                        onError={(e) => {
                          e.currentTarget.onerror = null;
                          e.currentTarget.src = getFallbackImage(item.category);
                        }}
                      />

                      <div className="cf-cart-item-details">
                        <div className="cf-cart-item-title" title={item.name}>
                          {item.name}
                        </div>

                        {item.customizationDetails && item.customizationDetails.length > 0 && (
                          <div className="cf-cart-item-modifiers">
                            {item.customizationDetails.map((detail, idx) => (
                              <span key={idx} className="cf-modifier-badge">
                                <strong>{detail.label}:</strong> {detail.value}
                              </span>
                            ))}
                          </div>
                        )}

                        <div className="d-flex align-items-center justify-content-between mt-2 flex-wrap gap-2">
                          <div>
                            <span className="cf-cart-item-price">${item.price.toFixed(2)}</span>
                            <span className="cf-cart-item-subtotal ms-2">
                              (${itemSubtotal.toFixed(2)})
                            </span>
                          </div>

                          <div className="cf-cart-qty-group">
                            <button
                              type="button"
                              className="btn-cf-qty-ctrl"
                              onClick={() => updateQuantity(item.cartItemId, -1)}
                              title={item.quantity === 1 ? 'Eliminar ítem' : 'Disminuir'}
                              aria-label="Disminuir cantidad"
                            >
                              −
                            </button>
                            <span className="cf-qty-display">{item.quantity}</span>
                            <button
                              type="button"
                              className="btn-cf-qty-ctrl"
                              onClick={() => updateQuantity(item.cartItemId, 1)}
                              title="Aumentar"
                              aria-label="Aumentar cantidad"
                            >
                              +
                            </button>
                          </div>
                        </div>
                      </div>

                      <button
                        type="button"
                        className="btn-cf-remove"
                        onClick={() => removeFromCart(item.cartItemId)}
                        title="Eliminar producto"
                        aria-label={`Eliminar ${item.name}`}
                      >
                        ✕
                      </button>
                    </div>
                  );
                })}
              </div>

              <div className="cf-cart-drawer-footer">
                <div className="cf-summary-box mb-3">
                  <div className="cf-summary-row total mb-0 d-flex justify-content-between align-items-center">
                    <span>Subtotal Mochila:</span>
                    <div className="text-end">
                      <div className="total-amount text-success fw-black fs-4">${subtotal.toFixed(2)}</div>
                      <div className="text-secondary fw-semibold" style={{ fontSize: '0.9rem' }}>
                        ≈ {formatBs(subtotal)} Bs.
                      </div>
                    </div>
                  </div>
                  <div className="d-flex justify-content-between align-items-center mt-2 pt-2 border-top border-secondary border-opacity-25" style={{ fontSize: '0.75rem' }}>
                    <span className="text-cf-muted">* El método de entrega y pago se configuran al cancelar.</span>
                    <span className="badge bg-dark border border-secondary text-warning">
                      Tasa BCV: {bcvRate.toFixed(2)} Bs/$
                    </span>
                  </div>
                </div>

                <div className="d-flex flex-column gap-2">
                  <button
                    type="button"
                    className="btn-cf-primary-checkout"
                    onClick={handleOpenCheckout}
                  >
                    <span>Ir a Cancelar / Pagar</span>
                    <span>→</span>
                  </button>

                  <button
                    type="button"
                    className="btn-cf-secondary-continue"
                    onClick={() => setShowCart(false)}
                  >
                    + Seguir pidiendo / Volver al Menú
                  </button>
                </div>
              </div>
            </>
          )}
        </Offcanvas.Body>
      </Offcanvas>

      {/* PASO INTERMEDIO: SUGERENCIA DE POSTRES ANTES DE PAGAR */}
      <Modal
        show={showDessertUpsell}
        onHide={() => setShowDessertUpsell(false)}
        centered
        contentClassName="border-0 bg-transparent"
      >
        <div
          className="p-4 text-center text-white position-relative mx-auto"
          style={{
            backgroundColor: '#161311',
            borderRadius: '24px',
            border: '2px solid #d97706',
            boxShadow: '0 25px 60px rgba(0, 0, 0, 0.92)',
            width: '95%',
            maxWidth: '440px'
          }}
        >
          {/* Botón cerrar */}
          <button
            type="button"
            className="btn-close btn-close-white position-absolute top-0 end-0 m-3"
            onClick={() => setShowDessertUpsell(false)}
            aria-label="Cerrar"
          ></button>

          <div className="mb-2">
            <span
              className="badge bg-warning text-dark fw-black text-uppercase px-3 py-1"
              style={{ fontSize: '0.72rem', letterSpacing: '0.5px' }}
            >
              🍰 EL TOQUE DULCE
            </span>
          </div>

          <h4 className="fw-black text-white mb-1" style={{ fontSize: '1.35rem' }}>
            ¿Deseas agregar un postrecito?
          </h4>
          <p className="text-secondary small mb-3" style={{ fontSize: '0.82rem' }}>
            Completa tu pedido antes de pasar al pago
          </p>

          {/* Tarjetas de postres */}
          <div className="d-flex flex-column gap-2 mb-4 text-start">
            {DESSERT_UPSELLS.map((dessert) => {
              const qtyInCart = getBaseProductQuantityInCart(dessert.id);

              return (
                <div
                  key={dessert.id}
                  className="p-2 px-3 rounded-4 d-flex align-items-center justify-content-between gap-2"
                  style={{
                    backgroundColor: '#1f1a16',
                    border:
                      qtyInCart > 0
                        ? '1.5px solid #22c55e'
                        : '1px solid rgba(255, 255, 255, 0.1)'
                  }}
                >
                  <div className="d-flex align-items-center gap-3">
                    <img
                      src={dessert.image}
                      alt={dessert.name}
                      className="rounded-3"
                      style={{
                        width: '54px',
                        height: '54px',
                        objectFit: 'cover',
                        flexShrink: 0
                      }}
                      onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src = '/hero_background.jpg';
                      }}
                    />
                    <div>
                      <div className="fw-bold text-white" style={{ fontSize: '0.95rem' }}>
                        {dessert.name}
                      </div>
                      <div className="fw-black text-warning" style={{ fontSize: '0.9rem' }}>
                        ${dessert.price.toFixed(2)}{' '}
                        <span className="text-secondary fw-normal" style={{ fontSize: '0.75rem' }}>
                          ({formatBs(dessert.price)} Bs.)
                        </span>
                      </div>
                      {dessert.note && (
                        <div
                          className="text-info fw-semibold mt-0.5"
                          style={{ fontSize: '0.74rem' }}
                        >
                          💬 {dessert.note}
                        </div>
                      )}
                    </div>
                  </div>

                  {qtyInCart > 0 ? (
                    <div
                      className="d-flex align-items-center gap-2 rounded-pill px-2 py-1 flex-shrink-0"
                      style={{
                        backgroundColor: '#22c55e',
                        color: '#000000'
                      }}
                    >
                      <button
                        type="button"
                        className="btn btn-sm p-0 fw-black d-flex align-items-center justify-content-center"
                        style={{
                          width: '22px',
                          height: '22px',
                          borderRadius: '50%',
                          backgroundColor: 'rgba(0,0,0,0.18)',
                          color: '#000000',
                          border: 'none',
                          fontSize: '0.95rem',
                          lineHeight: 1
                        }}
                        onClick={() => handleDecreaseDessertUpsell(dessert.id)}
                        aria-label="Restar postre"
                      >
                        −
                      </button>
                      <span className="fw-black px-1" style={{ fontSize: '0.85rem' }}>
                        {qtyInCart}
                      </span>
                      <button
                        type="button"
                        className="btn btn-sm p-0 fw-black d-flex align-items-center justify-content-center"
                        style={{
                          width: '22px',
                          height: '22px',
                          borderRadius: '50%',
                          backgroundColor: 'rgba(0,0,0,0.18)',
                          color: '#000000',
                          border: 'none',
                          fontSize: '0.95rem',
                          lineHeight: 1
                        }}
                        onClick={() => handleAddDessertUpsell(dessert)}
                        aria-label="Sumar postre"
                      >
                        +
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      className="btn btn-sm fw-bold rounded-pill px-3 py-1 flex-shrink-0"
                      style={{
                        backgroundColor: '#d97706',
                        color: '#ffffff',
                        border: 'none',
                        fontSize: '0.78rem'
                      }}
                      onClick={() => handleAddDessertUpsell(dessert)}
                    >
                      + Agregar
                    </button>
                  )}
                </div>
              );
            })}
          </div>

          {/* Botones de navegación */}
          <div className="d-flex flex-column gap-2">
            <button
              type="button"
              className="btn w-100 py-2 fw-black text-uppercase"
              style={{
                backgroundColor: '#22c55e',
                color: '#000000',
                borderRadius: '9999px',
                fontSize: '0.9rem',
                border: 'none',
                boxShadow: '0 0 14px rgba(34, 197, 94, 0.4)'
              }}
              onClick={handleContinueFromDessertsToCheckout}
            >
              Continuar a Pagar →
            </button>

            <button
              type="button"
              className="btn btn-link text-secondary text-decoration-none py-1"
              style={{ fontSize: '0.8rem' }}
              onClick={() => {
                setShowDessertUpsell(false);
                setShowCart(true);
              }}
            >
              ← Volver a Mi Mochila
            </button>
          </div>
        </div>
      </Modal>

      {/* FASE 2: MODAL DE CHECKOUT EN 2 PASOS */}
      <Modal
        show={showCheckoutModal}
        onHide={() => {
          if (!isSubmitting) {
            setShowCheckoutModal(false);
            setCheckoutStep(1);
            if (orderSuccessData) setOrderSuccessData(null);
          }
        }}
        centered
        size="lg"
        className="cf-checkout-modal"
        backdropClassName="cf-modal-backdrop"
        scrollable
      >
        <Modal.Header className="cf-checkout-modal-header d-flex align-items-center justify-content-between">
          <div>
            <div className="cf-modal-badge-order mb-1 d-flex align-items-center gap-2">
              <span> Pedido: <strong>#{orderSuccessData ? orderSuccessData.orderId : currentOrderId}</strong></span>
              {!orderSuccessData && (
                <span className="badge bg-dark border border-secondary text-warning" style={{ fontSize: '0.72rem' }}>
                  Paso {checkoutStep} de 2
                </span>
              )}
            </div>
            <Modal.Title className="cf-checkout-modal-title">
              <span>{orderSuccessData ? '✅' : checkoutStep === 1 ? '' : '💳'}</span>
              <span>
                {orderSuccessData 
                  ? 'Comanda Confirmada' 
                  : checkoutStep === 1 
                    ? 'Resumen del Pedido & Entrega' 
                    : 'Método de Pago & Contacto'}
              </span>
            </Modal.Title>
          </div>
          <button
            type="button"
            className="btn-close btn-close-white-custom"
            onClick={() => {
              if (!isSubmitting) {
                setShowCheckoutModal(false);
                setCheckoutStep(1);
                if (orderSuccessData) setOrderSuccessData(null);
              }
            }}
            aria-label="Cerrar ventana"
          ></button>
        </Modal.Header>

        <Modal.Body className="cf-checkout-modal-body p-3 p-md-4 w-100" style={{ overflowX: 'hidden' }}>
          {orderSuccessData ? (
            /* PANTALLA DE ÉXITO */
            <div className="text-center py-4 px-2 d-flex flex-column align-items-center">
              <div 
                className="d-flex align-items-center justify-content-center rounded-circle mb-3"
                style={{ 
                  width: '74px', 
                  height: '74px', 
                  backgroundColor: 'rgba(34, 197, 94, 0.15)', 
                  border: '2px solid #22c55e' 
                }}
              >
                <span style={{ fontSize: '2.4rem' }}>✅</span>
              </div>

              <h4 className="fw-bold text-white mb-1">¡Comanda Enviada a Cocina!</h4>
              <p className="text-secondary small mb-3">
                Hemos recibido tu orden con éxito en nuestro sistema de despacho.
              </p>

              <div 
                className="w-100 p-3 rounded text-start mb-3" 
                style={{ backgroundColor: '#141210', border: '1px solid #383028', fontSize: '0.88rem' }}
              >
                <div className="d-flex justify-content-between mb-2 pb-2 border-bottom border-secondary border-opacity-25">
                  <span className="text-secondary">Número de Pedido:</span>
                  <span className="fw-bold text-warning fs-6">#{orderSuccessData.orderId}</span>
                </div>
                <div className="d-flex justify-content-between mb-1">
                  <span className="text-secondary">Cliente:</span>
                  <span className="text-white">{orderSuccessData.customerName}</span>
                </div>
                <div className="d-flex justify-content-between mb-1">
                  <span className="text-secondary">Teléfono:</span>
                  <span className="text-white">{orderSuccessData.customerPhone}</span>
                </div>
                <div className="d-flex justify-content-between mb-1">
                  <span className="text-secondary">Modalidad:</span>
                  <span className="text-white">{orderSuccessData.deliveryZone}</span>
                </div>
                {orderSuccessData.deliveryAddress && (
                  <div className="d-flex justify-content-between mb-1">
                    <span className="text-secondary">Dirección:</span>
                    <span className="text-white text-end" style={{ maxWidth: '65%' }}>{orderSuccessData.deliveryAddress}</span>
                  </div>
                )}
                <div className="d-flex justify-content-between mb-1">
                  <span className="text-secondary">Método de Pago:</span>
                  <span className="text-white">{orderSuccessData.paymentMethod}</span>
                </div>
                {orderSuccessData.paymentMethod === 'Pago Móvil' && (
                  <>
                    <div className="d-flex justify-content-between mb-1">
                      <span className="text-secondary">Banco Origen:</span>
                      <span className="text-white">{orderSuccessData.bankOrigin}</span>
                    </div>
                    <div className="d-flex justify-content-between mb-1">
                      <span className="text-secondary">Referencia:</span>
                      <span className="text-white">***{orderSuccessData.paymentReference}</span>
                    </div>
                  </>
                )}
                {['Zelle', 'Zinli', 'Binance Pay (USDT)'].includes(orderSuccessData.paymentMethod) && (
                  <div className="d-flex justify-content-between mb-1">
                    <span className="text-secondary">Titular emisor:</span>
                    <span className="text-white">{orderSuccessData.paymentSenderName}</span>
                  </div>
                )}
                <div className="d-flex justify-content-between mt-2 pt-2 border-top border-secondary border-opacity-25">
                  <div>
                    <span className="fw-bold text-white d-block">TOTAL:</span>
                    <small className="text-secondary">Tasa BCV: {orderSuccessData.bcvRate} Bs.</small>
                  </div>
                  <div className="text-end">
                    <span className="fw-bold text-success fs-5">${orderSuccessData.grandTotal.toFixed(2)}</span>
                    <div className="fw-bold text-warning small">{orderSuccessData.grandTotalBs} Bs.</div>
                  </div>
                </div>
              </div>

              <div 
                className="p-3 rounded mb-4 w-100" 
                style={{ backgroundColor: '#211a14', border: '1px dashed #d97706' }}
              >
                <p className="small text-warning m-0" style={{ fontSize: '0.82rem' }}>
                  📲 Caja procesará tu pedido y te contactará vía WhatsApp para coordinar la entrega.
                </p>
              </div>

              <button
                type="button"
                className="btn w-100 py-2 fw-bold"
                style={{ 
                  backgroundColor: '#d97706', 
                  color: '#ffffff', 
                  borderRadius: '9999px', 
                  border: 'none',
                  boxShadow: '0 0 14px rgba(217, 119, 6, 0.45)'
                }}
                onClick={() => {
                  setOrderSuccessData(null);
                  setShowCheckoutModal(false);
                  setCheckoutStep(1);
                }}
              >
                Entendido, volver al Menú
              </button>
            </div>
          ) : (
            <div>
              {/* =========================================================================
                  PASO 1: 1º ÍTEMS Y PRECIOS -> 2º BLOQUE TOTAL -> 3º MODALIDAD ENTREGA
                  ========================================================================= */}
              {checkoutStep === 1 && (
                <div>
                  {/* 1. ÍTEMS CON SUS PRECIOS DESGLOSADOS */}
                  <div
                    className="p-3 mb-3"
                    style={{
                      backgroundColor: '#120f0d',
                      border: '1px solid rgba(255, 255, 255, 0.08)',
                      borderRadius: '16px'
                    }}
                  >
                    {/* Cabecera: Título con ícono y Monto en dorado */}
                    <div className="d-flex justify-content-between align-items-center mb-2">
                      <div className="d-flex align-items-center gap-2">
                        <span style={{ fontSize: '1.2rem' }}>🎒</span>
                        <span
                          className="fw-black text-white text-uppercase"
                          style={{ fontSize: '0.95rem', letterSpacing: '0.5px' }}
                        >
                          RESUMEN DE PRODUCTOS ({totalItemsCount} ÍTEMS)
                        </span>
                      </div>
                      <span
                        className="fw-black"
                        style={{
                          color: '#f59e0b',
                          fontSize: '1.25rem'
                        }}
                      >
                        ${subtotal.toFixed(2)}
                      </span>
                    </div>

                    {/* Chips de productos */}
                    <div className="d-flex flex-wrap gap-2 pt-1">
                      {cart.map((item) => (
                        <div
                          key={item.cartItemId}
                          className="d-inline-flex align-items-center px-3 py-1"
                          style={{
                            backgroundColor: '#1c1714',
                            border: '1px solid rgba(255, 255, 255, 0.12)',
                            borderRadius: '10px',
                            fontSize: '0.88rem'
                          }}
                        >
                          <span className="fw-bold me-1" style={{ color: '#facc15' }}>
                            {item.quantity}x
                          </span>
                          <span className="text-white me-1">{item.name}</span>
                          <span className="text-secondary" style={{ fontSize: '0.82rem' }}>
                            (${ (item.price * item.quantity).toFixed(2) })
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                  {/* 2. BLOQUE DE TOTAL INMEDIATO ARRIBA */}
                  <div 
                    className="p-3 rounded-3 mb-3" 
                    style={{ 
                      backgroundColor: '#120f0d', 
                      border: '1px solid rgba(255, 255, 255, 0.08)' 
                    }}
                  >
                    <div className="d-flex justify-content-between align-items-center mb-1">
                      <span className="text-secondary" style={{ fontSize: '0.9rem' }}>
                        Subtotal Productos:
                      </span>
                      <div className="text-end">
                        <span className="fw-bold text-white fs-6">${subtotal.toFixed(2)}</span>
                        <span className="text-secondary small ms-2">({formatBs(subtotal)} Bs.)</span>
                      </div>
                    </div>

                    <div className="d-flex justify-content-between align-items-center mb-2">
                      <span className="text-secondary" style={{ fontSize: '0.9rem' }}>
                        Modalidad ({selectedZone.id === 'pickup' ? 'Pick Up' : selectedZone.name}):
                      </span>
                      <div className="text-end">
                        {deliveryCost === 0 ? (
                          <span className="fw-bold text-white">Gratis</span>
                        ) : (
                          <>
                            <span className="fw-bold text-white fs-6">${deliveryCost.toFixed(2)}</span>
                            <span className="text-secondary small ms-2">({formatBs(deliveryCost)} Bs.)</span>
                          </>
                        )}
                      </div>
                    </div>

                    <div className="d-flex justify-content-between align-items-end pt-2 border-top border-secondary border-opacity-25">
                      <div>
                        <div 
                          className="fw-black text-white text-uppercase" 
                          style={{ fontSize: '1.25rem', letterSpacing: '0.5px' }}
                        >
                          TOTAL:
                        </div>
                        <span 
                          className="badge mt-1 px-2 py-1 text-warning fw-bold"
                          style={{ 
                            backgroundColor: 'rgba(217, 119, 6, 0.12)', 
                            border: '1px solid rgba(217, 119, 6, 0.35)', 
                            borderRadius: '6px', 
                            fontSize: '0.75rem' 
                          }}
                        >
                          Tasa Oficial BCV: {bcvRate.toFixed(2)} Bs.
                        </span>
                      </div>

                      <div className="text-end">
                        <div 
                          className="fw-black" 
                          style={{ 
                            color: '#22c55e', 
                            fontSize: '1.85rem', 
                            lineHeight: '1.1' 
                          }}
                        >
                          ${grandTotal.toFixed(2)}
                        </div>
                        <div 
                          className="fw-bold text-warning" 
                          style={{ 
                            fontSize: '1.2rem', 
                            letterSpacing: '0.5px' 
                          }}
                        >
                          {formatBs(grandTotal)} Bs.
                        </div>
                      </div>
                    </div>
                  </div>

                 {/* 3. MODALIDAD DE ENTREGA Y NOTAS */}
                  <div className="mb-3">
                    <label className="form-label small fw-bold text-uppercase text-warning mb-2 d-flex align-items-center gap-1">
                      <span>🛵</span> MODALIDAD DE ENTREGA *
                    </label>

                    {/* TARJETAS SELECTORAS (DELIVERY VS RETIRO EN LOCAL) */}
                    <div className="row g-2 mb-3 mx-0">
                      {/* Tarjeta Delivery */}
                      <div className="col-6">
                        <div
                          role="button"
                          tabIndex={0}
                          onClick={() => {
                            setDeliveryMode('delivery');
                            if (selectedZoneId === 'pickup') {
                              const firstDelivery = deliveryZones.find((z) => z.id !== 'pickup');
                              if (firstDelivery) setSelectedZoneId(firstDelivery.id);
                            }
                          }}
                          className="p-3 text-center rounded-4 h-100 d-flex flex-column align-items-center justify-content-center"
                          style={{
                            cursor: 'pointer',
                            backgroundColor: deliveryMode === 'delivery' ? '#1c1611' : '#120f0d',
                            border: deliveryMode === 'delivery' ? '2px solid #f59e0b' : '1px solid rgba(255, 255, 255, 0.1)',
                            boxShadow: deliveryMode === 'delivery' ? '0 0 14px rgba(245, 158, 11, 0.25)' : 'none',
                            transition: 'all 0.2s ease-in-out'
                          }}
                        >
                          <span style={{ fontSize: '1.75rem' }} className="mb-1">🛵</span>
                          <span className={`fw-black ${deliveryMode === 'delivery' ? 'text-warning' : 'text-white'}`} style={{ fontSize: '0.98rem' }}>
                            Delivery
                          </span>
                          <span className="small text-secondary mt-1 fw-semibold" style={{ fontSize: '0.78rem' }}>
                            {deliveryMode === 'delivery' && selectedZone && selectedZone.id !== 'pickup'
                              ? `+$${selectedZone.price.toFixed(2)}`
                              : 'Tarifa por zona'}
                          </span>
                        </div>
                      </div>

                      {/* Tarjeta Retiro en Local */}
                      <div className="col-6">
                        <div
                          role="button"
                          tabIndex={0}
                          onClick={() => {
                            setDeliveryMode('pickup');
                            setSelectedZoneId('pickup');
                          }}
                          className="p-3 text-center rounded-4 h-100 d-flex flex-column align-items-center justify-content-center"
                          style={{
                            cursor: 'pointer',
                            backgroundColor: deliveryMode === 'pickup' ? '#1c1611' : '#120f0d',
                            border: deliveryMode === 'pickup' ? '2px solid #22c55e' : '1px solid rgba(255, 255, 255, 0.1)',
                            boxShadow: deliveryMode === 'pickup' ? '0 0 14px rgba(34, 197, 94, 0.25)' : 'none',
                            transition: 'all 0.2s ease-in-out'
                          }}
                        >
                          <img
                            src="/icono-tienda.png"
                            alt="Retiro en local"
                            className="mb-1"
                            style={{ width: '32px', height: '32px', objectFit: 'contain' }}
                          />
                          <span className={`fw-black ${deliveryMode === 'pickup' ? 'text-success' : 'text-white'}`} style={{ fontSize: '0.98rem' }}>
                            Retiro en local
                          </span>
                          <span className="small text-success mt-1 fw-bold" style={{ fontSize: '0.78rem' }}>
                            Gratis ($0)
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* SECCIÓN DESPLEGABLE DINÁMICA */}
                    {deliveryMode === 'delivery' ? (
                      <div className="p-3 rounded-3 mb-3" style={{ backgroundColor: '#14110f', border: '1px solid #29211b' }}>
                        {/* Selector de zona */}
                        <div className="mb-3">
                          <div className="d-flex justify-content-between align-items-center mb-1">
                            <label className="form-label small fw-bold text-uppercase text-warning mb-1.5 d-block">
                              📍 Selecciona tu Zona de Mérida *
                            </label>
                          </div>

                          <Form.Select
                            size="sm"
                            className="cf-form-select"
                            value={selectedZoneId}
                            onChange={(e) => setSelectedZoneId(e.target.value)}
                            required
                          >
                            {deliveryZones
                              .filter((z) => z.id !== 'pickup')
                              .map((z) => (
                                <option key={z.id} value={z.id}>
                                  {z.name} (+${z.price.toFixed(2)}) — {z.description.length > 40 ? z.description.slice(0, 40) + '...' : z.description}
                                </option>
                              ))}
                          </Form.Select>

                          {/* Cobertura de la zona */}
                          <div
                            className="p-2 px-3 rounded mt-2"
                            style={{
                              backgroundColor: '#181411',
                              border: '1px solid rgba(217, 119, 6, 0.35)',
                              fontSize: '0.78rem'
                            }}
                          >
                            <div className="text-warning fw-bold mb-0.5">
                               Cobertura {selectedZone.name}:
                            </div>
                            <div className="text-secondary" style={{ lineHeight: '1.4' }}>
                              {selectedZone.description}
                            </div>
                          </div>
                        </div>

                        {/* Dirección exacta */}
                        <div>
                          <label className="form-label small fw-bold text-uppercase text-warning mb-1">
                             Dirección Exacta de Entrega *
                          </label>
                          <Form.Control
                            as="textarea"
                            rows={2}
                            size="sm"
                            className="cf-form-control"
                            placeholder="Sector, calle/avenida, edificio, casa, punto de referencia..."
                            value={customerAddress}
                            onChange={(e) => setCustomerAddress(e.target.value)}
                            required
                          />
                        </div>
                      </div>
                    ) : (
                      /* Mensaje para Retiro en local */
                      <div
                        className="p-3 rounded-3 mb-3 d-flex align-items-center gap-3"
                        style={{ backgroundColor: '#14110f', border: '1px solid rgba(34, 197, 94, 0.35)' }}
                      >
                        <span style={{ fontSize: '1.4rem' }}>📍</span>
                        <div style={{ fontSize: '0.82rem', lineHeight: '1.4' }}>
                          <span className="text-success fw-bold d-block">Punto de Retiro: C.C. Plaza Mayor</span>
                          <span className="text-secondary">
                            Retiras tu pedido directamente en nuestro local en la feria. Te notificaremos al estar listo.
                          </span>
                        </div>
                      </div>
                    )}

                    {/* Notas para cocina */}
                    <div>
                      <label className="form-label small fw-bold text-uppercase text-warning mb-1">
                        📝 Notas Especiales para la Cocina (Opcional)
                      </label>
                      <Form.Control
                        type="text"
                        size="sm"
                        className="cf-form-control"
                        placeholder="Ej. Salsas aparte, sin cebolla, entregar en portería..."
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                      />
                    </div>
                  </div>

                  {/* BOTONES PASO 1 */}
                  <div className="d-flex flex-column flex-sm-row justify-content-between align-items-center gap-2 mt-4 pt-2 border-top border-secondary border-opacity-25">
                    <button
                      type="button"
                      className="btn-cf-back-to-cart order-2 order-sm-1"
                      onClick={handleBackToCart}
                    >
                      <span>←</span> Volver a la Mochila
                    </button>

                    <button
                      type="button"
                      className="btn w-100 py-3 fw-bold order-1 order-sm-2"
                      style={{
                        backgroundColor: '#d97706',
                        color: '#ffffff',
                        borderRadius: '9999px',
                        border: 'none',
                        boxShadow: '0 0 16px rgba(217, 119, 6, 0.45)',
                        fontSize: '0.95rem'
                      }}
                      onClick={handleProceedToStep2}
                    >
                      Continuar al Pago →
                    </button>
                  </div>
                </div>
              )}

              {/* =========================================================================
                  PASO 2: 1º TOTAL ARRIBA -> 2º MÉTODO DE PAGO -> 3º DATOS DE CONTACTO
                  ========================================================================= */}
              {checkoutStep === 2 && (
                <Form onSubmit={handleCheckout}>
                  {/* 1. TOTAL ARRIBA EN EL PASO 2 */}
                  <div
                    className="p-3 rounded-3 mb-3"
                    style={{
                      backgroundColor: '#120f0d',
                      border: '1px solid rgba(255, 255, 255, 0.08)',
                    }}
                  >
                    {/* Fila principal: Título a la izquierda, Totales a la derecha */}
                    <div className="d-flex justify-content-between align-items-center">
                      <div>
                        <div
                          className="fw-black text-white text-uppercase"
                          style={{ fontSize: '1.15rem' }}
                        >
                          TOTAL:
                        </div>
                        <span
                          className="badge mt-1 text-warning fw-bold bg-dark border border-secondary"
                          style={{ fontSize: '0.7rem' }}
                        >
                          Tasa BCV: {bcvRate.toFixed(2)} Bs.
                        </span>
                      </div>

                      <div className="text-end">
                        <div
                          className="fw-black"
                          style={{ color: '#22c55e', fontSize: '1.75rem', lineHeight: '1.1' }}
                        >
                          ${grandTotal.toFixed(2)}
                        </div>
                        <div
                          className="fw-bold text-warning"
                          style={{ fontSize: '1.1rem', lineHeight: '1.2' }}
                        >
                          {formatBs(grandTotal)} Bs.
                        </div>
                      </div>
                    </div>

                    {/* Fila inferior exclusiva para el cupón (sin sobreposiciones) */}
                    {appliedCoupon && (
                      <div
                        className="d-flex justify-content-between align-items-center text-success mt-2 pt-2 border-top border-secondary border-opacity-25"
                        style={{ fontSize: '0.78rem' }}
                      >
                        <span className="fw-semibold text-truncate me-2">
                          🎟️ Desc. ({appliedCoupon}):
                        </span>
                        <span
                          className="fw-bold text-end text-nowrap"
                          style={{ whiteSpace: 'nowrap', flexShrink: 0 }}
                        >
                          -${discountAmount.toFixed(2)} (-{formatBs(discountAmount)} Bs.)
                        </span>
                      </div>
                    )}
                  </div>
                  

                  {/* 2. SELECTOR DE MÉTODO DE PAGO Y SUS DATOS DINÁMICOS */}
                  {/* CASILLA CUPÓN DE DESCUENTO */}
                  <div className="p-3 rounded-3 mb-3" style={{ backgroundColor: '#14110f', border: '1px solid #29211b' }}>
                    <label className="form-label small fw-bold text-uppercase text-warning mb-2 d-flex align-items-center gap-1">
                      <span>🎟️</span> ¿Tienes un Cupón de Descuento?
                    </label>

                    {!appliedCoupon ? (
                      <div>
                        <div className="input-group input-group-sm">
                          <input
                            type="text"
                            className="form-control cf-form-control text-uppercase"
                            placeholder="Ingresa tu cupón"
                            value={couponCode}
                            onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                          />
                          <button
                            type="button"
                            className="btn btn-warning fw-bold px-3"
                            onClick={handleApplyCoupon}
                          >
                            Aplicar
                          </button>
                        </div>
                        {couponError && (
                          <small className="text-danger mt-1 d-block fw-semibold">{couponError}</small>
                        )}
                        <small className="text-secondary d-block mt-1" style={{ fontSize: '0.72rem' }}>
                          * Válido para 1 uso por cliente (10% de descuento).
                        </small>
                      </div>
                  ) : (
                    <div
                      className="d-flex justify-content-between align-items-center p-2 rounded"
                      style={{ backgroundColor: 'rgba(34, 197, 94, 0.12)', border: '1px solid #22c55e' }}
                    >
                      <div className="me-2 text-truncate">
                        <div className="d-flex align-items-center gap-1">
                          <span className="fw-bold text-success small">✅ Cupón aplicado</span>
                          <span className="badge bg-success text-dark fw-bold" style={{ fontSize: '0.65rem' }}>-10%</span>
                        </div>
                        <div className="text-secondary small mt-0.5 text-nowrap" style={{ fontSize: '0.72rem', whiteSpace: 'nowrap' }}>
                          Ahorro: -${discountAmount.toFixed(2)} (-{formatBs(discountAmount)} Bs.)
                        </div>
                      </div>

                      {/* Botón minimalista: solo la X */}
                      <button
                        type="button"
                        className="btn btn-outline-danger p-0 d-flex align-items-center justify-content-center rounded-circle flex-shrink-0"
                        style={{ width: '26px', height: '26px', fontSize: '0.85rem', lineHeight: 1 }}
                        onClick={handleRemoveCoupon}
                        title="Quitar cupón"
                      >
                        ✕
                      </button>
                    </div>
                  )}
                  </div>
                  <div className="p-3 rounded-3 mb-3" style={{ backgroundColor: '#14110f', border: '1px solid #29211b' }}>
                    <label className="form-label small fw-bold text-uppercase text-warning">
                      💳 Elige tu Método de Pago *
                    </label>
                    <Form.Select
                      size="sm"
                      className="cf-form-select mb-3"
                      value={paymentMethod}
                      onChange={(e) => setPaymentMethod(e.target.value)}
                      required
                    >
                      <option value="">-- Selecciona un método de pago --</option>
                      {PAYMENT_METHODS.map((m) => (
                        <option key={m} value={m}>
                          {m}
                        </option>
                      ))}
                    </Form.Select>

                    {/* BLOQUE DINÁMICO: PAGO MÓVIL */}
                    {paymentMethod === 'Pago Móvil' && (
                      <div 
                        className="p-3 rounded" 
                        style={{ backgroundColor: '#181411', border: '1px solid #d97706', color: '#fff' }}
                      >
                        <div className="d-flex justify-content-between align-items-center mb-2">
                          <span className="small fw-bold text-warning d-flex align-items-center gap-1">
                            <span>📲</span> DATOS PARA EL PAGO MÓVIL
                          </span>
                          <button
                            type="button"
                            className="btn btn-sm btn-outline-warning rounded-pill px-2 py-0 fw-bold"
                            style={{ fontSize: '0.72rem' }}
                            onClick={() => handleCopyPaymentDetails(
                              `Banco: ${PAYMENT_INFO.pagoMovil.banco}\nCédula: ${PAYMENT_INFO.pagoMovil.cedula}\nTeléfono: ${PAYMENT_INFO.pagoMovil.telefono}\nMonto: ${formatBs(grandTotal)} Bs.`
                            )}
                          >
                            {copiedText ? '✓ ¡Copiado!' : '📋 Copiar Datos'}
                          </button>
                        </div>

                        <div className="small text-secondary mb-3" style={{ fontSize: '0.82rem', lineHeight: '1.5' }}>
                          <div>🏦 <strong>Banco:</strong> {PAYMENT_INFO.pagoMovil.banco}</div>
                          <div>🪪 <strong>Cédula / RIF:</strong> {PAYMENT_INFO.pagoMovil.cedula}</div>
                          <div>📱 <strong>Teléfono:</strong> {PAYMENT_INFO.pagoMovil.telefono}</div>
                          <div className="mt-2 text-warning fw-bold fs-6">
                            Monto exacto: {formatBs(grandTotal)} Bs. (${grandTotal.toFixed(2)})
                          </div>
                        </div>

                        <div className="row g-2">
                          <div className="col-12 col-md-6">
                            <Form.Group>
                              <Form.Label className="cf-form-label" style={{ fontSize: '0.8rem' }}>Banco de Origen *</Form.Label>
                              <Form.Select
                                size="sm"
                                className="cf-form-select"
                                value={bankOrigin}
                                onChange={(e) => setBankOrigin(e.target.value)}
                              >
                                {VENEZUELAN_BANKS.map((b) => (
                                  <option key={b} value={b}>{b}</option>
                                ))}
                              </Form.Select>
                            </Form.Group>
                          </div>

                          <div className="col-12 col-md-6">
                            <Form.Group>
                              <Form.Label className="cf-form-label" style={{ fontSize: '0.8rem' }}>Últimos 4 Dígitos de Ref. *</Form.Label>
                              <Form.Control
                                type="text"
                                maxLength={8}
                                size="sm"
                                className="cf-form-control"
                                placeholder="Ej. 8421"
                                required
                                value={paymentReference}
                                onChange={(e) => setPaymentReference(e.target.value.replace(/\D/g, ''))}
                              />
                            </Form.Group>
                          </div>

                          <div className="col-12 mt-2">
                            <Form.Group>
                              <Form.Label className="cf-form-label" style={{ fontSize: '0.8rem' }}>Comprobante de Pago Móvil (Captura) *</Form.Label>
                              <Form.Control
                                type="file"
                                accept="image/*"
                                size="sm"
                                className="cf-form-control"
                                required
                                onChange={handleFileChange}
                              />
                            </Form.Group>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* BLOQUE DINÁMICO: ZELLE */}
                    {paymentMethod === 'Zelle' && (
                      <div 
                        className="p-3 rounded" 
                        style={{ backgroundColor: '#181411', border: '1px solid #a855f7', color: '#fff' }}
                      >
                        <div className="d-flex justify-content-between align-items-center mb-2">
                          <span className="small fw-bold text-info d-flex align-items-center gap-1">
                            <span>💵</span> DATOS PARA ZELLE
                          </span>
                          <button
                            type="button"
                            className="btn btn-sm btn-outline-info rounded-pill px-2 py-0 fw-bold"
                            style={{ fontSize: '0.72rem' }}
                            onClick={() => handleCopyPaymentDetails(
                              `Zelle: ${PAYMENT_INFO.zelle.email}\nTitular: ${PAYMENT_INFO.zelle.titular}\nMonto: $${grandTotal.toFixed(2)}`
                            )}
                          >
                            {copiedText ? '✓ ¡Copiado!' : '📋 Copiar Datos'}
                          </button>
                        </div>

                        {grandTotal < 15 && (
                          <div className="alert alert-danger py-1 px-2 mb-2 small fw-bold">
                            ⚠️ El monto mínimo para pagar con Zelle es de $15.00.
                          </div>
                        )}

                        <div className="small text-secondary mb-3" style={{ fontSize: '0.82rem', lineHeight: '1.5' }}>
                          <div>📧 <strong>Correo Zelle:</strong> {PAYMENT_INFO.zelle.email}</div>
                          <div>👤 <strong>Titular:</strong> {PAYMENT_INFO.zelle.titular}</div>
                          <div>⚠️ <strong>Monto mínimo:</strong> $15.00</div>
                          <div className="mt-1 text-info fw-bold fs-6">
                            Monto exacto a transferir: ${grandTotal.toFixed(2)}
                          </div>
                        </div>

                        <div className="row g-2">
                          <div className="col-12 col-md-6">
                            <Form.Group>
                              <Form.Label className="cf-form-label" style={{ fontSize: '0.8rem' }}>Nombre del Titular de la Cuenta Zelle *</Form.Label>
                              <Form.Control
                                type="text"
                                size="sm"
                                className="cf-form-control"
                                placeholder="Ej. Robert Smith"
                                required
                                value={paymentSenderName}
                                onChange={(e) => setPaymentSenderName(e.target.value)}
                              />
                            </Form.Group>
                          </div>

                          <div className="col-12 col-md-6">
                            <Form.Group>
                              <Form.Label className="cf-form-label" style={{ fontSize: '0.8rem' }}>Capture del Comprobante (Obligatorio) *</Form.Label>
                              <Form.Control
                                type="file"
                                accept="image/*"
                                size="sm"
                                className="cf-form-control"
                                required
                                onChange={handleFileChange}
                              />
                            </Form.Group>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* BLOQUE DINÁMICO: ZINLI */}
                    {paymentMethod === 'Zinli' && (
                      <div 
                        className="p-3 rounded" 
                        style={{ backgroundColor: '#181411', border: '1px solid #3b82f6', color: '#fff' }}
                      >
                        <div className="d-flex justify-content-between align-items-center mb-2">
                          <span className="small fw-bold text-primary d-flex align-items-center gap-1">
                            <span>💳</span> DATOS PARA ZINLI
                          </span>
                          <button
                            type="button"
                            className="btn btn-sm btn-outline-primary rounded-pill px-2 py-0 fw-bold"
                            style={{ fontSize: '0.72rem' }}
                            onClick={() => handleCopyPaymentDetails(
                              `Zinli: ${PAYMENT_INFO.zinli.email}\nTitular: ${PAYMENT_INFO.zinli.titular}\nMonto: $${grandTotal.toFixed(2)}`
                            )}
                          >
                            {copiedText ? '✓ ¡Copiado!' : '📋 Copiar Datos'}
                          </button>
                        </div>

                        

                        <div className="small text-secondary mb-3" style={{ fontSize: '0.82rem', lineHeight: '1.5' }}>
                          <div>📧 <strong>Correo Zinli:</strong> {PAYMENT_INFO.zinli.email}</div>
                          <div>👤 <strong>Titular:</strong> {PAYMENT_INFO.zinli.titular}</div>
                          <div className="mt-1 text-primary fw-bold fs-6">
                            Monto exacto a transferir: ${grandTotal.toFixed(2)}
                          </div>
                        </div>

                        <div className="row g-2">
                          <div className="col-12 col-md-6">
                            <Form.Group>
                              <Form.Label className="cf-form-label" style={{ fontSize: '0.8rem' }}>Nombre del Titular de la Cuenta Zinli *</Form.Label>
                              <Form.Control
                                type="text"
                                size="sm"
                                className="cf-form-control"
                                placeholder="Ej. Maria Delgado"
                                required
                                value={paymentSenderName}
                                onChange={(e) => setPaymentSenderName(e.target.value)}
                              />
                            </Form.Group>
                          </div>

                          <div className="col-12 col-md-6">
                            <Form.Group>
                              <Form.Label className="cf-form-label" style={{ fontSize: '0.8rem' }}>Capture del Comprobante (Obligatorio) *</Form.Label>
                              <Form.Control
                                type="file"
                                accept="image/*"
                                size="sm"
                                className="cf-form-control"
                                required
                                onChange={handleFileChange}
                              />
                            </Form.Group>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* BLOQUE DINÁMICO: BINANCE PAY */}
                    {paymentMethod === 'Binance Pay (USDT)' && (
                      <div 
                        className="p-3 rounded" 
                        style={{ backgroundColor: '#181411', border: '1px solid #facc15', color: '#fff' }}
                      >
                        <div className="d-flex justify-content-between align-items-center mb-2">
                          <span className="small fw-bold text-warning d-flex align-items-center gap-1">
                            <span>🟡</span> DATOS BINANCE PAY (USDT)
                          </span>
                          <button
                            type="button"
                            className="btn btn-sm btn-outline-warning rounded-pill px-2 py-0 fw-bold"
                            style={{ fontSize: '0.72rem' }}
                            onClick={() => handleCopyPaymentDetails(
                              `Binance Pay ID: ${PAYMENT_INFO.binance.payId}\nEmail: ${PAYMENT_INFO.binance.email}\nTitular: ${PAYMENT_INFO.binance.titular}\nMonto: $${grandTotal.toFixed(2)} USDT`
                            )}
                          >
                            {copiedText ? '✓ ¡Copiado!' : '📋 Copiar Datos'}
                          </button>
                        </div>

                       

                        <div className="small text-secondary mb-3" style={{ fontSize: '0.82rem', lineHeight: '1.5' }}>
                          <div>🆔 <strong>Binance Pay ID:</strong> {PAYMENT_INFO.binance.payId}</div>
                          <div>📧 <strong>Correo de cuenta:</strong> {PAYMENT_INFO.binance.email}</div>
                          <div>👤 <strong>Nickname:</strong> {PAYMENT_INFO.binance.titular}</div>
                          <div className="mt-1 text-warning fw-bold fs-6">
                            Monto a enviar: ${grandTotal.toFixed(2)} USDT
                          </div>
                        </div>

                        <div className="row g-2">
                          <div className="col-12 col-md-6">
                            <Form.Group>
                              <Form.Label className="cf-form-label" style={{ fontSize: '0.8rem' }}>Nickname o Nombre de tu Cuenta Binance *</Form.Label>
                              <Form.Control
                                type="text"
                                size="sm"
                                className="cf-form-control"
                                placeholder="Ej. CryptoUser99"
                                required
                                value={paymentSenderName}
                                onChange={(e) => setPaymentSenderName(e.target.value)}
                              />
                            </Form.Group>
                          </div>

                          <div className="col-12 col-md-6">
                            <Form.Group>
                              <Form.Label className="cf-form-label" style={{ fontSize: '0.8rem' }}>Capture del Comprobante (Obligatorio) *</Form.Label>
                              <Form.Control
                                type="file"
                                accept="image/*"
                                size="sm"
                                className="cf-form-control"
                                required
                                onChange={handleFileChange}
                              />
                            </Form.Group>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* BLOQUE DINÁMICO: EFECTIVO DIVISAS ($) */}
                    {paymentMethod === 'Efectivo Divisas ($)' && (() => {
                      const amountNumber = parseFloat(cashAmountPaid) || 0;
                      const changeDue = amountNumber >= grandTotal ? amountNumber - grandTotal : 0;
                      const isShort = amountNumber > 0 && amountNumber < grandTotal;

                      return (
                        <div 
                          className="p-3 rounded mb-3" 
                          style={{ backgroundColor: '#181411', border: '1px solid #10b981', color: '#fff' }}
                        >
                          <div className="d-flex justify-content-between align-items-center mb-2">
                            <span className="small fw-bold text-success d-flex align-items-center gap-1">
                              <span>💵</span> PAGO EN EFECTIVO DIVISAS ($)
                            </span>
                            <span className="badge bg-dark border border-secondary text-warning" style={{ fontSize: '0.75rem' }}>
                              Total a pagar: ${grandTotal.toFixed(2)}
                            </span>
                          </div>

                          <p className="text-secondary small mb-3" style={{ fontSize: '0.8rem', lineHeight: '1.4' }}>
                            Ingresa el monto total con el que pagarás para preparar tu cambio y sube una foto de los billetes para verificar que estén en buen estado (sin roturas ni manchas).
                          </p>

                          <div className="row g-2">
                            {/* Campo Abierto: Monto con el que paga */}
                            <div className="col-12 col-md-6">
                              <Form.Group>
                                <Form.Label className="cf-form-label" style={{ fontSize: '0.8rem' }}>
                                  ¿Con cuánto vas a pagar? ($) *
                                </Form.Label>
                                <Form.Control
                                  type="number"
                                  step="any"
                                  min={grandTotal}
                                  size="sm"
                                  className="cf-form-control"
                                  placeholder={`Ej: ${Math.ceil(grandTotal)}, 12, 15, 20...`}
                                  value={cashAmountPaid}
                                  onChange={(e) => setCashAmountPaid(e.target.value)}
                                  required
                                />
                              </Form.Group>
                            </div>

                            {/* Foto del billete (reutiliza handleFileChange para guardar en receiptFile) */}
                            <div className="col-12 col-md-6">
                              <Form.Group>
                                <Form.Label className="cf-form-label" style={{ fontSize: '0.8rem' }}>
                                  Foto de los Billetes *
                                </Form.Label>
                                <Form.Control
                                  type="file"
                                  accept="image/*"
                                  size="sm"
                                  className="cf-form-control"
                                  required
                                  onChange={handleFileChange}
                                />
                              </Form.Group>
                            </div>
                          </div>

                          {/* Cálculo del cambio en tiempo real */}
                          {amountNumber >= grandTotal && (
                            <div 
                              className="mt-3 p-2 rounded d-flex justify-content-between align-items-center"
                              style={{ backgroundColor: 'rgba(16, 185, 129, 0.12)', border: '1px solid rgba(16, 185, 129, 0.35)' }}
                            >
                              <span className="small text-light">
                                {changeDue === 0 ? '✔️ Pagas exacto (sin cambio).' : '🛵 Cambio a entregarte:'}
                              </span>
                              <span className="fw-bold text-success" style={{ fontSize: '0.95rem' }}>
                                {changeDue === 0 ? '$0.00' : `$${changeDue.toFixed(2)}`}
                              </span>
                            </div>
                          )}

                          {/* Alerta si ingresa menos del total */}
                          {isShort && (
                            <div className="mt-2 text-danger small fw-semibold" style={{ fontSize: '0.78rem' }}>
                              ⚠️ El monto ingresado (${amountNumber.toFixed(2)}) es menor al total del pedido (${grandTotal.toFixed(2)}).
                            </div>
                          )}
                        </div>
                      );
                    })()}

                    {/* OTROS MÉTODOS PRESENCIALES (EFECTIVO BS O PUNTO DE VENTA) */}
                    {!['Pago Móvil', 'Zelle', 'Zinli', 'Binance Pay (USDT)', 'Efectivo Divisas ($)'].includes(paymentMethod) && (
                      <div className="p-3 rounded bg-dark border border-secondary border-opacity-25 small text-secondary">
                        <strong className="text-white d-block mb-1">Pago presencial: {paymentMethod}</strong>
                        Cancela directamente al momento de recibir o retirar tu orden.
                      </div>
                    )}
                  </div>

                  {/* 3. FORMULARIO: DATOS DE CONTACTO DEL CLIENTE */}
                  <div className="p-3 rounded-3 mb-3" style={{ backgroundColor: '#14110f', border: '1px solid #29211b' }}>
                    <h6 className="cf-section-title mb-3">
                      <span>👤</span> Datos de Contacto para el Pedido
                    </h6>

                    <div className="row g-2">
                      <div className="col-12 col-md-4">
                        <Form.Group>
                          <Form.Label className="cf-form-label">Nombre y Apellido *</Form.Label>
                          <Form.Control
                            type="text"
                            size="sm"
                            className="cf-form-control"
                            placeholder="Ej. Juan Pérez"
                            required
                            value={customerName}
                            onChange={(e) => setCustomerName(e.target.value)}
                          />
                        </Form.Group>
                      </div>

                      <div className="col-12 col-md-4">
                        <Form.Group>
                          <Form.Label className="cf-form-label">WhatsApp de Contacto *</Form.Label>
                          <Form.Control
                            type="tel"
                            size="sm"
                            className="cf-form-control"
                            placeholder="Ej. 0412-1234567"
                            required
                            value={customerPhone}
                            onChange={(e) => setCustomerPhone(e.target.value)}
                          />
                        </Form.Group>
                      </div>

                      <div className="col-12 col-md-4">
                        <Form.Group>
                          <Form.Label className="cf-form-label">Cédula de Identidad *</Form.Label>
                          <Form.Control
                            type="text"
                            size="sm"
                            className="cf-form-control"
                            placeholder="Ej. V-18234567"
                            required
                            value={customerIdCard}
                            onChange={(e) => setCustomerIdCard(e.target.value)}
                          />
                        </Form.Group>
                      </div>
                    </div>
                  </div>

                  {/* BOTONES PASO 2 */}
                  <div className="d-flex flex-column flex-sm-row justify-content-between align-items-center gap-2 mt-4 pt-2 border-top border-secondary border-opacity-25">
                    <button
                      type="button"
                      className="btn-cf-back-to-cart order-2 order-sm-1"
                      onClick={() => setCheckoutStep(1)}
                      disabled={isSubmitting}
                    >
                      <span>←</span> Volver a Paso 1
                    </button>

                  <div className="form-check my-3 text-start w-100">
                    <input
                      className="form-check-input bg-dark border-secondary"
                      type="checkbox"
                      id="termsCheckbox"
                      checked={termsAccepted}
                      onChange={(e) => setTermsAccepted(e.target.checked)}
                      required
                    />
                    <label className="form-check-label text-secondary small" htmlFor="termsCheckbox" style={{ fontSize: '0.8rem', cursor: 'pointer' }}>
                      He leído y acepto los <span className="text-warning text-decoration-underline">Términos y Condiciones</span> y la <span className="text-warning text-decoration-underline">Política de Privacidad</span>.
                    </label>
                  </div>

                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="btn w-100 py-3 fw-bold order-1 order-sm-2"
                      style={{
                        backgroundColor: isSubmitting ? '#78350f' : '#22c55e',
                        color: isSubmitting ? '#ffffff' : '#000000',
                        borderRadius: '9999px',
                        boxShadow: '0 0 16px rgba(34, 197, 94, 0.45)',
                        border: 'none',
                        cursor: isSubmitting ? 'not-allowed' : 'pointer',
                        fontSize: '0.95rem'
                      }}
                    >
                      {isSubmitting ? (
                        <span>⏳ Procesando comanda a cocina...</span>
                      ) : (
                        <span> Confirmar y Enviar Pedido</span>
                      )}
                    </button>
                  </div>
                </Form>
              )}
            </div>
          )}
        </Modal.Body>
      </Modal>

      {/* MODAL DE PROMO DEL DÍA */}
      {activePromo && (
        <Modal
          show={showPromoModal}
          onHide={handleClosePromoModal}
          centered
          backdrop="static"
          className="cf-promo-modal"
          contentClassName="border-0 bg-transparent"
        >
          <div
            className="p-3 text-center text-white position-relative mx-auto"
            style={{
              backgroundColor: '#161311',
              borderRadius: '22px',
              border: '2px solid #d97706',
              boxShadow: '0 20px 55px rgba(0, 0, 0, 0.95)',
              width: '94%',
              maxWidth: '400px'
            }}
          >
            {/* Botón X de cerrar flotante */}
            <button
              type="button"
              className="btn-close btn-close-white position-absolute top-0 end-0 m-3"
              style={{ zIndex: 10, transform: 'scale(0.9)' }}
              onClick={handleClosePromoModal}
              aria-label="Cerrar promo"
            ></button>

            {/* Badge de Promo Activa */}
            <div className="mb-2">
              <span
                className="badge bg-warning text-dark fw-black text-uppercase px-3 py-1"
                style={{ fontSize: '0.74rem', letterSpacing: '0.5px' }}
              >
                🔥 PROMO BLACK FRIDAY 
              </span>
            </div>
          

            {/* Imagen del Folleto más amplia para lectura clara */}
            <div
              className="mb-2 rounded-3 overflow-hidden shadow-sm d-flex justify-content-center align-items-center"
              style={{ maxHeight: '330px' }}
            >
              <img
                src={activePromo.image}
                alt={activePromo.name}
                className="img-fluid rounded-3"
                style={{ maxHeight: '330px', width: 'auto', objectFit: 'contain' }}
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = '/hero_background.jpg';
                }}
              />
            </div>

            <h5 className="fw-black text-warning mb-1" style={{ fontSize: '1.2rem' }}>
              {activePromo.name}
            </h5>
            <p className="text-secondary small mb-2" style={{ fontSize: '0.82rem' }}>
              {activePromo.description}
            </p>

            {/* Selector de opciones para Jueves y Viernes (1x o 2x) */}
            {activePromo.type === 'combo_qty' && (
              <div className="d-flex flex-wrap justify-content-center gap-2 mb-2">
                {activePromo.options.map((opt, idx) => (
                  <button
                    key={idx}
                    type="button"
                    className={`btn btn-sm ${promoSelectionIndex === idx ? 'btn-warning fw-bold text-dark' : 'btn-outline-secondary text-white'}`}
                    style={{ borderRadius: '10px', padding: '6px 12px', fontSize: '0.82rem' }}
                    onClick={() => setPromoSelectionIndex(idx)}
                  >
                    <div>{opt.label}</div>
                    <div className="fw-black">${opt.price.toFixed(2)}</div>
                  </button>
                ))}
              </div>
            )}

            {/* Selector de Carne o Pollo para Domingo */}
            {activePromo.type === 'choice' && (
              <div className="mb-2">
                <span className="text-secondary small d-block mb-1" style={{ fontSize: '0.78rem' }}>
                  Elige tu proteína:
                </span>
                <div className="d-flex justify-content-center gap-2">
                  {activePromo.choices.map((choice) => (
                    <button
                      key={choice}
                      type="button"
                      className={`btn btn-sm px-3 py-1 ${promoMeatChoice === choice ? 'btn-warning fw-bold text-dark' : 'btn-outline-secondary text-white'}`}
                      style={{ borderRadius: '10px', fontSize: '0.82rem' }}
                      onClick={() => setPromoMeatChoice(choice)}
                    >
                      {choice === 'Carne' ? '🥩 Carne' : '🍗 Pollo'}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Precio en Bs y Botón de Acción */}
            {(() => {
              const currentPrice =
                activePromo.type === 'combo_qty'
                  ? activePromo.options[promoSelectionIndex]?.price || activePromo.price
                  : activePromo.price;

              return (
                <div className="d-flex flex-column gap-2 mt-2">
                  <div className="text-secondary" style={{ fontSize: '0.85rem' }}>
                    Total: <strong className="text-success fs-5">${currentPrice.toFixed(2)}</strong>{' '}
                    <span className="text-warning">({formatBs(currentPrice)} Bs.)</span>
                  </div>

                  <button
                    type="button"
                    className="btn w-100 py-2 fw-black text-uppercase mx-auto"
                    style={{
                      backgroundColor: '#22c55e',
                      color: '#000000',
                      borderRadius: '9999px',
                      fontSize: '0.92rem',
                      letterSpacing: '0.5px',
                      border: 'none',
                      boxShadow: '0 0 12px rgba(34, 197, 94, 0.4)',
                      maxWidth: '310px'
                    }}
                    onClick={handleAddPromoToCart}
                  >
                    ¡ORDENAR AHORA!
                  </button>

                  <button
                    type="button"
                    className="btn btn-link text-secondary text-decoration-none py-1"
                    style={{ fontSize: '0.78rem' }}
                    onClick={handleClosePromoModal}
                  >
                    No, gracias. Ver menú
                  </button>
                </div>
              );
            })()}
          </div>
        </Modal>
      )}

      {/* MODAL HORARIOS / GLASSMORPHISM */}
      {(() => {
        const isSpecialSaturday =
          new Date(
            new Date().toLocaleString('en-US', { timeZone: 'America/Caracas' })
          ).getDay() === 6;

        return (
          <Modal
            show={showClosedModal}
            onHide={() => setShowClosedModal(false)}
            centered
            backdrop="static"
            keyboard={false}
            contentClassName="border-0 bg-transparent"
          >
            <div
              className="p-4 p-md-5 text-center text-white position-relative"
              style={{
                backgroundColor: 'rgba(18, 15, 13, 0.88)',
                backdropFilter: 'blur(16px)',
                WebkitBackdropFilter: 'blur(16px)',
                borderRadius: '28px',
                border: '1px solid rgba(217, 119, 6, 0.35)',
                boxShadow: '0 25px 60px rgba(0, 0, 0, 0.75)'
              }}
            >
              <div className="d-flex justify-content-center mb-3">
                <div
                  className="d-flex align-items-center justify-content-center rounded-circle p-2"
                  style={{
                    width: '84px',
                    height: '84px',
                    backgroundColor: 'rgba(217, 119, 6, 0.12)',
                    border: '2px solid #d97706',
                    boxShadow: '0 0 20px rgba(217, 119, 6, 0.3)'
                  }}
                >
                  <img 
                    src="/logocumbrefood.png" 
                    alt="Cumbre" 
                    style={{ width: '100%', height: '100%', objectFit: 'contain' }} 
                  />
                </div>
              </div>

              <h2
                className="fw-black text-uppercase mb-2"
                style={{
                  color: '#f87171',
                  letterSpacing: '1px',
                  fontWeight: '900',
                  fontSize: '1.65rem'
                }}
              >
                {isSpecialSaturday ? '¡PAUSA EN LA CUMBRE! 🔥🍔' : '¡HOLA! ESTAMOS CERRADOS'}
              </h2>

              {isSpecialSaturday ? (
                <>
                  <div
                    className="p-3 mb-3 rounded-4 text-center mx-auto"
                    style={{
                      backgroundColor: 'rgba(217, 119, 6, 0.12)',
                      border: '1px solid rgba(217, 119, 6, 0.35)',
                      maxWidth: '340px'
                    }}
                  >
                    <p className="text-warning fw-bold mb-2 text-center" style={{ fontSize: '0.95rem' }}>
                      Hoy estamos recargando baterías y afinando la parrilla ⚡
                    </p>
                    <p className="text-light small mb-2 text-center" style={{ fontSize: '0.84rem', lineHeight: '1.45' }}>
                      Nos tomamos este sábado libre para volver mañana domingo con todo el sabor y nuestras promos de Black Friday.
                    </p>
                    <p className="text-warning fw-bold small mb-0 text-center" style={{ fontSize: '0.88rem' }}>
                      ¡Guarda el antojo! 
                    </p>
                  </div>
                  <p className="text-secondary small mb-4 text-center mx-auto" style={{ fontSize: '0.8rem', maxWidth: '330px' }}>
                    Puedes explorar el menú o dejar tu pedido pre-ordenado para mañana domingo desde la 1:00 PM.
                  </p>
                </>
              ) : (
                <>
                  <p className="text-secondary small mb-3">Nuestro horario de atención es:</p>

                  <div
                    className="p-3 mb-3 rounded-4 text-start mx-auto"
                    style={{
                      backgroundColor: 'rgba(28, 23, 19, 0.65)',
                      border: '1px solid rgba(255, 255, 255, 0.08)',
                      maxWidth: '340px',
                      fontSize: '0.85rem'
                    }}
                  >
                    {/* HORARIO DE ATENCIÓN DESGLOSADO */}
                    <div 
                      className="p-3 rounded-3 mb-3 text-start d-flex flex-column gap-2"
                      style={{ backgroundColor: 'rgba(255, 255, 255, 0.05)', border: '1px solid rgba(255, 255, 255, 0.08)' }}
                    >
                      <div className="d-flex justify-content-between align-items-center">
                        <span className="text-secondary small">Lunes:</span>
                        <span className="badge bg-danger bg-opacity-25 text-danger border border-danger border-opacity-25">Cerrado</span>
                      </div>
                      <div className="d-flex justify-content-between align-items-center">
                        <span className="text-secondary small">Martes:</span>
                        <span className="text-warning fw-bold small">5:00 PM – 10:00 PM</span>
                      </div>
                      <div className="d-flex justify-content-between align-items-center">
                        <span className="text-secondary small">Miércoles a Domingo:</span>
                        <span className="text-warning fw-bold small">1:00 PM – 10:00 PM</span>
                      </div>
                    </div>
                  </div>

                  <p className="fw-semibold text-light mb-1" style={{ fontSize: '0.92rem' }}>
                    Estamos cerrados por ahora, pero puedes pre-ordenar tu pedido.
                  </p>
                  <p className="text-secondary small mb-4" style={{ fontSize: '0.8rem' }}>
                    Tu orden quedará registrada y se preparará en cuanto abramos parrilla.
                  </p>
                </>
              )}

              <button
                type="button"
                className="btn w-100 py-3 fw-bold text-uppercase"
                style={{
                  backgroundColor: '#d97706',
                  color: '#ffffff',
                  borderRadius: '9999px',
                  fontSize: '0.95rem',
                  letterSpacing: '1px',
                  border: 'none',
                  boxShadow: '0 0 20px rgba(217, 119, 6, 0.45)'
                }}
                onClick={() => setShowClosedModal(false)}
              >
                {isSpecialSaturday ? 'Ver Menú / Pre-ordenar' : 'Pre-ordenar'}
              </button>
            </div>
          </Modal>
        );
      })()}

     {/* FOOTER CUMBRE FOOD */}
      <footer
        className="w-100 text-white text-center py-5 mt-auto"
        style={{
          backgroundColor: '#0c0a09',
          borderTop: '1px solid rgba(217, 119, 6, 0.25)'
        }}
      >
        <div className="container px-3">
          {/* Logo y lema */}
          <div className="mb-4">
            <h3 className="fw-black text-warning m-0 tracking-wide d-inline-flex align-items-center justify-content-center gap-2">
              <img 
                src="logocumbrefood.png" 
                alt="Logo Cumbre Food" 
                style={{ width: "32px", height: "32px", objectFit: "contain" }} 
              />
              <span>CUMBRE</span>
            </h3>
            <p className="text-secondary small mt-1 mb-0">
              ¡Haz cumbre con nosotros!
            </p>
          </div>
          {/* SÍGUENOS EN REDES */}
          <div className="mb-4">
            <span
              className="d-block text-secondary small fw-bold text-uppercase mb-3"
              style={{ letterSpacing: '2px', fontSize: '0.75rem' }}
            >
              SÍGUENOS EN REDES
            </span>

            <div className="d-flex justify-content-center align-items-center gap-4">
              {/* Instagram */}
              <a
                href="https://www.instagram.com/cumbre.mda?utm_source=ig_web_button_share_sheet&stkn=ZDNlZDc0MzIxNw=="
                target="_blank"
                rel="noopener noreferrer"
                className="text-white text-decoration-none"
                style={{ transition: 'color 0.2s', opacity: 0.9 }}
                onMouseEnter={(e) => (e.currentTarget.style.color = '#f59e0b')}
                onMouseLeave={(e) => (e.currentTarget.style.color = '#ffffff')}
                aria-label="Instagram"
              >
                <svg
                  width="26"
                  height="26"
                  fill="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
                </svg>
              </a>

              {/* Facebook */}
              <a
                href="https://www.facebook.com/share/1BuJij9ySM/?mibextid=wwXIfr"
                target="_blank"
                rel="noopener noreferrer"
                className="text-white text-decoration-none"
                style={{ transition: 'color 0.2s', opacity: 0.9 }}
                onMouseEnter={(e) => (e.currentTarget.style.color = '#f59e0b')}
                onMouseLeave={(e) => (e.currentTarget.style.color = '#ffffff')}
                aria-label="Facebook"
              >
                <svg
                  width="26"
                  height="26"
                  fill="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path d="M22.675 0h-21.35c-.732 0-1.325.593-1.325 1.325v21.351c0 .731.593 1.324 1.325 1.324h11.495v-9.294h-3.128v-3.622h3.128v-2.671c0-3.1 1.893-4.788 4.659-4.788 1.325 0 2.463.099 2.795.143v3.24l-1.918.001c-1.504 0-1.795.715-1.795 1.763v2.313h3.587l-.467 3.622h-3.12v9.293h6.116c.73 0 1.323-.593 1.323-1.325v-21.35c0-.732-.593-1.325-1.325-1.325z" />
                </svg>
              </a>

              {/* WhatsApp */}
              <a
                href="wa.me/4168769923"
                target="_blank"
                rel="noopener noreferrer"
                className="text-white text-decoration-none"
                style={{ transition: 'color 0.2s', opacity: 0.9 }}
                onMouseEnter={(e) => (e.currentTarget.style.color = '#f59e0b')}
                onMouseLeave={(e) => (e.currentTarget.style.color = '#ffffff')}
                aria-label="WhatsApp"
              >
                <svg
                  width="26"
                  height="26"
                  fill="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414z" />
                </svg>
              </a>
            </div>
          </div>

          {/* MÉTODOS DE PAGO (Texto limpio en 2 columnas como la referencia) */}
          <div className="mb-4">
            <span
              className="d-block text-secondary small fw-bold text-uppercase mb-3"
              style={{ letterSpacing: '2px', fontSize: '0.75rem' }}
            >
              MÉTODOS DE PAGO
            </span>

            <div
              className="row justify-content-center text-white small"
              style={{ maxWidth: '420px', margin: '0 auto', fontSize: '0.88rem' }}
            >
              <div className="col-6 mb-2">Efectivo USD</div>
              <div className="col-6 mb-2">Pago Móvil (Bs. BCV)</div>
              <div className="col-6 mb-2">Zelle</div>
              <div className="col-6 mb-2">Binance Pay</div>
            </div>
          </div>

          <div
            className="border-top border-secondary border-opacity-25 my-4"
            style={{ maxWidth: '420px', margin: '0 auto' }}
          ></div>

          <div
            className="border-top border-secondary border-opacity-25 my-4"
            style={{ maxWidth: '500px', margin: '0 auto' }}
          ></div>

          {/* Enlace Modal Legal */}
          <div className="mb-3">
            <button
              type="button"
              className="btn btn-link text-warning text-decoration-underline p-0 small fw-bold"
              onClick={() => setShowLegalModal(true)}
              style={{ fontSize: '0.85rem' }}
            >
              Política de Privacidad
            </button>
          </div>
      
          {/* Ubicación y Copyright */}
          <p className="text-secondary small mb-1" style={{ fontSize: '0.78rem' }}>
            📍 Feria C.C. Plaza Mayor • 🛵 Delivery Activo en Toda Mérida
          </p>
          <p className="text-secondary small mb-0" style={{ fontSize: '0.75rem' }}>
            © {new Date().getFullYear()} <strong>Cumbre</strong>. Todos los derechos reservados.
          </p>
        </div>
      </footer>
      {/* MODAL DE POLÍTICA Y TÉRMINOS */}
      <LegalModal
        show={showLegalModal}
        onHide={() => setShowLegalModal(false)}
      />
    </div>
  );
}

export default App;