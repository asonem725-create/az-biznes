aimport React, { useState, useEffect, useMemo, useRef } from 'react';
import { initializeApp } from 'firebase/app';
import {
  getAuth,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithCustomToken,
  signInAnonymously,
  onAuthStateChanged,
  signOut,
} from 'firebase/auth';
import {
  getFirestore,
  collection,
  doc,
  addDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  getDoc,
} from 'firebase/firestore';
import {
  LayoutDashboard,
  ShoppingBag,
  Users,
  Bike,
  Wallet,
  Package,
  BarChart3,
  Receipt,
  ShieldCheck,
  Settings,
  Plus,
  Search,
  Trash2,
  Edit3,
  LogOut,
  CheckCircle2,
  Clock,
  AlertCircle,
  Download,
  FileText,
  Copy,
  Menu,
  X,
  Phone,
  MapPin,
  CreditCard,
  Banknote,
  Building2,
  ChevronRight,
  Lock,
  Sparkles,
  Check,
  RefreshCw,
} from 'lucide-react';

// ==========================================
// FIREBASE KONFİQURASİYASI (Mühit dəyişənləri)
// ==========================================
const defaultFirebaseConfig = {
  apiKey: "AIzaSyAq9PYrxUAk7vQagJDkTQSD0UxaVaTrGk8",
  authDomain: "az-biznes-485i.firebaseapp.com",
  projectId: "az-biznes-485i",
  storageBucket: "az-biznes-485i.firebasestorage.app",
  messagingSenderId: "157788900603",
  appId: "1:157788900603:web:aca1e0d9cc9d990ffef45e",
  measurementId: "G-NX7SCT1DVN"
};

let firebaseConfig = defaultFirebaseConfig;
try {
  if (typeof __firebase_config !== 'undefined' && __firebase_config) {
    firebaseConfig = JSON.parse(__firebase_config);
  }
} catch (e) {
  firebaseConfig = defaultFirebaseConfig;
}

const hasFirebase = Boolean(firebaseConfig && firebaseConfig.apiKey);
const app = hasFirebase ? initializeApp(firebaseConfig) : null;
const auth = hasFirebase ? getAuth(app) : null;
const db = hasFirebase ? getFirestore(app) : null;
const appId = typeof __app_id !== 'undefined' ? __app_id : 'az-sticker-business';

// Kolleksiya yolları (Strict Path Rule)
const getPublicCol = (colName) =>
  hasFirebase ? collection(db, 'artifacts', appId, 'public', 'data', colName) : null;
const getPublicDoc = (colName, id) =>
  hasFirebase ? doc(db, 'artifacts', appId, 'public', 'data', colName, id) : null;

// Yerli yaddaş (localStorage) köməkçisi (Firebase olmadıqda işləyir)
const localStoreKey = (colName) => `${appId}_${colName}`;
const readLocal = (colName, fallback = []) => {
  try {
    const raw = localStorage.getItem(localStoreKey(colName));
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
};
const writeLocal = (colName, value) => {
  try {
    localStorage.setItem(localStoreKey(colName), JSON.stringify(value));
  } catch {}
};

// Köməkçi sabitlər
const ORDER_STATUSES = [
  'Yeni',
  'Hazırlanır',
  'Hazırdır',
  'Çatdırılmada',
  'Təhvil verildi',
];

const PAYMENT_METHODS = ['Nağd', 'Kart', 'Bank köçürməsi'];

const MATERIAL_CATEGORIES = [
  'Sticker kağızı',
  'Çap kağızı',
  'Mürəkkəb',
  'Laminasiya materialı',
  'Qablaşdırma',
  'Digər materiallar',
];

const STATUS_BADGE_STYLES = {
  Yeni: 'bg-[#DCEEFF] text-[#1D4ED8] border-[#BFDBFE]',
  Hazırlanır: 'bg-[#FEF3C7] text-[#B45309] border-[#FDE68A]',
  Hazırdır: 'bg-[#FCE7F3] text-[#BE185D] border-[#FBCFE8]',
  Çatdırılmada: 'bg-[#E0E7FF] text-[#4338CA] border-[#C7D2FE]',
  'Təhvil verildi': 'bg-[#DCFCE7] text-[#15803D] border-[#BBF7D0]',
};

// Formatlaşdırma funksiyaları
const formatAZN = (val) => `${(Number(val) || 0).toFixed(2)} AZN`;

const formatDateTime = (iso) => {
  if (!iso) return '-';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString('az-AZ', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

const formatDateOnly = (iso) => {
  if (!iso) return '-';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString('az-AZ', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
};

// CDN kitabxanalarını dinamik yükləmək (PNG və PDF qəbz üçün)
const loadScript = (src) =>
  new Promise((resolve, reject) => {
    if (document.querySelector(`script[src="${src}"]`)) {
      resolve(true);
      return;
    }
    const script = document.createElement('script');
    script.src = src;
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => reject(new Error(`Yüklənmə xətası: ${src}`));
    document.head.appendChild(script);
  });

// ==========================================
// BREND LOQOSU KOMPONENTİ
// ==========================================
const BrandLogo = ({ size = 'md' }) => {
  const dims = size === 'lg' ? 'w-14 h-14 text-2xl' : 'w-10 h-10 text-lg';
  return (
    <div
      className={`${dims} rounded-2xl bg-gradient-to-br from-[#7CB9E8] via-[#DCEEFF] to-[#F472B6] p-[2px] shadow-sm flex-shrink-0`}
    >
      <div className="w-full h-full rounded-[14px] bg-white flex items-center justify-center font-extrabold tracking-tight select-none">
        <span className="text-[#3B82F6]">A</span>
        <span className="text-[#94A3B8] text-xs mx-[1px]">&amp;</span>
        <span className="text-[#EC4899]">Z</span>
      </div>
    </div>
  );
};

// ==========================================
// ƏSAS TƏTBİQ KOMPONENTİ
// ==========================================
export default function App() {
  // Autentifikasiya və istifadəçi profili
  const [authUser, setAuthUser] = useState(null);
  const [authReady, setAuthReady] = useState(false);
  const [userProfile, setUserProfile] = useState(null);
  const [authMode, setAuthMode] = useState('login'); // 'login' | 'signup'
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authName, setAuthName] = useState('');
  const [authError, setAuthError] = useState('');
  const [authLoading, setAuthLoading] = useState(false);

  // Naviqasiya
  const [activeTab, setActiveTab] = useState('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Real-time Firestore məlumatları
  const [orders, setOrders] = useState([]);
  const [materials, setMaterials] = useState([]);
  const [courierPayments, setCourierPayments] = useState([]);
  const [allUsers, setAllUsers] = useState([]);
  const [settings, setSettings] = useState({
    businessName: 'A&Z Çap & Sticker',
    courierName: 'Əsas Kuryer',
    thankYouMessage: 'Sifarişiniz üçün təşəkkür edirik! Yenidən gözləyirik 💙💗',
    contactInfo: '+994 XX XXX XX XX | @az.sticker',
  });

  // Modallar və bildirişlər
  const [toast, setToast] = useState(null);
  const [orderModalOpen, setOrderModalOpen] = useState(false);
  const [editingOrder, setEditingOrder] = useState(null);
  const [deleteConfirmOrder, setDeleteConfirmOrder] = useState(null);
  const [selectedReceiptOrderId, setSelectedReceiptOrderId] = useState(null);
  const [selectedCustomer, setSelectedCustomer] = useState(null);

  // Filtrlər
  const [orderSearch, setOrderSearch] = useState('');
  const [orderStatusFilter, setOrderStatusFilter] = useState('Hamısı');
  const [orderPaymentFilter, setOrderPaymentFilter] = useState('Hamısı');
  const [orderDeliveryFilter, setOrderDeliveryFilter] = useState('Hamısı');
  const [customerSearch, setCustomerSearch] = useState('');
  const [materialSearch, setMaterialSearch] = useState('');
  const [reportPeriod, setReportPeriod] = useState('monthly'); // daily | weekly | monthly

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3200);
  };

  // 1) İlk auth yoxlanışı
  useEffect(() => {
    if (!hasFirebase) {
      const savedUser = readLocal('sessionUser', null);
      if (savedUser) {
        setAuthUser(savedUser);
        setUserProfile(savedUser);
      }
      setAuthReady(true);
      return;
    }

    const initAuth = async () => {
      try {
        if (typeof __initial_auth_token !== 'undefined' && __initial_auth_token) {
          await signInWithCustomToken(auth, __initial_auth_token);
        }
      } catch (e) {
        console.error('Token auth xətası:', e);
      }
    };
    initAuth();

    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setAuthUser(user);
      setAuthReady(true);
    });
    return () => unsubscribe();
  }, []);

  // 2) Real-time Firestore dinləyiciləri (və ya Yerli Yaddaş)
  useEffect(() => {
    if (!authUser) {
      setOrders([]);
      setMaterials([]);
      setCourierPayments([]);
      setAllUsers([]);
      setUserProfile(null);
      return;
    }

    if (!hasFirebase) {
      setOrders(readLocal('orders', []));
      setMaterials(readLocal('materials', []));
      setCourierPayments(readLocal('courierPayments', []));
      const users = readLocal('users', [authUser]);
      setAllUsers(users);
      const me = users.find((u) => u.id === authUser.uid) || authUser;
      setUserProfile(me);
      const savedSettings = readLocal('settings', null);
      if (savedSettings) setSettings((prev) => ({ ...prev, ...savedSettings }));
      return;
    }

    // İstifadəçi profili
    const unsubUsers = onSnapshot(
      getPublicCol('users'),
      (snap) => {
        const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        setAllUsers(list);
        const me = list.find((u) => u.id === authUser.uid);
        if (me) {
          setUserProfile(me);
        } else {
          // Əgər ilk istifadəçidirsə və ya profili hələ yoxdursa avtomatik yarat
          const newProfile = {
            email: authUser.email || 'qonaq@az.az',
            name: authUser.displayName || authUser.email?.split('@')[0] || 'İstifadəçi',
            role: 'owner',
            createdAt: new Date().toISOString(),
          };
          setDoc(getPublicDoc('users', authUser.uid), newProfile, { merge: true }).catch(() => {});
          setUserProfile({ id: authUser.uid, ...newProfile });
        }
      },
      (err) => console.error('Users xətası:', err)
    );

    const unsubOrders = onSnapshot(
      getPublicCol('orders'),
      (snap) => {
        const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        list.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
        setOrders(list);
      },
      (err) => console.error('Orders xətası:', err)
    );

    const unsubMaterials = onSnapshot(
      getPublicCol('materials'),
      (snap) => {
        const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        list.sort((a, b) => new Date(b.date || b.createdAt || 0) - new Date(a.date || a.createdAt || 0));
        setMaterials(list);
      },
      (err) => console.error('Materials xətası:', err)
    );

    const unsubCourierPayments = onSnapshot(
      getPublicCol('courierPayments'),
      (snap) => {
        const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        list.sort((a, b) => new Date(b.date || b.createdAt || 0) - new Date(a.date || a.createdAt || 0));
        setCourierPayments(list);
      },
      (err) => console.error('CourierPayments xətası:', err)
    );

    const unsubSettings = onSnapshot(
      getPublicDoc('settings', 'general'),
      (snap) => {
        if (snap.exists()) {
          setSettings((prev) => ({ ...prev, ...snap.data() }));
        }
      },
      (err) => console.error('Settings xətası:', err)
    );

    return () => {
      unsubUsers();
      unsubOrders();
      unsubMaterials();
      unsubCourierPayments();
      unsubSettings();
    };
  }, [authUser]);

  const isOwner = (userProfile?.role || 'owner') === 'owner';

  // İşçi rolu maliyyə bölməsinə keçmək istədikdə icmala qaytar
  useEffect(() => {
    const ownerOnlyTabs = ['courier', 'finance', 'materials', 'reports', 'users', 'settings'];
    if (!isOwner && ownerOnlyTabs.includes(activeTab)) {
      setActiveTab('dashboard');
    }
  }, [isOwner, activeTab]);

  // ==========================================
  // HESABLAMALAR (MEMO)
  // ==========================================
  const financials = useMemo(() => {
    const totalProductSales = orders.reduce((s, o) => s + (Number(o.productPrice) || 0), 0);
    const totalDeliveryFees = orders.reduce(
      (s, o) => s + (o.deliveryFeeType === 'Ödənişli' ? Number(o.deliveryFee) || 0 : 0),
      0
    );
    const totalRevenue = totalProductSales + totalDeliveryFees;
    const paidAmount = orders
      .filter((o) => o.paymentStatus === 'Ödənilib')
      .reduce((s, o) => s + (Number(o.totalCustomerPays) || 0), 0);
    const unpaidAmount = orders
      .filter((o) => o.paymentStatus !== 'Ödənilib')
      .reduce((s, o) => s + (Number(o.totalCustomerPays) || 0), 0);

    const courierOrders = orders.filter((o) => o.deliveredBy === 'Kuryer');
    const totalCourierCommission = courierOrders.reduce(
      (s, o) => s + (Number(o.courierCommission) || 0),
      0
    );
    const totalCourierPaid = courierPayments.reduce((s, p) => s + (Number(p.amount) || 0), 0);
    const courierBalance = totalCourierCommission - totalCourierPaid;

    const totalMaterialExpense = materials.reduce((s, m) => s + (Number(m.amount) || 0), 0);
    const totalExpenses = totalCourierCommission + totalMaterialExpense;
    const netProfit = totalRevenue - totalExpenses;
    const productProfitExclDelivery = totalProductSales - totalExpenses;

    return {
      totalOrders: orders.length,
      totalProductSales,
      totalDeliveryFees,
      totalRevenue,
      paidAmount,
      unpaidAmount,
      courierOrdersCount: courierOrders.length,
      totalCourierCommission,
      totalCourierPaid,
      courierBalance,
      totalMaterialExpense,
      totalExpenses,
      netProfit,
      productProfitExclDelivery,
    };
  }, [orders, materials, courierPayments]);

  // Müştərilər siyahısı (avtomatik sifarişlərdən toplanır)
  const customers = useMemo(() => {
    const map = new Map();
    orders.forEach((o) => {
      const key = (o.customerPhone || o.customerName || 'Adsız').trim().toLowerCase();
      if (!map.has(key)) {
        map.set(key, {
          key,
          name: o.customerName || 'Adsız müştəri',
          phone: o.customerPhone || '-',
          orderCount: 0,
          totalSpent: 0,
          unpaid: 0,
          orders: [],
        });
      }
      const c = map.get(key);
      c.orderCount += 1;
      c.totalSpent += Number(o.totalCustomerPays) || 0;
      if (o.paymentStatus !== 'Ödənilib') {
        c.unpaid += Number(o.totalCustomerPays) || 0;
      }
      c.orders.push(o);
    });
    return Array.from(map.values()).sort((a, b) => b.totalSpent - a.totalSpent);
  }, [orders]);

  // Süzülmüş sifarişlər
  const filteredOrders = useMemo(() => {
    return orders.filter((o) => {
      const q = orderSearch.trim().toLowerCase();
      const matchSearch =
        !q ||
        (o.orderNumber || '').toLowerCase().includes(q) ||
        (o.customerName || '').toLowerCase().includes(q) ||
        (o.customerPhone || '').toLowerCase().includes(q) ||
        (o.details || '').toLowerCase().includes(q) ||
        (o.deliveryPlace || '').toLowerCase().includes(q);
      const matchStatus = orderStatusFilter === 'Hamısı' || o.status === orderStatusFilter;
      const matchPay = orderPaymentFilter === 'Hamısı' || o.paymentStatus === orderPaymentFilter;
      const matchDel = orderDeliveryFilter === 'Hamısı' || o.deliveredBy === orderDeliveryFilter;
      return matchSearch && matchStatus && matchPay && matchDel;
    });
  }, [orders, orderSearch, orderStatusFilter, orderPaymentFilter, orderDeliveryFilter]);

  // ==========================================
  // AUTENTİFİKASİYA ƏMƏLİYYATLARI
  // ==========================================
  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setAuthError('');
    setAuthLoading(true);
    try {
      if (!hasFirebase) {
        const localUser = {
          uid: 'local-owner-1',
          id: 'local-owner-1',
          name: authName.trim() || authEmail.split('@')[0] || 'Sahib',
          email: authEmail.trim() || 'admin@az.az',
          role: 'owner',
          createdAt: new Date().toISOString(),
        };
        writeLocal('sessionUser', localUser);
        const existingUsers = readLocal('users', []);
        if (!existingUsers.find((u) => u.id === localUser.id)) {
          writeLocal('users', [...existingUsers, localUser]);
        }
        setAuthUser(localUser);
        setUserProfile(localUser);
        return;
      }

      if (authMode === 'login') {
        await signInWithEmailAndPassword(auth, authEmail.trim(), authPassword);
      } else {
        const cred = await createUserWithEmailAndPassword(auth, authEmail.trim(), authPassword);
        await setDoc(getPublicDoc('users', cred.user.uid), {
          name: authName.trim() || authEmail.split('@')[0],
          email: authEmail.trim(),
          role: 'owner',
          createdAt: new Date().toISOString(),
        });
      }
    } catch (err) {
      setAuthError(
        err.code === 'auth/invalid-credential' || err.code === 'auth/wrong-password'
          ? 'E-poçt və ya şifrə yanlışdır.'
          : err.code === 'auth/email-already-in-use'
          ? 'Bu e-poçt artıq qeydiyyatdan keçib.'
          : 'Giriş zamanı xəta baş verdi: ' + err.message
      );
    } finally {
      setAuthLoading(false);
    }
  };

  const handleQuickDemoSignIn = async () => {
    setAuthLoading(true);
    setAuthError('');
    try {
      if (!hasFirebase) {
        const demoUser = {
          uid: 'local-owner-1',
          id: 'local-owner-1',
          name: 'A&Z Sahib',
          email: 'demo@az.az',
          role: 'owner',
          createdAt: new Date().toISOString(),
        };
        writeLocal('sessionUser', demoUser);
        writeLocal('users', [demoUser]);
        setAuthUser(demoUser);
        setUserProfile(demoUser);
        return;
      }
      await signInAnonymously(auth);
    } catch (err) {
      setAuthError('Sürətli giriş xətası: ' + err.message);
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = async () => {
    if (!hasFirebase) {
      writeLocal('sessionUser', null);
      setAuthUser(null);
      setActiveTab('dashboard');
      return;
    }
    await signOut(auth);
    setActiveTab('dashboard');
  };

  // ==========================================
  // SİFARİŞ ƏMƏLİYYATLARI
  // ==========================================
  const generateNextOrderNumber = () => {
    const nums = orders
      .map((o) => {
        const m = String(o.orderNumber || '').match(/(\d+)/);
        return m ? parseInt(m[1], 10) : 1000;
      })
      .filter((n) => !Number.isNaN(n));
    const maxNum = nums.length ? Math.max(...nums) : 1000;
    return `AZ-${maxNum + 1}`;
  };

  const handleSaveOrder = async (formData) => {
    const productPrice = Number(formData.productPrice) || 0;
    const isPaidDelivery = formData.deliveryFeeType === 'Ödənişli';
    const deliveryFee = isPaidDelivery ? Number(formData.deliveryFee) || 0 : 0;
    const totalCustomerPays = productPrice + deliveryFee;
    const courierCommission =
      formData.deliveredBy === 'Kuryer' ? Number((productPrice * 0.25).toFixed(2)) : 0;

    const payload = {
      ...formData,
      productPrice,
      deliveryFee,
      totalCustomerPays,
      courierCommission,
      updatedAt: new Date().toISOString(),
    };

    try {
      if (!hasFirebase) {
        if (editingOrder?.id) {
          const updated = orders.map((o) =>
            o.id === editingOrder.id ? { ...o, ...payload } : o
          );
          setOrders(updated);
          writeLocal('orders', updated);
          showToast('Sifariş uğurla yeniləndi!');
        } else {
          payload.id = 'ord-' + Date.now();
          payload.orderNumber = generateNextOrderNumber();
          payload.createdAt = new Date().toISOString();
          payload.createdBy = userProfile?.name || authUser?.email || 'Sistem';
          const updated = [payload, ...orders];
          setOrders(updated);
          writeLocal('orders', updated);
          showToast(`Yeni sifariş (${payload.orderNumber}) əlavə edildi!`);
        }
        setOrderModalOpen(false);
        setEditingOrder(null);
        return;
      }

      if (editingOrder?.id) {
        await updateDoc(getPublicDoc('orders', editingOrder.id), payload);
        showToast('Sifariş uğurla yeniləndi!');
      } else {
        payload.orderNumber = generateNextOrderNumber();
        payload.createdAt = new Date().toISOString();
        payload.createdBy = userProfile?.name || authUser?.email || 'Sistem';
        await addDoc(getPublicCol('orders'), payload);
        showToast(`Yeni sifariş (${payload.orderNumber}) əlavə edildi!`);
      }
      setOrderModalOpen(false);
      setEditingOrder(null);
    } catch (err) {
      showToast('Xəta baş verdi: ' + err.message, 'error');
    }
  };

  const handleDeleteOrder = async (orderId) => {
    try {
      if (!hasFirebase) {
        const updated = orders.filter((o) => o.id !== orderId);
        setOrders(updated);
        writeLocal('orders', updated);
        setDeleteConfirmOrder(null);
        if (selectedReceiptOrderId === orderId) setSelectedReceiptOrderId(null);
        showToast('Sifariş tamamilə silindi.');
        return;
      }
      await deleteDoc(getPublicDoc('orders', orderId));
      setDeleteConfirmOrder(null);
      if (selectedReceiptOrderId === orderId) setSelectedReceiptOrderId(null);
      showToast('Sifariş tamamilə silindi.');
    } catch (err) {
      showToast('Silinmə xətası: ' + err.message, 'error');
    }
  };

  const handleQuickStatusChange = async (orderId, newStatus) => {
    try {
      if (!hasFirebase) {
        const updated = orders.map((o) =>
          o.id === orderId ? { ...o, status: newStatus, updatedAt: new Date().toISOString() } : o
        );
        setOrders(updated);
        writeLocal('orders', updated);
        showToast(`Status "${newStatus}" olaraq yeniləndi.`);
        return;
      }
      await updateDoc(getPublicDoc('orders', orderId), {
        status: newStatus,
        updatedAt: new Date().toISOString(),
      });
      showToast(`Status "${newStatus}" olaraq yeniləndi.`);
    } catch (err) {
      showToast('Xəta: ' + err.message, 'error');
    }
  };

  // ==========================================
  // NAVİQASİYA BÖLMƏLƏRİ
  // ==========================================
  const navItems = [
    { id: 'dashboard', label: 'İcmal', icon: LayoutDashboard, ownerOnly: false },
    { id: 'orders', label: 'Sifarişlər', icon: ShoppingBag, ownerOnly: false },
    { id: 'customers', label: 'Müştərilər', icon: Users, ownerOnly: false },
    { id: 'receipts', label: 'Qəbzlər', icon: Receipt, ownerOnly: false },
    { id: 'courier', label: 'Kuryer', icon: Bike, ownerOnly: true },
    { id: 'finance', label: 'Maliyyə', icon: Wallet, ownerOnly: true },
    { id: 'materials', label: 'Materiallar', icon: Package, ownerOnly: true },
    { id: 'reports', label: 'Hesabatlar', icon: BarChart3, ownerOnly: true },
    { id: 'users', label: 'İstifadəçilər', icon: ShieldCheck, ownerOnly: true },
    { id: 'settings', label: 'Parametrlər', icon: Settings, ownerOnly: true },
  ].filter((item) => isOwner || !item.ownerOnly);

  // ==========================================
  // GİRİŞ EKRANI (Əgər auth olmayıbsa)
  // ==========================================
  if (!authReady) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <BrandLogo size="lg" />
          <p className="text-sm text-[#64748B] font-medium">A&amp;Z yüklənir...</p>
        </div>
      </div>
    );
  }

  if (!authUser) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#EFF6FF] via-[#F8FAFC] to-[#FDF2F8] flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-white/95 backdrop-blur rounded-3xl shadow-xl shadow-blue-100/50 border border-[#E2E8F0] p-7 sm:p-8">
          <div className="flex flex-col items-center text-center mb-6">
            <BrandLogo size="lg" />
            <h1 className="mt-4 text-2xl font-bold text-[#1E293B]">A&amp;Z Biznes İdarəetmə</h1>
            <p className="text-sm text-[#64748B] mt-1">
              Çap və sticker sifarişləri, kuryer və maliyyə sistemi
            </p>
          </div>

          <div className="flex bg-[#F1F5F9] p-1 rounded-2xl mb-5">
            <button
              type="button"
              onClick={() => {
                setAuthMode('login');
                setAuthError('');
              }}
              className={`flex-1 py-2 text-sm font-semibold rounded-xl transition ${
                authMode === 'login' ? 'bg-white text-[#1E293B] shadow-sm' : 'text-[#64748B]'
              }`}
            >
              Daxil ol
            </button>
            <button
              type="button"
              onClick={() => {
                setAuthMode('signup');
                setAuthError('');
              }}
              className={`flex-1 py-2 text-sm font-semibold rounded-xl transition ${
                authMode === 'signup' ? 'bg-white text-[#1E293B] shadow-sm' : 'text-[#64748B]'
              }`}
            >
              Qeydiyyat
            </button>
          </div>

          {authError && (
            <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{authError}</span>
            </div>
          )}

          <form onSubmit={handleAuthSubmit} className="space-y-3.5">
            {authMode === 'signup' && (
              <div>
                <label className="block text-xs font-semibold text-[#475569] mb-1">Adınız</label>
                <input
                  type="text"
                  required
                  value={authName}
                  onChange={(e) => setAuthName(e.target.value)}
                  placeholder="Məs: Aysel"
                  className="w-full px-4 py-2.5 rounded-xl border border-[#CBD5E1] focus:border-[#3B82F6] focus:ring-2 focus:ring-[#DCEEFF] outline-none text-sm"
                />
              </div>
            )}
            <div>
              <label className="block text-xs font-semibold text-[#475569] mb-1">E-poçt</label>
              <input
                type="email"
                required
                value={authEmail}
                onChange={(e) => setAuthEmail(e.target.value)}
                placeholder="email@nümunə.az"
                className="w-full px-4 py-2.5 rounded-xl border border-[#CBD5E1] focus:border-[#3B82F6] focus:ring-2 focus:ring-[#DCEEFF] outline-none text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#475569] mb-1">Şifrə</label>
              <input
                type="password"
                required
                minLength={6}
                value={authPassword}
                onChange={(e) => setAuthPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-4 py-2.5 rounded-xl border border-[#CBD5E1] focus:border-[#3B82F6] focus:ring-2 focus:ring-[#DCEEFF] outline-none text-sm"
              />
            </div>

            <button
              type="submit"
              disabled={authLoading}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-[#3B82F6] to-[#EC4899] text-white font-semibold text-sm shadow-md hover:opacity-95 transition disabled:opacity-60"
            >
              {authLoading
                ? 'Gözləyin...'
                : authMode === 'login'
                ? 'Sistemə daxil ol'
                : 'Hesab yarat'}
            </button>
          </form>

          <div className="mt-4 pt-4 border-t border-[#E2E8F0]">
            <button
              type="button"
              onClick={handleQuickDemoSignIn}
              disabled={authLoading}
              className="w-full py-2.5 rounded-xl bg-[#DCEEFF] hover:bg-[#BFDBFE] text-[#1D4ED8] font-semibold text-xs transition"
            >
              Şifrəsiz sürətli giriş (İstifadəyə başla)
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ==========================================
  // ƏSAS İNTERFEYS (SIDEBAR + CONTENT + MOBILE NAV)
  // ==========================================
  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#1E293B] flex flex-col lg:flex-row">
      {/* Toast bildirişi */}
      {toast && (
        <div
          className={`fixed top-4 right-4 z-[100] px-4 py-3 rounded-2xl shadow-lg border text-sm font-medium flex items-center gap-2 transition-all ${
            toast.type === 'error'
              ? 'bg-rose-50 border-rose-200 text-rose-700'
              : 'bg-white border-[#BFDBFE] text-[#1E293B]'
          }`}
        >
          {toast.type === 'error' ? (
            <AlertCircle className="w-4 h-4 text-rose-500" />
          ) : (
            <CheckCircle2 className="w-4 h-4 text-[#3B82F6]" />
          )}
          <span>{toast.message}</span>
        </div>
      )}

      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col w-64 bg-white border-r border-[#E2E8F0] fixed inset-y-0 left-0 z-30">
        <div className="p-5 flex items-center gap-3 border-b border-[#F1F5F9]">
          <BrandLogo />
          <div className="min-w-0">
            <h1 className="font-bold text-base text-[#1E293B] truncate">A&amp;Z Biznes</h1>
            <p className="text-[11px] text-[#64748B] truncate">Çap &amp; Sticker Sistemi</p>
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto p-3 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition ${
                  active
                    ? 'bg-gradient-to-r from-[#DCEEFF] to-[#FCE7F3] text-[#1E293B] shadow-sm'
                    : 'text-[#64748B] hover:bg-[#F8FAFC] hover:text-[#1E293B]'
                }`}
              >
                <Icon className={`w-4 h-4 ${active ? 'text-[#3B82F6]' : 'text-[#94A3B8]'}`} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-[#F1F5F9]">
          <div className="bg-[#F8FAFC] rounded-2xl p-3 mb-2">
            <p className="text-xs font-bold text-[#1E293B] truncate">
              {userProfile?.name || authUser?.email || 'İstifadəçi'}
            </p>
            <p className="text-[11px] text-[#64748B] truncate mb-2">{authUser?.email || 'Sinxron'}</p>
            <span
              className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                isOwner
                  ? 'bg-[#DCEEFF] text-[#1D4ED8]'
                  : 'bg-[#FCE7F3] text-[#BE185D]'
              }`}
            >
              {isOwner ? 'Tam səlahiyyət (Sahib)' : 'İşçi (Maliyyə gizli)'}
            </span>
          </div>
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 py-2 rounded-xl text-xs font-semibold text-rose-600 hover:bg-rose-50 transition"
          >
            <LogOut className="w-3.5 h-3.5" />
            Çıxış et
          </button>
        </div>
      </aside>

      {/* Mobil Üst Başlıq */}
      <header className="lg:hidden sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-[#E2E8F0] px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <BrandLogo />
          <div>
            <h1 className="font-bold text-sm leading-tight">A&amp;Z Biznes</h1>
            <p className="text-[10px] text-[#64748B]">
              {navItems.find((n) => n.id === activeTab)?.label}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              setEditingOrder(null);
              setOrderModalOpen(true);
            }}
            className="p-2 rounded-xl bg-gradient-to-r from-[#3B82F6] to-[#EC4899] text-white shadow-sm"
            title="Yeni sifariş"
          >
            <Plus className="w-4 h-4" />
          </button>
          <button
            onClick={() => setMobileMenuOpen(true)}
            className="p-2 rounded-xl bg-[#F1F5F9] text-[#1E293B]"
          >
            <Menu className="w-5 h-5" />
          </button>
        </div>
      </header>

      {/* Mobil Drawer Menyu */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-slate-900/30 backdrop-blur-xs" onClick={() => setMobileMenuOpen(false)} />
          <div className="relative w-72 max-w-[85vw] bg-white h-full shadow-2xl flex flex-col">
            <div className="p-4 flex items-center justify-between border-b border-[#F1F5F9]">
              <div className="flex items-center gap-2.5">
                <BrandLogo />
                <span className="font-bold text-sm">A&amp;Z Menyu</span>
              </div>
              <button onClick={() => setMobileMenuOpen(false)} className="p-1.5 rounded-lg bg-[#F1F5F9]">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-3 space-y-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      setActiveTab(item.id);
                      setMobileMenuOpen(false);
                    }}
                    className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium ${
                      active
                        ? 'bg-gradient-to-r from-[#DCEEFF] to-[#FCE7F3] text-[#1E293B]'
                        : 'text-[#64748B]'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
            <div className="p-4 border-t border-[#F1F5F9]">
              <p className="text-xs font-bold mb-1">{userProfile?.name}</p>
              <button
                onClick={handleLogout}
                className="w-full py-2 rounded-xl bg-rose-50 text-rose-600 text-xs font-semibold flex items-center justify-center gap-2"
              >
                <LogOut className="w-3.5 h-3.5" /> Çıxış et
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Əsas Məzmun */}
      <main className="flex-1 lg:ml-64 p-4 sm:p-6 pb-24 lg:pb-10 max-w-7xl w-full mx-auto">
        {activeTab === 'dashboard' && (
          <DashboardView
            isOwner={isOwner}
            userProfile={userProfile}
            orders={orders}
            financials={financials}
            onNewOrder={() => {
              setEditingOrder(null);
              setOrderModalOpen(true);
            }}
            onOpenReceipt={(id) => {
              setSelectedReceiptOrderId(id);
              setActiveTab('receipts');
            }}
            onNavigate={setActiveTab}
          />
        )}

        {activeTab === 'orders' && (
          <OrdersView
            orders={filteredOrders}
            search={orderSearch}
            setSearch={setOrderSearch}
            statusFilter={orderStatusFilter}
            setStatusFilter={setOrderStatusFilter}
            paymentFilter={orderPaymentFilter}
            setPaymentFilter={setOrderPaymentFilter}
            deliveryFilter={orderDeliveryFilter}
            setDeliveryFilter={setOrderDeliveryFilter}
            onNewOrder={() => {
              setEditingOrder(null);
              setOrderModalOpen(true);
            }}
            onEditOrder={(order) => {
              setEditingOrder(order);
              setOrderModalOpen(true);
            }}
            onDeleteOrder={(order) => setDeleteConfirmOrder(order)}
            onStatusChange={handleQuickStatusChange}
            onOpenReceipt={(id) => {
              setSelectedReceiptOrderId(id);
              setActiveTab('receipts');
            }}
            isOwner={isOwner}
          />
        )}

        {activeTab === 'customers' && (
          <CustomersView
            customers={customers}
            search={customerSearch}
            setSearch={setCustomerSearch}
            onSelectCustomer={setSelectedCustomer}
          />
        )}

        {activeTab === 'receipts' && (
          <ReceiptsView
            orders={orders}
            selectedOrderId={selectedReceiptOrderId}
            setSelectedOrderId={setSelectedReceiptOrderId}
            settings={settings}
            showToast={showToast}
          />
        )}

        {activeTab === 'courier' && isOwner && (
          <CourierView
            orders={orders}
            courierPayments={courierPayments}
            financials={financials}
            settings={settings}
            showToast={showToast}
          />
        )}

        {activeTab === 'finance' && isOwner && (
          <FinanceView financials={financials} orders={orders} />
        )}

        {activeTab === 'materials' && isOwner && (
          <MaterialsView
            materials={materials}
            search={materialSearch}
            setSearch={setMaterialSearch}
            showToast={showToast}
          />
        )}

        {activeTab === 'reports' && isOwner && (
          <ReportsView
            orders={orders}
            materials={materials}
            period={reportPeriod}
            setPeriod={setReportPeriod}
          />
        )}

        {activeTab === 'users' && isOwner && (
          <UsersView
            users={allUsers}
            currentUserId={authUser.uid}
            showToast={showToast}
          />
        )}

        {activeTab === 'settings' && isOwner && (
          <SettingsView settings={settings} showToast={showToast} />
        )}
      </main>

      {/* Mobil Aşağı Naviqasiya */}
      <nav className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-white border-t border-[#E2E8F0] px-2 py-1.5 flex items-center justify-around">
        {[
          { id: 'dashboard', label: 'İcmal', icon: LayoutDashboard },
          { id: 'orders', label: 'Sifarişlər', icon: ShoppingBag },
          { id: 'receipts', label: 'Qəbzlər', icon: Receipt },
          isOwner
            ? { id: 'finance', label: 'Maliyyə', icon: Wallet }
            : { id: 'customers', label: 'Müştəri', icon: Users },
        ].map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-xl transition ${
                active ? 'text-[#3B82F6] bg-[#DCEEFF]/50' : 'text-[#64748B]'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="text-[10px] font-semibold">{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Sifariş Əlavə/Redaktə Modalı */}
      {orderModalOpen && (
        <OrderModal
          order={editingOrder}
          onClose={() => {
            setOrderModalOpen(false);
            setEditingOrder(null);
          }}
          onSave={handleSaveOrder}
        />
      )}

      {/* Ləğv etmə / Silmə təsdiq modalı */}
      {deleteConfirmOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 shadow-xl border border-[#E2E8F0]">
            <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-500 flex items-center justify-center mb-4">
              <Trash2 className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-[#1E293B]">Sifarişi silmək istəyirsiniz?</h3>
            <p className="text-sm text-[#64748B] mt-2">
              <span className="font-semibold text-[#1E293B]">{deleteConfirmOrder.orderNumber}</span> nömrəli sifariş
              tamamilə silinəcək və arxivdə saxlanılmayacaq. Əminsiniz?
            </p>
            <div className="mt-6 flex gap-3">
              <button
                onClick={() => setDeleteConfirmOrder(null)}
                className="flex-1 py-2.5 rounded-xl bg-[#F1F5F9] text-[#475569] text-sm font-semibold hover:bg-[#E2E8F0]"
              >
                İmtina et
              </button>
              <button
                onClick={() => handleDeleteOrder(deleteConfirmOrder.id)}
                className="flex-1 py-2.5 rounded-xl bg-rose-500 text-white text-sm font-semibold hover:bg-rose-600"
              >
                Bəli, sil
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Müştəri Tarixçəsi Modalı */}
      {selectedCustomer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-xl max-h-[85vh] flex flex-col">
            <div className="flex items-center justify-between pb-4 border-b border-[#F1F5F9]">
              <div>
                <h3 className="text-lg font-bold">{selectedCustomer.name}</h3>
                <p className="text-xs text-[#64748B]">{selectedCustomer.phone}</p>
              </div>
              <button
                onClick={() => setSelectedCustomer(null)}
                className="p-2 rounded-xl bg-[#F1F5F9] hover:bg-[#E2E8F0]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto py-4 space-y-2.5">
              {selectedCustomer.orders.map((o) => (
                <div key={o.id} className="p-3.5 rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC]">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#3B82F6]">{o.orderNumber}</span>
                    <span className="text-[11px] text-[#64748B]">{formatDateOnly(o.createdAt)}</span>
                  </div>
                  <p className="text-sm font-medium mt-1">{o.details}</p>
                  <div className="flex items-center justify-between mt-2 text-xs">
                    <span className="font-bold">{formatAZN(o.totalCustomerPays)}</span>
                    <span className={`px-2 py-0.5 rounded-full border text-[10px] font-semibold ${STATUS_BADGE_STYLES[o.status] || ''}`}>
                      {o.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ==========================================
// 1. İCMAL (DASHBOARD)
// ==========================================
function DashboardView({ isOwner, userProfile, orders, financials, onNewOrder, onOpenReceipt, onNavigate }) {
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-gradient-to-r from-[#DCEEFF]/80 via-white to-[#FCE7F3]/80 p-6 rounded-3xl border border-[#E2E8F0]">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-[#1E293B]">
            Xoş gəldiniz, {userProfile?.name || 'A&Z komandası'}!
          </h2>
          <p className="text-sm text-[#64748B] mt-1">
            Bu gün biznesinizin ümumi vəziyyəti və son sifarişlər burada göstərilir.
          </p>
        </div>
        <button
          onClick={onNewOrder}
          className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-gradient-to-r from-[#3B82F6] to-[#EC4899] text-white font-semibold text-sm shadow-md hover:opacity-95 transition flex-shrink-0"
        >
          <Plus className="w-4 h-4" />
          Yeni Sifariş
        </button>
      </div>

      {/* Kuryer borcu xəbərdarlığı (yalnız sahib) */}
      {isOwner && financials.courierBalance > 0 && (
        <div className="p-4 rounded-2xl bg-[#FCE7F3]/60 border border-[#FBCFE8] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-white text-[#EC4899]">
              <Bike className="w-5 h-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-[#1E293B]">
                Kuryerə ödənilməmiş qalıq: {formatAZN(financials.courierBalance)}
              </p>
              <p className="text-xs text-[#64748B]">
                Ümumi 25% komissiya: {formatAZN(financials.totalCourierCommission)} · Ödənilib: {formatAZN(financials.totalCourierPaid)}
              </p>
            </div>
          </div>
          <button
            onClick={() => onNavigate('courier')}
            className="text-xs font-semibold text-[#BE185D] bg-white px-3.5 py-2 rounded-xl border border-[#FBCFE8] hover:bg-[#FDF2F8]"
          >
            Kuryer bölməsinə keç
          </button>
        </div>
      )}

      {/* KPI Kartları */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
        <KpiCard label="Ümumi Sifarişlər" value={financials.totalOrders} sub="Aktiv sifariş sayı" color="blue" />
        {isOwner ? (
          <>
            <KpiCard label="Ümumi Satış" value={formatAZN(financials.totalProductSales)} sub={`+${formatAZN(financials.totalDeliveryFees)} çatdırılma`} color="pink" />
            <KpiCard label="Xalis Mənfəət" value={formatAZN(financials.netProfit)} sub="Xərclər çıxıldıqdan sonra" color="green" />
            <KpiCard label="Müştəri Borcları" value={formatAZN(financials.unpaidAmount)} sub="Ödənilməyib statusunda" color="amber" />
          </>
        ) : (
          <>
            <KpiCard
              label="Yeni Sifarişlər"
              value={orders.filter((o) => o.status === 'Yeni').length}
              sub="Gözləmədə"
              color="pink"
            />
            <KpiCard
              label="Hazırlananlar"
              value={orders.filter((o) => o.status === 'Hazırlanır').length}
              sub="İş prosesində"
              color="amber"
            />
            <KpiCard
              label="Təhvil verilib"
              value={orders.filter((o) => o.status === 'Təhvil verildi').length}
              sub="Tamamlanıb"
              color="green"
            />
          </>
        )}
      </div>

      {/* Son Sifarişlər */}
      <div className="bg-white rounded-3xl border border-[#E2E8F0] p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-bold text-base">Son sifarişlər</h3>
          <button
            onClick={() => onNavigate('orders')}
            className="text-xs font-semibold text-[#3B82F6] hover:underline flex items-center gap-1"
          >
            Hamısına bax <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {orders.length === 0 ? (
          <p className="text-sm text-[#94A3B8] text-center py-8">Hələ heç bir sifariş əlavə edilməyib.</p>
        ) : (
          <div className="space-y-2.5">
            {orders.slice(0, 6).map((o) => (
              <div
                key={o.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3.5 rounded-2xl bg-[#F8FAFC] border border-[#F1F5F9] hover:border-[#BFDBFE] transition"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs font-bold text-[#3B82F6]">{o.orderNumber}</span>
                    <span className="font-semibold text-sm truncate">{o.customerName}</span>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${STATUS_BADGE_STYLES[o.status] || ''}`}>
                      {o.status}
                    </span>
                  </div>
                  <p className="text-xs text-[#64748B] truncate mt-0.5">{o.details}</p>
                </div>
                <div className="flex items-center justify-between sm:justify-end gap-3 flex-shrink-0">
                  <span className="font-bold text-sm">{formatAZN(o.totalCustomerPays)}</span>
                  <button
                    onClick={() => onOpenReceipt(o.id)}
                    className="px-2.5 py-1.5 rounded-lg bg-white border border-[#E2E8F0] text-xs font-medium text-[#475569] hover:bg-[#DCEEFF] hover:text-[#1D4ED8] flex items-center gap-1"
                  >
                    <Receipt className="w-3.5 h-3.5" /> Qəbz
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function KpiCard({ label, value, sub, color = 'blue' }) {
  const styles = {
    blue: 'from-[#DCEEFF]/70 to-white border-[#BFDBFE]',
    pink: 'from-[#FCE7F3]/70 to-white border-[#FBCFE8]',
    green: 'from-[#DCFCE7]/70 to-white border-[#BBF7D0]',
    amber: 'from-[#FEF3C7]/70 to-white border-[#FDE68A]',
  };
  return (
    <div className={`bg-gradient-to-br ${styles[color]} border rounded-2xl p-4 sm:p-5`}>
      <p className="text-xs font-semibold text-[#64748B]">{label}</p>
      <p className="text-xl sm:text-2xl font-bold text-[#1E293B] mt-1">{value}</p>
      {sub && <p className="text-[11px] text-[#64748B] mt-1">{sub}</p>}
    </div>
  );
}

// ==========================================
// 2. SİFARİŞLƏR (ORDERS)
// ==========================================
function OrdersView({
  orders,
  search,
  setSearch,
  statusFilter,
  setStatusFilter,
  paymentFilter,
  setPaymentFilter,
  deliveryFilter,
  setDeliveryFilter,
  onNewOrder,
  onEditOrder,
  onDeleteOrder,
  onStatusChange,
  onOpenReceipt,
  isOwner,
}) {
  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold">Sifarişlər</h2>
          <p className="text-xs text-[#64748B]">Bütün sifarişlərin idarə edilməsi və status yeniləməsi</p>
        </div>
        <button
          onClick={onNewOrder}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#3B82F6] to-[#EC4899] text-white font-semibold text-sm shadow-sm"
        >
          <Plus className="w-4 h-4" /> Yeni Sifariş
        </button>
      </div>

      {/* Filtrlər */}
      <div className="bg-white p-4 rounded-2xl border border-[#E2E8F0] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="relative">
          <Search className="w-4 h-4 text-[#94A3B8] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Nömrə, ad, telefon, yer..."
            className="w-full pl-9 pr-3 py-2 rounded-xl border border-[#CBD5E1] text-sm outline-none focus:border-[#3B82F6]"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-2 rounded-xl border border-[#CBD5E1] text-sm bg-white outline-none"
        >
          <option value="Hamısı">Status: Hamısı</option>
          {ORDER_STATUSES.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
        <select
          value={paymentFilter}
          onChange={(e) => setPaymentFilter(e.target.value)}
          className="px-3 py-2 rounded-xl border border-[#CBD5E1] text-sm bg-white outline-none"
        >
          <option value="Hamısı">Ödəniş: Hamısı</option>
          <option value="Ödənilib">Ödənilib</option>
          <option value="Ödənilməyib">Ödənilməyib</option>
        </select>
        <select
          value={deliveryFilter}
          onChange={(e) => setDeliveryFilter(e.target.value)}
          className="px-3 py-2 rounded-xl border border-[#CBD5E1] text-sm bg-white outline-none"
        >
          <option value="Hamısı">Çatdıran: Hamısı</option>
          <option value="Kuryer">Kuryer</option>
          <option value="Özüm">Özüm</option>
        </select>
      </div>

      {/* Sifariş Siyahısı */}
      {orders.length === 0 ? (
        <div className="bg-white rounded-3xl border border-[#E2E8F0] p-12 text-center text-[#94A3B8] text-sm">
          Axtarışa uyğun sifariş tapılmadı.
        </div>
      ) : (
        <div className="space-y-3">
          {orders.map((o) => (
            <div key={o.id} className="bg-white rounded-2xl border border-[#E2E8F0] p-4 hover:border-[#BFDBFE] transition">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div className="space-y-1.5 flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs font-bold px-2 py-0.5 rounded-lg bg-[#DCEEFF] text-[#1D4ED8]">
                      {o.orderNumber}
                    </span>
                    <span className="font-bold text-sm">{o.customerName}</span>
                    <span className="text-xs text-[#64748B] flex items-center gap-1">
                      <Phone className="w-3 h-3" /> {o.customerPhone}
                    </span>
                    <span className="text-[11px] text-[#94A3B8]">{formatDateTime(o.createdAt)}</span>
                  </div>
                  <p className="text-sm text-[#334155]">{o.details}</p>
                  <div className="flex items-center gap-3 flex-wrap text-xs text-[#64748B]">
                    <span className="flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-[#EC4899]" /> {o.deliveryPlace || 'Qeyd olunmayıb'}
                    </span>
                    <span>
                      Çatdıran: <strong className="text-[#1E293B]">{o.deliveredBy}</strong>
                    </span>
                    <span>
                      Çatdırılma:{' '}
                      <strong className="text-[#1E293B]">
                        {o.deliveryFeeType === 'Ödənişli' ? formatAZN(o.deliveryFee) : 'Pulsuz'}
                      </strong>
                    </span>
                    <span>
                      Ödəniş: <strong className="text-[#1E293B]">{o.paymentMethod}</strong>
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                        o.paymentStatus === 'Ödənilib'
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-amber-50 text-amber-700'
                      }`}
                    >
                      {o.paymentStatus}
                    </span>
                  </div>
                  {isOwner && o.deliveredBy === 'Kuryer' && (
                    <p className="text-[11px] text-[#BE185D] font-medium">
                      Kuryer 25% payı: {formatAZN(o.courierCommission)}
                    </p>
                  )}
                </div>

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 flex-shrink-0">
                  <div className="text-left sm:text-right mr-1">
                    <p className="text-xs text-[#64748B]">Cəmi məbləğ</p>
                    <p className="text-base font-bold text-[#1E293B]">{formatAZN(o.totalCustomerPays)}</p>
                  </div>

                  <select
                    value={o.status}
                    onChange={(e) => onStatusChange(o.id, e.target.value)}
                    className={`px-2.5 py-2 rounded-xl border text-xs font-semibold outline-none ${STATUS_BADGE_STYLES[o.status] || ''}`}
                  >
                    {ORDER_STATUSES.map((s) => (
                      <option key={s} value={s} className="bg-white text-[#1E293B]">
                        {s}
                      </option>
                    ))}
                  </select>

                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => onOpenReceipt(o.id)}
                      className="p-2 rounded-xl bg-[#DCEEFF]/70 text-[#1D4ED8] hover:bg-[#BFDBFE]"
                      title="Qəbz hazırla"
                    >
                      <Receipt className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => onEditOrder(o)}
                      className="p-2 rounded-xl bg-[#F1F5F9] text-[#475569] hover:bg-[#E2E8F0]"
                      title="Redaktə et"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => onDeleteOrder(o)}
                      className="p-2 rounded-xl bg-rose-50 text-rose-500 hover:bg-rose-100"
                      title="Ləğv et / Sil"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ==========================================
// SİFARİŞ ƏLAVƏ / REDAKTƏ MODALI
// ==========================================
function OrderModal({ order, onClose, onSave }) {
  const [form, setForm] = useState({
    customerName: order?.customerName || '',
    customerPhone: order?.customerPhone || '',
    details: order?.details || '',
    productPrice: order?.productPrice ?? '',
    deliveryFeeType: order?.deliveryFeeType || 'Pulsuz',
    deliveryFee: order?.deliveryFee ?? '',
    deliveredBy: order?.deliveredBy || 'Kuryer',
    deliveryPlace: order?.deliveryPlace || '',
    paymentMethod: order?.paymentMethod || 'Nağd',
    paymentStatus: order?.paymentStatus || 'Ödənilib',
    status: order?.status || 'Yeni',
    note: order?.note || '',
  });

  const prodPriceNum = Number(form.productPrice) || 0;
  const delFeeNum = form.deliveryFeeType === 'Ödənişli' ? Number(form.deliveryFee) || 0 : 0;
  const totalPay = prodPriceNum + delFeeNum;
  const liveCommission = form.deliveredBy === 'Kuryer' ? prodPriceNum * 0.25 : 0;

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(form);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/40 backdrop-blur-xs">
      <div className="bg-white rounded-3xl w-full max-w-2xl max-h-[92vh] flex flex-col shadow-2xl overflow-hidden">
        <div className="p-5 border-b border-[#F1F5F9] flex items-center justify-between bg-gradient-to-r from-[#DCEEFF]/50 to-[#FCE7F3]/50">
          <h3 className="font-bold text-lg">
            {order ? `Sifarişi redaktə et (${order.orderNumber})` : 'Yeni Sifariş Əlavə Et'}
          </h3>
          <button onClick={onClose} className="p-2 rounded-xl bg-white/80 hover:bg-white">
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 overflow-y-auto space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-semibold text-[#475569] mb-1">Müştərinin adı *</label>
              <input
                type="text"
                required
                value={form.customerName}
                onChange={(e) => setForm({ ...form, customerName: e.target.value })}
                placeholder="Məs: Nərgiz Əliyeva"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#CBD5E1] text-sm outline-none focus:border-[#3B82F6]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#475569] mb-1">Telefon nömrəsi *</label>
              <input
                type="tel"
                required
                value={form.customerPhone}
                onChange={(e) => setForm({ ...form, customerPhone: e.target.value })}
                placeholder="050 123 45 67"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#CBD5E1] text-sm outline-none focus:border-[#3B82F6]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#475569] mb-1">Məhsul və sifariş detalları *</label>
            <textarea
              required
              rows={2}
              value={form.details}
              onChange={(e) => setForm({ ...form, details: e.target.value })}
              placeholder="Məs: 50 ədəd parlaq vinyl sticker, A5 çap..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#CBD5E1] text-sm outline-none focus:border-[#3B82F6]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-semibold text-[#475569] mb-1">Məhsulun satış qiyməti (AZN) *</label>
              <input
                type="number"
                step="0.01"
                min="0"
                required
                value={form.productPrice}
                onChange={(e) => setForm({ ...form, productPrice: e.target.value })}
                placeholder="0.00"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#CBD5E1] text-sm outline-none focus:border-[#3B82F6]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#475569] mb-1">Çatdırılma yeri</label>
              <input
                type="text"
                value={form.deliveryPlace}
                onChange={(e) => setForm({ ...form, deliveryPlace: e.target.value })}
                placeholder="Məs: 28 May metrosu, Gənclik Mall"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#CBD5E1] text-sm outline-none focus:border-[#3B82F6]"
              />
            </div>
          </div>

          {/* İki müstəqil seçim: Çatdırılma haqqı & Çatdıran şəxs */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 p-3.5 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0]">
            <div>
              <label className="block text-xs font-semibold text-[#475569] mb-2">A. Çatdırılma haqqı</label>
              <div className="flex gap-2">
                {['Pulsuz', 'Ödənişli'].map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setForm({ ...form, deliveryFeeType: opt })}
                    className={`flex-1 py-2 rounded-xl text-xs font-semibold border transition ${
                      form.deliveryFeeType === opt
                        ? 'bg-[#DCEEFF] border-[#3B82F6] text-[#1D4ED8]'
                        : 'bg-white border-[#CBD5E1] text-[#64748B]'
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
              {form.deliveryFeeType === 'Ödənişli' && (
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  required
                  value={form.deliveryFee}
                  onChange={(e) => setForm({ ...form, deliveryFee: e.target.value })}
                  placeholder="Çatdırılma məbləği (AZN)"
                  className="w-full mt-2 px-3 py-2 rounded-xl border border-[#CBD5E1] text-sm bg-white outline-none"
                />
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#475569] mb-2">B. Çatdıran şəxs</label>
              <div className="flex gap-2">
                {['Kuryer', 'Özüm'].map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setForm({ ...form, deliveredBy: opt })}
                    className={`flex-1 py-2 rounded-xl text-xs font-semibold border transition ${
                      form.deliveredBy === opt
                        ? 'bg-[#FCE7F3] border-[#EC4899] text-[#BE185D]'
                        : 'bg-white border-[#CBD5E1] text-[#64748B]'
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
              <p className="text-[11px] text-[#64748B] mt-2">
                {form.deliveredBy === 'Kuryer'
                  ? `Kuryer payı (25%): ${formatAZN(liveCommission)}`
                  : 'Özünüz çatdırdığınız üçün komissiya 0 AZN.'}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <div>
              <label className="block text-xs font-semibold text-[#475569] mb-1">Ödəniş üsulu</label>
              <select
                value={form.paymentMethod}
                onChange={(e) => setForm({ ...form, paymentMethod: e.target.value })}
                className="w-full px-3 py-2.5 rounded-xl border border-[#CBD5E1] text-sm bg-white"
              >
                {PAYMENT_METHODS.map((m) => (
                  <option key={m} value={m}>{m}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#475569] mb-1">Ödəniş vəziyyəti</label>
              <select
                value={form.paymentStatus}
                onChange={(e) => setForm({ ...form, paymentStatus: e.target.value })}
                className="w-full px-3 py-2.5 rounded-xl border border-[#CBD5E1] text-sm bg-white"
              >
                <option value="Ödənilib">Ödənilib</option>
                <option value="Ödənilməyib">Ödənilməyib</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#475569] mb-1">Status</label>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
                className="w-full px-3 py-2.5 rounded-xl border border-[#CBD5E1] text-sm bg-white"
              >
                {ORDER_STATUSES.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#475569] mb-1">Qeyd (istəyə bağlı)</label>
            <input
              type="text"
              value={form.note}
              onChange={(e) => setForm({ ...form, note: e.target.value })}
              placeholder="Əlavə məlumat..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#CBD5E1] text-sm outline-none"
            />
          </div>

          {/* Canlı hesablama xülasəsi */}
          <div className="p-4 rounded-2xl bg-gradient-to-r from-[#DCEEFF]/50 to-[#FCE7F3]/50 border border-[#BFDBFE] flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs text-[#64748B]">Müştərinin ödəyəcəyi cəmi</p>
              <p className="text-xl font-bold text-[#1E293B]">{formatAZN(totalPay)}</p>
            </div>
            <div className="text-right">
              <p className="text-xs text-[#64748B]">Kuryer komissiyası (25%)</p>
              <p className="text-base font-bold text-[#BE185D]">{formatAZN(liveCommission)}</p>
            </div>
          </div>

          <div className="flex justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-xl bg-[#F1F5F9] text-[#475569] text-sm font-semibold"
            >
              Bağla
            </button>
            <button
              type="submit"
              className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#3B82F6] to-[#EC4899] text-white text-sm font-semibold shadow-sm"
            >
              Yadda saxla
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ==========================================
// 3. MÜŞTƏRİLƏR
// ==========================================
function CustomersView({ customers, search, setSearch, onSelectCustomer }) {
  const filtered = customers.filter((c) => {
    const q = search.trim().toLowerCase();
    return !q || c.name.toLowerCase().includes(q) || c.phone.toLowerCase().includes(q);
  });

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-2xl font-bold">Müştərilər</h2>
        <p className="text-xs text-[#64748B]">Sifarişlərdən avtomatik formalaşdırılmış siyahı (daimi ünvan saxlanılmır)</p>
      </div>
      <div className="relative max-w-sm">
        <Search className="w-4 h-4 text-[#94A3B8] absolute left-3 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Ad və ya telefonla axtar..."
          className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-white border border-[#CBD5E1] text-sm outline-none focus:border-[#3B82F6]"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
        {filtered.map((c) => (
          <button
            key={c.key}
            onClick={() => onSelectCustomer(c)}
            className="text-left bg-white p-4 rounded-2xl border border-[#E2E8F0] hover:border-[#3B82F6] transition"
          >
            <div className="flex items-start justify-between">
              <div>
                <h3 className="font-bold text-sm">{c.name}</h3>
                <p className="text-xs text-[#64748B] mt-0.5">{c.phone}</p>
              </div>
              <span className="px-2.5 py-0.5 rounded-full bg-[#DCEEFF] text-[#1D4ED8] text-[11px] font-semibold">
                {c.orderCount} sifariş
              </span>
            </div>
            <div className="mt-3 pt-3 border-t border-[#F1F5F9] flex items-center justify-between text-xs">
              <span className="font-bold">{formatAZN(c.totalSpent)}</span>
              {c.unpaid > 0 && (
                <span className="text-amber-600 font-semibold">Borc: {formatAZN(c.unpaid)}</span>
              )}
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}

// ==========================================
// 4. KURYER
// ==========================================
function CourierView({ orders, courierPayments, financials, settings, showToast }) {
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [note, setNote] = useState('');

  const courierOrders = orders.filter((o) => o.deliveredBy === 'Kuryer');

  const handleAddPayment = async (e) => {
    e.preventDefault();
    if (!amount || Number(amount) <= 0) return;
    try {
      await addDoc(getPublicCol('courierPayments'), {
        amount: Number(amount),
        date,
        note: note.trim(),
        createdAt: new Date().toISOString(),
      });
      setAmount('');
      setNote('');
      showToast('Kuryer ödənişi qeyd edildi!');
    } catch (err) {
      showToast('Xəta: ' + err.message, 'error');
    }
  };

  const handleDeletePayment = async (id) => {
    try {
      await deleteDoc(getPublicDoc('courierPayments', id));
      showToast('Ödəniş qeydi silindi.');
    } catch (err) {
      showToast('Xəta: ' + err.message, 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Kuryer İdarəetməsi</h2>
        <p className="text-xs text-[#64748B]">
          Kuryer: <strong>{settings.courierName}</strong> · Hər sifarişin məhsul qiymətindən avtomatik 25% komissiya
        </p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <KpiCard label="Kuryer Sifarişləri" value={financials.courierOrdersCount} color="blue" />
        <KpiCard label="Ümumi Qazanc (25%)" value={formatAZN(financials.totalCourierCommission)} color="pink" />
        <KpiCard label="Artıq Ödənilmiş" value={formatAZN(financials.totalCourierPaid)} color="green" />
        <KpiCard label="Ödənilməmiş Qalıq" value={formatAZN(financials.courierBalance)} color="amber" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Ödəniş əlavə et */}
        <div className="bg-white rounded-3xl border border-[#E2E8F0] p-5">
          <h3 className="font-bold text-base mb-4">Kuryerə ödəniş qeyd et</h3>
          <form onSubmit={handleAddPayment} className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#475569] mb-1">Məbləğ (AZN)</label>
                <input
                  type="number"
                  step="0.01"
                  required
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-[#CBD5E1] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#475569] mb-1">Tarix</label>
                <input
                  type="date"
                  required
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-[#CBD5E1] text-sm"
                />
              </div>
            </div>
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Qeyd (məs: həftəlik hesablaşma)"
              className="w-full px-3 py-2 rounded-xl border border-[#CBD5E1] text-sm"
            />
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-gradient-to-r from-[#3B82F6] to-[#EC4899] text-white text-sm font-semibold"
            >
              Ödənişi əlavə et
            </button>
          </form>

          <div className="mt-5 pt-4 border-t border-[#F1F5F9]">
            <h4 className="text-xs font-bold text-[#64748B] mb-2.5">Ödəniş tarixçəsi</h4>
            <div className="space-y-2 max-h-60 overflow-y-auto">
              {courierPayments.map((p) => (
                <div key={p.id} className="flex items-center justify-between p-2.5 rounded-xl bg-[#F8FAFC] text-sm">
                  <div>
                    <p className="font-bold">{formatAZN(p.amount)}</p>
                    <p className="text-[11px] text-[#64748B]">
                      {p.date} {p.note ? `· ${p.note}` : ''}
                    </p>
                  </div>
                  <button
                    onClick={() => handleDeletePayment(p.id)}
                    className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Kuryer sifarişləri */}
        <div className="bg-white rounded-3xl border border-[#E2E8F0] p-5">
          <h3 className="font-bold text-base mb-4">Kuryer çatdırdığı sifarişlər</h3>
          <div className="space-y-2.5 max-h-[420px] overflow-y-auto">
            {courierOrders.map((o) => (
              <div key={o.id} className="p-3 rounded-2xl bg-[#F8FAFC] border border-[#F1F5F9] flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold text-[#3B82F6]">{o.orderNumber} · {o.customerName}</p>
                  <p className="text-[11px] text-[#64748B]">
                    Məhsul: {formatAZN(o.productPrice)} · Çatdırılma: {o.deliveryFeeType === 'Ödənişli' ? formatAZN(o.deliveryFee) : 'Pulsuz'}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-[10px] text-[#64748B]">25% pay</p>
                  <p className="text-sm font-bold text-[#BE185D]">{formatAZN(o.courierCommission)}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ==========================================
// 5. MALİYYƏ
// ==========================================
function FinanceView({ financials }) {
  const maxBar = Math.max(financials.totalRevenue, financials.totalExpenses, 1);
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Maliyyə və Mənfəət</h2>
        <p className="text-xs text-[#64748B]">Çatdırılma haqları məhsul satışından ayrı hesablanır</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        <KpiCard label="Ümumi Satış (Məhsul)" value={formatAZN(financials.totalProductSales)} color="blue" />
        <KpiCard label="Çatdırılma Haqları" value={formatAZN(financials.totalDeliveryFees)} color="pink" />
        <KpiCard label="Ümumi Daxilolma" value={formatAZN(financials.totalRevenue)} color="blue" />
        <KpiCard label="Kuryer Komissiyası (25%)" value={formatAZN(financials.totalCourierCommission)} color="amber" />
        <KpiCard label="Material Xərcləri" value={formatAZN(financials.totalMaterialExpense)} color="amber" />
        <KpiCard label="Xalis Mənfəət" value={formatAZN(financials.netProfit)} sub={`Çatdırılmasız: ${formatAZN(financials.productProfitExclDelivery)}`} color="green" />
      </div>

      <div className="bg-white rounded-3xl border border-[#E2E8F0] p-6 space-y-4">
        <h3 className="font-bold text-base">Gəlir və Xərc Bölgüsü</h3>
        {[
          { label: 'Ümumi daxilolma', value: financials.totalRevenue, color: 'bg-[#3B82F6]' },
          { label: 'Kuryer xərci (25%)', value: financials.totalCourierCommission, color: 'bg-[#F472B6]' },
          { label: 'Material xərci', value: financials.totalMaterialExpense, color: 'bg-[#FBBF24]' },
          { label: 'Xalis mənfəət', value: Math.max(0, financials.netProfit), color: 'bg-[#22C55E]' },
        ].map((item) => (
          <div key={item.label} className="space-y-1">
            <div className="flex justify-between text-xs font-semibold">
              <span>{item.label}</span>
              <span>{formatAZN(item.value)}</span>
            </div>
            <div className="w-full h-3 rounded-full bg-[#F1F5F9] overflow-hidden">
              <div
                className={`h-full rounded-full ${item.color}`}
                style={{ width: `${Math.min(100, (item.value / maxBar) * 100)}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ==========================================
// 6. MATERİALLAR
// ==========================================
function MaterialsView({ materials, search, setSearch, showToast }) {
  const [name, setName] = useState(MATERIAL_CATEGORIES[0]);
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [amount, setAmount] = useState('');
  const [note, setNote] = useState('');

  const handleAdd = async (e) => {
    e.preventDefault();
    try {
      await addDoc(getPublicCol('materials'), {
        name,
        date,
        amount: Number(amount) || 0,
        note: note.trim(),
        createdAt: new Date().toISOString(),
      });
      setAmount('');
      setNote('');
      showToast('Material alışı əlavə edildi!');
    } catch (err) {
      showToast('Xəta: ' + err.message, 'error');
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteDoc(getPublicDoc('materials', id));
      showToast('Alış qeydi silindi.');
    } catch (err) {
      showToast('Xəta: ' + err.message, 'error');
    }
  };

  const filtered = materials.filter((m) => {
    const q = search.trim().toLowerCase();
    return !q || (m.name || '').toLowerCase().includes(q) || (m.note || '').toLowerCase().includes(q);
  });

  const total = filtered.reduce((s, m) => s + (Number(m.amount) || 0), 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h2 className="text-2xl font-bold">Materiallar və Alışlar</h2>
          <p className="text-xs text-[#64748B]">Sifarişlərdən ayrı idarə olunan material xərcləri</p>
        </div>
        <div className="px-4 py-2 rounded-2xl bg-[#FCE7F3] text-[#BE185D] font-bold text-sm">
          Cəmi xərc: {formatAZN(total)}
        </div>
      </div>

      <div className="bg-white rounded-3xl border border-[#E2E8F0] p-5">
        <h3 className="font-bold text-sm mb-3">Yeni alış əlavə et</h3>
        <form onSubmit={handleAdd} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <select
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="px-3 py-2 rounded-xl border border-[#CBD5E1] text-sm bg-white"
          >
            {MATERIAL_CATEGORIES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
          <input
            type="date"
            required
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="px-3 py-2 rounded-xl border border-[#CBD5E1] text-sm"
          />
          <input
            type="number"
            step="0.01"
            required
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="Məbləğ (AZN)"
            className="px-3 py-2 rounded-xl border border-[#CBD5E1] text-sm"
          />
          <input
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Qeyd"
            className="px-3 py-2 rounded-xl border border-[#CBD5E1] text-sm"
          />
          <button
            type="submit"
            className="py-2 rounded-xl bg-gradient-to-r from-[#3B82F6] to-[#EC4899] text-white font-semibold text-sm"
          >
            Əlavə et
          </button>
        </form>
      </div>

      <div className="bg-white rounded-3xl border border-[#E2E8F0] p-5 space-y-3">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Material axtar..."
          className="w-full max-w-xs px-3 py-2 rounded-xl border border-[#CBD5E1] text-sm"
        />
        <div className="space-y-2">
          {filtered.map((m) => (
            <div key={m.id} className="flex items-center justify-between p-3 rounded-2xl bg-[#F8FAFC] border border-[#F1F5F9]">
              <div>
                <p className="font-bold text-sm">{m.name}</p>
                <p className="text-xs text-[#64748B]">{m.date} {m.note ? `· ${m.note}` : ''}</p>
              </div>
              <div className="flex items-center gap-3">
                <span className="font-bold text-sm">{formatAZN(m.amount)}</span>
                <button
                  onClick={() => handleDelete(m.id)}
                  className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ==========================================
// 7. HESABATLAR
// ==========================================
function ReportsView({ orders, materials, period, setPeriod }) {
  const now = new Date();
  const isInPeriod = (dateStr) => {
    const d = new Date(dateStr);
    if (Number.isNaN(d.getTime())) return false;
    const diffDays = (now - d) / (1000 * 60 * 60 * 24);
    if (period === 'daily') return d.toDateString() === now.toDateString();
    if (period === 'weekly') return diffDays <= 7;
    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
  };

  const pOrders = orders.filter((o) => isInPeriod(o.createdAt));
  const pMaterials = materials.filter((m) => isInPeriod(m.date || m.createdAt));

  const sales = pOrders.reduce((s, o) => s + (Number(o.productPrice) || 0), 0);
  const delivery = pOrders.reduce((s, o) => s + (o.deliveryFeeType === 'Ödənişli' ? Number(o.deliveryFee) || 0 : 0), 0);
  const courierComm = pOrders.reduce((s, o) => s + (Number(o.courierCommission) || 0), 0);
  const matCost = pMaterials.reduce((s, m) => s + (Number(m.amount) || 0), 0);
  const profit = sales + delivery - courierComm - matCost;
  const unpaid = pOrders.filter((o) => o.paymentStatus !== 'Ödənilib').reduce((s, o) => s + (Number(o.totalCustomerPays) || 0), 0);

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <h2 className="text-2xl font-bold">Hesabatlar</h2>
        <div className="flex bg-white p-1 rounded-2xl border border-[#E2E8F0]">
          {[
            { id: 'daily', label: 'Gündəlik' },
            { id: 'weekly', label: 'Həftəlik' },
            { id: 'monthly', label: 'Aylıq' },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setPeriod(t.id)}
              className={`px-4 py-1.5 rounded-xl text-xs font-semibold transition ${
                period === t.id ? 'bg-[#DCEEFF] text-[#1D4ED8]' : 'text-[#64748B]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-3 gap-3.5">
        <KpiCard label="Sifariş sayı" value={pOrders.length} color="blue" />
        <KpiCard label="Ümumi satış" value={formatAZN(sales)} color="pink" />
        <KpiCard label="Kuryer komissiyası" value={formatAZN(courierComm)} color="amber" />
        <KpiCard label="Material xərcləri" value={formatAZN(matCost)} color="amber" />
        <KpiCard label="Xalis mənfəət" value={formatAZN(profit)} color="green" />
        <KpiCard label="Ödənilməmiş məbləğ" value={formatAZN(unpaid)} color="pink" />
      </div>
    </div>
  );
}

// ==========================================
// 8. QƏBZLƏR (PDF & PNG EXPORT)
// ==========================================
function ReceiptsView({ orders, selectedOrderId, setSelectedOrderId, settings, showToast }) {
  const receiptRef = useRef(null);
  const selectedOrder = orders.find((o) => o.id === selectedOrderId) || orders[0] || null;
  const [exporting, setExporting] = useState(false);

  const handleDownloadPNG = async () => {
    if (!receiptRef.current) return;
    setExporting(true);
    try {
      await loadScript('https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js');
      const canvas = await window.html2canvas(receiptRef.current, { scale: 2, backgroundColor: '#ffffff' });
      const link = document.createElement('a');
      link.download = `AZ-Qebz-${selectedOrder.orderNumber}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
      showToast('PNG qəbz yükləndi!');
    } catch (err) {
      showToast('PNG yükləmə xətası: ' + err.message, 'error');
    } finally {
      setExporting(false);
    }
  };

  const handleDownloadPDF = async () => {
    if (!receiptRef.current) return;
    setExporting(true);
    try {
      await loadScript('https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js');
      await loadScript('https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js');
      const canvas = await window.html2canvas(receiptRef.current, { scale: 2, backgroundColor: '#ffffff' });
      const imgData = canvas.toDataURL('image/png');
      const { jsPDF } = window.jspdf;
      const pdf = new jsPDF('p', 'mm', 'a5');
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
      pdf.addImage(imgData, 'PNG', 0, 10, pdfWidth, pdfHeight);
      pdf.save(`AZ-Qebz-${selectedOrder.orderNumber}.pdf`);
      showToast('PDF qəbz yükləndi!');
    } catch (err) {
      showToast('PDF yükləmə xətası: ' + err.message, 'error');
    } finally {
      setExporting(false);
    }
  };

  const handleCopyWhatsApp = () => {
    if (!selectedOrder) return;
    const text = `🧾 *${settings.businessName} — Sifariş Qəbzi*\n` +
      `№: ${selectedOrder.orderNumber}\n` +
      `Tarix: ${formatDateOnly(selectedOrder.createdAt)}\n` +
      `Müştəri: ${selectedOrder.customerName} (${selectedOrder.customerPhone})\n` +
      `Sifariş: ${selectedOrder.details}\n` +
      `Məhsul qiyməti: ${formatAZN(selectedOrder.productPrice)}\n` +
      `Çatdırılma: ${selectedOrder.deliveryFeeType === 'Ödənişli' ? formatAZN(selectedOrder.deliveryFee) : 'Pulsuz'}\n` +
      `━━━━━━━━━━\n` +
      `*YEKUN: ${formatAZN(selectedOrder.totalCustomerPays)}*\n` +
      `Çatdırılma yeri: ${selectedOrder.deliveryPlace || '-'}\n\n` +
      `${settings.thankYouMessage}`;
    navigator.clipboard.writeText(text);
    showToast('WhatsApp üçün mətn kopyalandı!');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold">Qəbzlər</h2>
          <p className="text-xs text-[#64748B]">PNG, PDF və WhatsApp mətn formatında hazır qəbz</p>
        </div>
        <select
          value={selectedOrder?.id || ''}
          onChange={(e) => setSelectedOrderId(e.target.value)}
          className="px-3.5 py-2.5 rounded-xl bg-white border border-[#CBD5E1] text-sm outline-none"
        >
          {orders.map((o) => (
            <option key={o.id} value={o.id}>
              {o.orderNumber} — {o.customerName} ({formatAZN(o.totalCustomerPays)})
            </option>
          ))}
        </select>
      </div>

      {!selectedOrder ? (
        <div className="bg-white rounded-3xl border border-[#E2E8F0] p-12 text-center text-[#94A3B8]">
          Qəbz hazırlamaq üçün əvvəlcə sifariş əlavə edin.
        </div>
      ) : (
        <div className="flex flex-col items-center gap-5">
          {/* Brendli Qəbz Kartı */}
          <div
            ref={receiptRef}
            className="w-full max-w-md bg-white rounded-3xl border-2 border-[#DCEEFF] shadow-md overflow-hidden"
          >
            <div className="bg-gradient-to-r from-[#DCEEFF] via-[#EFF6FF] to-[#FCE7F3] p-6 text-center border-b border-[#E2E8F0]">
              <div className="flex justify-center mb-2">
                <BrandLogo size="lg" />
              </div>
              <h3 className="text-lg font-extrabold text-[#1E293B]">{settings.businessName}</h3>
              <p className="text-[11px] text-[#64748B]">{settings.contactInfo}</p>
            </div>

            <div className="p-6 space-y-4 text-sm">
              <div className="flex justify-between text-xs text-[#64748B] border-b border-dashed border-[#CBD5E1] pb-3">
                <span>Sifariş №: <strong className="text-[#1E293B]">{selectedOrder.orderNumber}</strong></span>
                <span>{formatDateOnly(selectedOrder.createdAt)}</span>
              </div>

              <div className="space-y-1">
                <p className="text-xs text-[#64748B]">Müştəri</p>
                <p className="font-bold">{selectedOrder.customerName}</p>
                <p className="text-xs text-[#64748B]">{selectedOrder.customerPhone}</p>
              </div>

              <div className="p-3.5 rounded-2xl bg-[#F8FAFC] border border-[#F1F5F9]">
                <p className="text-xs text-[#64748B] mb-1">Məhsul və detallar</p>
                <p className="font-medium text-[#1E293B]">{selectedOrder.details}</p>
              </div>

              <div className="space-y-2 border-t border-dashed border-[#CBD5E1] pt-3">
                <div className="flex justify-between text-xs">
                  <span className="text-[#64748B]">Məhsulun qiyməti</span>
                  <span className="font-semibold">{formatAZN(selectedOrder.productPrice)}</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-[#64748B]">Çatdırılma haqqı</span>
                  <span className="font-semibold">
                    {selectedOrder.deliveryFeeType === 'Ödənişli' ? formatAZN(selectedOrder.deliveryFee) : 'Pulsuz'}
                  </span>
                </div>
                <div className="flex justify-between text-base font-extrabold pt-2 border-t border-[#E2E8F0]">
                  <span>Ümumi məbləğ</span>
                  <span className="text-[#3B82F6]">{formatAZN(selectedOrder.totalCustomerPays)}</span>
                </div>
              </div>

              <div className="text-[11px] text-[#64748B] bg-[#FDF2F8] p-3 rounded-xl space-y-0.5">
                <p>Çatdırılma yeri: <strong className="text-[#1E293B]">{selectedOrder.deliveryPlace || '-'}</strong></p>
                <p>Çatdıran: <strong className="text-[#1E293B]">{selectedOrder.deliveredBy}</strong> · Ödəniş: <strong className="text-[#1E293B]">{selectedOrder.paymentMethod} ({selectedOrder.paymentStatus})</strong></p>
              </div>

              <p className="text-center text-xs font-medium text-[#475569] pt-2">
                {settings.thankYouMessage}
              </p>
            </div>
          </div>

          {/* İxrac Düymələri */}
          <div className="flex flex-wrap justify-center gap-3">
            <button
              onClick={handleDownloadPNG}
              disabled={exporting}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#DCEEFF] text-[#1D4ED8] font-semibold text-sm hover:bg-[#BFDBFE] transition disabled:opacity-50"
            >
              <Download className="w-4 h-4" /> PNG yüklə
            </button>
            <button
              onClick={handleDownloadPDF}
              disabled={exporting}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#FCE7F3] text-[#BE185D] font-semibold text-sm hover:bg-[#FBCFE8] transition disabled:opacity-50"
            >
              <FileText className="w-4 h-4" /> PDF yüklə
            </button>
            <button
              onClick={handleCopyWhatsApp}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white border border-[#CBD5E1] text-[#1E293B] font-semibold text-sm hover:bg-[#F8FAFC] transition"
            >
              <Copy className="w-4 h-4" /> WhatsApp-a mətn kopyala
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

// ==========================================
// 9. İSTİFADƏÇİLƏR VƏ ROLLAR
// ==========================================
function UsersView({ users, currentUserId, showToast }) {
  const toggleRole = async (u) => {
    const newRole = u.role === 'owner' ? 'worker' : 'owner';
    try {
      await updateDoc(getPublicDoc('users', u.id), { role: newRole });
      showToast(`${u.name || u.email} rolu dəyişdirildi.`);
    } catch (err) {
      showToast('Xəta: ' + err.message, 'error');
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-2xl font-bold">İstifadəçilər və Səlahiyyətlər</h2>
        <p className="text-xs text-[#64748B]">İşçi hesablarında maliyyə, material və hesabat bölmələri gizlədilir</p>
      </div>

      <div className="space-y-3">
        {users.map((u) => (
          <div key={u.id} className="bg-white p-4 rounded-2xl border border-[#E2E8F0] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <p className="font-bold text-sm">{u.name || 'İstifadəçi'} {u.id === currentUserId ? '(Siz)' : ''}</p>
              <p className="text-xs text-[#64748B]">{u.email}</p>
            </div>
            <div className="flex items-center gap-3">
              <span
                className={`px-3 py-1 rounded-full text-xs font-semibold ${
                  u.role === 'owner' ? 'bg-[#DCEEFF] text-[#1D4ED8]' : 'bg-[#FCE7F3] text-[#BE185D]'
                }`}
              >
                {u.role === 'owner' ? 'Tam səlahiyyət' : 'İşçi (maliyyə gizli)'}
              </span>
              {u.id !== currentUserId && (
                <button
                  onClick={() => toggleRole(u)}
                  className="px-3 py-1.5 rounded-xl bg-[#F1F5F9] hover:bg-[#E2E8F0] text-xs font-semibold"
                >
                  Rolu dəyiş
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ==========================================
// 10. PARAMETRLƏR
// ==========================================
function SettingsView({ settings, showToast }) {
  const [form, setForm] = useState(settings);

  useEffect(() => {
    setForm(settings);
  }, [settings]);

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      await setDoc(getPublicDoc('settings', 'general'), form, { merge: true });
      showToast('Parametrlər yadda saxlanıldı!');
    } catch (err) {
      showToast('Xəta: ' + err.message, 'error');
    }
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h2 className="text-2xl font-bold">Parametrlər</h2>
        <p className="text-xs text-[#64748B]">Brend və qəbz ayarları</p>
      </div>

      <form onSubmit={handleSave} className="bg-white rounded-3xl border border-[#E2E8F0] p-6 space-y-4">
        <div>
          <label className="block text-xs font-semibold text-[#475569] mb-1">Biznesin adı</label>
          <input
            type="text"
            value={form.businessName || ''}
            onChange={(e) => setForm({ ...form, businessName: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#CBD5E1] text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-[#475569] mb-1">Əsas kuryerin adı</label>
          <input
            type="text"
            value={form.courierName || ''}
            onChange={(e) => setForm({ ...form, courierName: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#CBD5E1] text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-[#475569] mb-1">Əlaqə məlumatı (Qəbz üçün)</label>
          <input
            type="text"
            value={form.contactInfo || ''}
            onChange={(e) => setForm({ ...form, contactInfo: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#CBD5E1] text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-[#475569] mb-1">Qəbz təşəkkür mesajı</label>
          <textarea
            rows={2}
            value={form.thankYouMessage || ''}
            onChange={(e) => setForm({ ...form, thankYouMessage: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#CBD5E1] text-sm"
          />
        </div>
        <button
          type="submit"
          className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#3B82F6] to-[#EC4899] text-white font-semibold text-sm"
        >
          Yadda saxla
        </button>
      </form>

      <div className="p-4 rounded-2xl bg-[#DCEEFF]/60 border border-[#BFDBFE] text-xs text-[#1E3A8A]">
        <strong>Android PWA quraşdırma:</strong> Android Chrome brauzerində bu səhifəni açdıqdan sonra menyudan{' '}
        <em>&ldquo;Əsas ekrana əlavə et&rdquo;</em> seçərək tətbiq kimi telefonunuza quraşdıra bilərsiniz.
      </div>
    </div>
  );
}
