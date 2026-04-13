import React, { useEffect, useMemo, useRef, useState } from "react";
import logo from "./assets/logo.png";

const DEFAULT_PRODUCTS = [
  {
    id: 1,
    name: "Fresh Coriander",
    nepali: "धनियाँ",
    price: 2.99,
    category: "fresh",
    badge: "Fresh",
    image:
      "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=1200&q=80",
  },
  {
    id: 2,
    name: "Frozen Momo Pack",
    nepali: "मोमो",
    price: 12.99,
    category: "frozen",
    badge: "Popular",
    image:
      "https://images.unsplash.com/photo-1512058564366-18510be2db19?auto=format&fit=crop&w=1200&q=80",
  },
  {
    id: 3,
    name: "Turmeric Powder",
    nepali: "बेसार",
    price: 4.5,
    category: "spices",
    badge: "Essential",
    image:
      "https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=1200&q=80",
  },
];

const DEMO_OTP = "123456";
const SERVICE_START_DATE = "2026-04-13";

const validateEmail = (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

const validatePhone = (value) => /^\+?\d{8,15}$/.test(
  value.replace(/\s+/g, "")
);

const normalizePhone = (value) => value.replace(/\s+/g, "");

const maskContact = (value) => {
  if (!value) return "";
  if (value.includes("@")) {
    const [name, domain] = value.split("@");
    return `${name.slice(0, 2)}****@${domain}`;
  }
  const cleaned = value.replace(/\D/g, "");
  return `****${cleaned.slice(-4)}`;
};

const startOfDay = (date) =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate());

const formatDateForInput = (date) => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
};

const formatDisplayDate = (date) =>
  date.toLocaleDateString("en-AU", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

const getWeekType = (date) => {
  const base = startOfDay(new Date(SERVICE_START_DATE));
  const target = startOfDay(date);
  const diffMs = target.getTime() - base.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  const cycleWeekIndex = Math.floor(diffDays / 7);
  return Math.abs(cycleWeekIndex % 2) === 0 ? 1 : 2;
};

const getDeliveryInfoForDate = (date) => {
  const weekType = getWeekType(date);
  const day = date.getDay();

  if (weekType === 1) {
    if (day === 5 || day === 6 || day === 0 || day === 1) {
      return {
        isDeliveryDay: true,
        weekType,
        cutoff: "2:00 PM",
        label: "Week 1 delivery day",
      };
    }

    return {
      isDeliveryDay: false,
      weekType,
      cutoff: null,
      label: "No delivery on this day",
    };
  }

  if (day === 1) {
    return {
      isDeliveryDay: true,
      weekType,
      cutoff: "12:00 PM",
      label: "Week 2 delivery day",
    };
  }

  return {
    isDeliveryDay: false,
    weekType,
    cutoff: null,
    label: "No delivery on this day",
  };
};

export default function App() {
  const categories = [
    {
      id: "fresh",
      name: "Fresh Veggies",
      image:
        "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=1200&q=80",
      description: "Fresh greens, herbs, and vegetables.",
    },
    {
      id: "frozen",
      name: "Frozen",
      image:
        "https://images.unsplash.com/photo-1512058564366-18510be2db19?auto=format&fit=crop&w=1200&q=80",
      description: "Frozen momo, snacks, and essentials.",
    },
    {
      id: "spices",
      name: "Spices",
      image:
        "https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=1200&q=80",
      description: "Masalas, powders, and seasonings.",
    },
    {
      id: "rice",
      name: "Rice & Grains",
      image:
        "https://images.unsplash.com/photo-1586201375761-83865001e17c?auto=format&fit=crop&w=1200&q=80",
      description: "Rice, beaten rice, and pantry staples.",
    },
  ];

  const [cart, setCart] = useState([]);
  const [products, setProducts] = useState(() => {
    try {
      const saved = localStorage.getItem("nepalHarvestProducts");
      return saved ? JSON.parse(saved) : DEFAULT_PRODUCTS;
    } catch {
      return DEFAULT_PRODUCTS;
    }
  });

  const [selectedCategory, setSelectedCategory] = useState("all");
  const [search, setSearch] = useState("");

  const [adminOpen, setAdminOpen] = useState(false);
  const [adminLoggedIn, setAdminLoggedIn] = useState(false);
  const [adminUser, setAdminUser] = useState("");
  const [adminPass, setAdminPass] = useState("");

  const [newProduct, setNewProduct] = useState({
    name: "",
    nepali: "",
    price: "",
    category: "fresh",
    image: "",
  });

  const addImageInputRef = useRef(null);
  const replaceImageInputRef = useRef(null);
  const deliveryDateInputRef = useRef(null);
  const [replaceTargetId, setReplaceTargetId] = useState(null);

  const [customerOpen, setCustomerOpen] = useState(false);
  const [customerLoggedIn, setCustomerLoggedIn] = useState(false);
  const [signupMethod, setSignupMethod] = useState("gmail");

  const [signupForm, setSignupForm] = useState({
    name: "",
    contact: "",
    otp: "",
  });

  const [deliveryAddress, setDeliveryAddress] = useState({
    fullName: "",
    phone: "",
    addressLine1: "",
    addressLine2: "",
    suburb: "",
    postcode: "",
    instructions: "",
  });

  const [selectedPayment, setSelectedPayment] = useState("mastercard");
  const [verificationSent, setVerificationSent] = useState(false);
  const [verifiedContact, setVerifiedContact] = useState("");
  const [selectedDeliveryDate, setSelectedDeliveryDate] = useState(
    formatDateForInput(new Date())
  );

  useEffect(() => {
    localStorage.setItem("nepalHarvestProducts", JSON.stringify(products));
  }, [products]);

  useEffect(() => {
    const savedCustomer = localStorage.getItem("nepalHarvestCustomer");
    if (savedCustomer) {
      try {
        const parsed = JSON.parse(savedCustomer);
        setCustomerLoggedIn(true);
        setVerifiedContact(parsed.contact || "");
        if (parsed.address) {
          setDeliveryAddress(parsed.address);
        }
        if (parsed.preferredDeliveryDate) {
          setSelectedDeliveryDate(parsed.preferredDeliveryDate);
        }
      } catch {
        // ignore bad localStorage data
      }
    }
  }, []);

  useEffect(() => {
    setVerificationSent(false);
    setSignupForm((prev) => ({ ...prev, otp: "" }));
  }, [signupMethod, signupForm.contact]);

  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      const categoryMatch =
        selectedCategory === "all" || p.category === selectedCategory;
      const searchMatch =
        p.name.toLowerCase().includes(search.toLowerCase()) ||
        p.nepali.toLowerCase().includes(search.toLowerCase());
      return categoryMatch && searchMatch;
    });
  }, [products, selectedCategory, search]);

  const newArrivals = products.slice(0, 3);

  const selectedDateObject = useMemo(
    () => new Date(`${selectedDeliveryDate}T00:00:00`),
    [selectedDeliveryDate]
  );

  const selectedDateDeliveryInfo = useMemo(
    () => getDeliveryInfoForDate(selectedDateObject),
    [selectedDateObject]
  );

  const handleOpenCalendar = () => {
    if (deliveryDateInputRef.current) {
      if (typeof deliveryDateInputRef.current.showPicker === "function") {
        deliveryDateInputRef.current.showPicker();
      } else {
        deliveryDateInputRef.current.click();
      }
    }
  };

  const handleAdminLogin = () => {
    if (adminUser === "admin" && adminPass === "nepalharvest123") {
      setAdminLoggedIn(true);
      setAdminOpen(false);
      alert("Admin login successful");
    } else {
      alert("Wrong username or password");
    }
  };

  const addToCart = (product) => {
    setCart((prev) => [...prev, product]);
  };

  const handleAddProduct = () => {
    if (!newProduct.name || !newProduct.price || !newProduct.category) {
      alert("Please fill product name, price, and category");
      return;
    }

    if (Number.isNaN(Number(newProduct.price)) || Number(newProduct.price) <= 0) {
      alert("Please enter a valid price");
      return;
    }

    const productToAdd = {
      id: Date.now(),
      name: newProduct.name.trim(),
      nepali: newProduct.nepali.trim(),
      price: Number(newProduct.price),
      category: newProduct.category,
      badge: "New",
      image:
        newProduct.image ||
        "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=1200&q=80",
    };

    setProducts((prev) => [productToAdd, ...prev]);

    setNewProduct({
      name: "",
      nepali: "",
      price: "",
      category: "fresh",
      image: "",
    });

    if (addImageInputRef.current) {
      addImageInputRef.current.value = "";
    }

    alert("Product added");
  };

  const handleDeleteImage = (id) => {
    const updated = products.map((p) =>
      p.id === id
        ? {
            ...p,
            image:
              "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=1200&q=80",
          }
        : p
    );
    setProducts(updated);
  };

  const handleAddImageFile = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      setNewProduct((prev) => ({
        ...prev,
        image: reader.result,
      }));
    };
    reader.readAsDataURL(file);
  };

  const startReplaceImage = (id) => {
    setReplaceTargetId(id);
    replaceImageInputRef.current?.click();
  };

  const handleReplaceImageFile = (event) => {
    const file = event.target.files?.[0];
    if (!file || !replaceTargetId) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      setProducts((prev) =>
        prev.map((p) =>
          p.id === replaceTargetId ? { ...p, image: reader.result } : p
        )
      );
      setReplaceTargetId(null);
      if (replaceImageInputRef.current) {
        replaceImageInputRef.current.value = "";
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSendVerificationCode = () => {
    const rawContact = signupForm.contact.trim();
    const contact =
      signupMethod === "number" ? normalizePhone(rawContact) : rawContact;

    if (signupMethod === "gmail" && !validateEmail(contact)) {
      alert("Please enter a valid Gmail/email address");
      return;
    }

    if (signupMethod === "number" && !validatePhone(contact)) {
      alert("Please enter a valid phone number");
      return;
    }

    const savedUsers = JSON.parse(
      localStorage.getItem("nepalHarvestUsers") || "[]"
    );

    const alreadyExists = savedUsers.some((user) => {
      const savedContact =
        user.method === "number"
          ? normalizePhone(user.contact || "")
          : (user.contact || "").toLowerCase();

      const currentContact =
        signupMethod === "number"
          ? normalizePhone(contact)
          : contact.toLowerCase();

      return savedContact === currentContact;
    });

    if (alreadyExists) {
      alert("This customer is already signed up");
      return;
    }

    setVerificationSent(true);
    alert(
      `Verification code sent to ${maskContact(contact)}. Demo code: ${DEMO_OTP}`
    );
  };

  const handleCustomerSignup = () => {
    const rawContact = signupForm.contact.trim();
    const contact =
      signupMethod === "number" ? normalizePhone(rawContact) : rawContact;

    if (!signupForm.name.trim()) {
      alert("Please enter your full name");
      return;
    }

    if (signupMethod === "gmail" && !validateEmail(contact)) {
      alert("Please enter a valid Gmail/email address");
      return;
    }

    if (signupMethod === "number" && !validatePhone(contact)) {
      alert("Please enter a valid phone number");
      return;
    }

    if (!verificationSent) {
      alert("Please send verification code first");
      return;
    }

    if (signupForm.otp !== DEMO_OTP) {
      alert("Invalid verification code");
      return;
    }

    const savedUsers = JSON.parse(
      localStorage.getItem("nepalHarvestUsers") || "[]"
    );

    const alreadyExists = savedUsers.some((user) => {
      const savedContact =
        user.method === "number"
          ? normalizePhone(user.contact || "")
          : (user.contact || "").toLowerCase();

      const currentContact =
        signupMethod === "number"
          ? normalizePhone(contact)
          : contact.toLowerCase();

      return savedContact === currentContact;
    });

    if (alreadyExists) {
      alert("Duplicate signup is not allowed");
      return;
    }

    const newUser = {
      name: signupForm.name.trim(),
      contact,
      method: signupMethod,
      address: deliveryAddress,
      preferredDeliveryDate: selectedDeliveryDate,
      createdAt: new Date().toISOString(),
    };

    localStorage.setItem(
      "nepalHarvestUsers",
      JSON.stringify([...savedUsers, newUser])
    );

    localStorage.setItem("nepalHarvestCustomer", JSON.stringify(newUser));

    setCustomerLoggedIn(true);
    setVerifiedContact(contact);
    setCustomerOpen(false);

    alert("Signup successful");
  };

  const handleSaveAddress = () => {
    if (
      !deliveryAddress.fullName ||
      !deliveryAddress.phone ||
      !deliveryAddress.addressLine1
    ) {
      alert("Please fill name, phone and address line 1");
      return;
    }

    const savedCustomer = JSON.parse(
      localStorage.getItem("nepalHarvestCustomer") || "{}"
    );

    const updatedCustomer = {
      ...savedCustomer,
      address: deliveryAddress,
      preferredDeliveryDate: selectedDeliveryDate,
    };

    localStorage.setItem("nepalHarvestCustomer", JSON.stringify(updatedCustomer));
    alert("Delivery address and preferred date saved");
  };

  return (
    <div className="min-h-screen bg-[#f6f2e8] text-[#1f2a2c]">
      <div className="bg-[#2f4f3e] text-[#f6f2e8]">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-2 text-sm md:flex-row md:items-center md:justify-between">
          <p>Same-day delivery across all Port Stephens area</p>
          <div className="flex flex-wrap gap-4">
            <span>Nepal Harvest</span>
            <span>Week 1: Friday–Monday (order before 2:00 PM)</span>
            <span>Week 2: Monday only (order before 12:00 PM)</span>
          </div>
        </div>
      </div>

      <header className="sticky top-0 z-30 border-b border-[#cfd5c7] bg-[#fbf8f1]/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center gap-4 px-4 py-4">
          <div className="flex min-w-fit items-center gap-3">
            <img
              src={logo}
              alt="Nepal Harvest logo"
              className="h-14 w-auto rounded-md object-contain"
            />
            <div>
              <h1 className="text-2xl font-black text-[#1f2a2c]">Nepal Harvest</h1>
              <p className="text-xs text-[#607066]">nepalharvest.com.au</p>
            </div>
          </div>

          <div className="hidden flex-1 md:block">
            <div className="flex overflow-hidden rounded-xl border border-[#cfd5c7] bg-white shadow-sm">
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search groceries, spices, momo, rice..."
                className="w-full px-4 py-3 outline-none"
              />
              <button className="bg-[#2f4f3e] px-5 text-white">Search</button>
            </div>
          </div>

          <nav className="hidden items-center gap-5 text-sm font-medium text-[#1f2a2c] md:flex">
            <button>Shop</button>
            <button>Categories</button>
            <button>Delivery</button>
            <button onClick={() => setCustomerOpen(true)}>
              {customerLoggedIn ? "My Account" : "Sign In"}
            </button>
            <button onClick={() => setAdminOpen(true)}>Admin</button>
          </nav>

          <button className="rounded-xl bg-[#2f4f3e] px-4 py-2 text-white shadow-sm">
            Cart ({cart.length})
          </button>
        </div>
      </header>

      <section className="mx-auto grid max-w-7xl gap-8 px-4 py-8 lg:grid-cols-[1fr_1.2fr]">
        <div className="flex flex-col justify-center">
          <div className="mb-4 flex items-center gap-3">
            <img
              src={logo}
              alt="Nepal Harvest"
              className="h-12 w-auto object-contain"
            />
            <span className="w-fit rounded-full bg-[#e7eee7] px-3 py-1 text-sm font-semibold text-[#2f4f3e]">
              Same-day delivery across Port Stephens
            </span>
          </div>

          <h2 className="mb-4 text-4xl font-black leading-tight text-[#1f2a2c]">
            Nepal Harvest delivers authentic Nepali groceries across Port Stephens.
          </h2>
          <p className="mb-6 max-w-xl text-lg text-[#607066]">
            We offer same-day delivery across all Port Stephens area. Every Week
            1, deliveries run from Friday to Monday for orders placed before 2:00 PM.
            Every Week 2, delivery is available on Monday only for orders placed
            before 12:00 PM.
          </p>

          <div className="flex flex-wrap gap-3">
            <button className="rounded-xl bg-[#2f4f3e] px-5 py-3 font-semibold text-white shadow-sm">
              Start Shopping
            </button>
            <button className="rounded-xl border border-[#cfd5c7] bg-white px-5 py-3 font-semibold text-[#1f2a2c]">
              View Categories
            </button>
          </div>
        </div>

        <div className="overflow-hidden rounded-3xl border border-[#d7ddd0] bg-white shadow-sm">
          <img
            src="https://images.unsplash.com/photo-1606787366850-de6330128bfc?auto=format&fit=crop&w=1400&q=80"
            alt="Hero groceries"
            className="h-full min-h-[320px] w-full object-cover"
          />
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pb-10">
        <div className="rounded-3xl border border-[#d7ddd0] bg-white p-6 shadow-sm">
          <div className="mb-5">
            <p className="text-sm font-bold uppercase tracking-wider text-[#5f7b6c]">
              Delivery Calendar
            </p>
            <h3 className="text-3xl font-black text-[#1f2a2c]">
              Check your delivery date
            </h3>
          </div>

          <div className="grid gap-8 md:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-semibold text-[#1f2a2c]">
                Select a delivery date
              </label>

              <div className="flex items-center gap-3">
                <input
                  type="text"
                  readOnly
                  value={formatDisplayDate(selectedDateObject)}
                  className="w-full rounded-xl border border-[#cfd5c7] bg-[#f8f6f0] px-4 py-3 outline-none"
                />

                <button
                  type="button"
                  onClick={handleOpenCalendar}
                  className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#2f4f3e] text-white shadow-sm hover:bg-[#264033]"
                  aria-label="Open delivery calendar"
                  title="Open delivery calendar"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-6 w-6"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M8 7V3m8 4V3m-9 8h10m-13 9h16a2 2 0 002-2V7a2 2 0 00-2-2H4a2 2 0 00-2 2v11a2 2 0 002 2z"
                    />
                  </svg>
                </button>

                <input
                  ref={deliveryDateInputRef}
                  type="date"
                  value={selectedDeliveryDate}
                  onChange={(e) => setSelectedDeliveryDate(e.target.value)}
                  className="pointer-events-none absolute h-0 w-0 opacity-0"
                  tabIndex={-1}
                  aria-hidden="true"
                />
              </div>

              <p className="mt-3 text-sm text-[#607066]">
                Click the calendar icon to view all dates.
              </p>
            </div>

            <div>
              <div className="rounded-2xl border border-[#d7ddd0] bg-[#f8f6f0] p-4">
                <p className="text-sm text-[#607066]">Selected date</p>
                <p className="mt-1 text-lg font-bold text-[#1f2a2c]">
                  {formatDisplayDate(selectedDateObject)}
                </p>

                <p className="mt-4 text-sm text-[#607066]">Delivery cycle week</p>
                <p className="font-semibold text-[#1f2a2c]">
                  Week {selectedDateDeliveryInfo.weekType}
                </p>

                <p className="mt-4 text-sm text-[#607066]">Status</p>
                <p
                  className={`font-semibold ${
                    selectedDateDeliveryInfo.isDeliveryDay
                      ? "text-[#2f6b48]"
                      : "text-[#9b3d30]"
                  }`}
                >
                  {selectedDateDeliveryInfo.isDeliveryDay
                    ? `${selectedDateDeliveryInfo.label} — Order before ${selectedDateDeliveryInfo.cutoff}`
                    : "No delivery available on this date"}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-8">
        <div className="mb-5 flex items-end justify-between">
          <div>
            <p className="text-sm font-bold uppercase tracking-wider text-[#5f7b6c]">
              Shop by department
            </p>
            <h3 className="text-3xl font-black text-[#1f2a2c]">
              Browse your grocery aisles
            </h3>
          </div>
        </div>

        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
          {categories.map((c) => (
            <button
              key={c.id}
              onClick={() => setSelectedCategory(c.id)}
              className="overflow-hidden rounded-3xl border border-[#d7ddd0] bg-white text-left shadow-sm transition hover:-translate-y-1 hover:shadow-md"
            >
              <img
                src={c.image}
                alt={c.name}
                className="h-44 w-full object-cover"
              />
              <div className="p-5">
                <h4 className="text-xl font-bold text-[#1f2a2c]">{c.name}</h4>
                <p className="mt-1 text-sm text-[#607066]">{c.description}</p>
              </div>
            </button>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pb-2">
        <div className="flex flex-wrap gap-3">
          <button
            onClick={() => setSelectedCategory("all")}
            className={`rounded-full px-4 py-2 text-sm font-semibold ${
              selectedCategory === "all"
                ? "bg-[#2f4f3e] text-white"
                : "border border-[#cfd5c7] bg-white text-[#1f2a2c]"
            }`}
          >
            All
          </button>
          {categories.map((c) => (
            <button
              key={c.id}
              onClick={() => setSelectedCategory(c.id)}
              className={`rounded-full px-4 py-2 text-sm font-semibold ${
                selectedCategory === c.id
                  ? "bg-[#2f4f3e] text-white"
                  : "border border-[#cfd5c7] bg-white text-[#1f2a2c]"
              }`}
            >
              {c.name}
            </button>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-8">
        <div className="mb-5 flex items-end justify-between">
          <div>
            <p className="text-sm font-bold uppercase tracking-wider text-[#5f7b6c]">
              Popular products
            </p>
            <h3 className="text-3xl font-black text-[#1f2a2c]">Shop now</h3>
          </div>
          <p className="text-sm text-[#607066]">
            {filteredProducts.length} products
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {filteredProducts.map((p) => (
            <div
              key={p.id}
              className="overflow-hidden rounded-3xl border border-[#d7ddd0] bg-white shadow-sm transition hover:shadow-md"
            >
              <div className="relative">
                <img
                  src={p.image}
                  alt={p.name}
                  className="h-56 w-full object-cover"
                />
                <span className="absolute left-4 top-4 rounded-full bg-[#f1f5ef] px-3 py-1 text-xs font-bold text-[#2f4f3e] shadow-sm">
                  {p.badge}
                </span>
              </div>

              <div className="p-5">
                <h4 className="text-xl font-bold text-[#1f2a2c]">{p.name}</h4>
                <p className="mt-1 text-sm text-[#607066]">{p.nepali}</p>
                <p className="mt-3 text-2xl font-black text-[#2f4f3e]">
                  ${p.price}
                </p>

                <button
                  onClick={() => addToCart(p)}
                  className="mt-4 w-full rounded-xl bg-[#2f4f3e] py-3 font-semibold text-white transition hover:bg-[#264033]"
                >
                  Add to Cart
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pb-10">
        <div className="mb-5 flex items-end justify-between">
          <div>
            <p className="text-sm font-bold uppercase tracking-wider text-[#5f7b6c]">
              New arrivals
            </p>
            <h3 className="text-3xl font-black text-[#1f2a2c]">Just added</h3>
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {newArrivals.map((p) => (
            <div
              key={`new-${p.id}`}
              className="flex overflow-hidden rounded-3xl border border-[#d7ddd0] bg-white shadow-sm"
            >
              <img
                src={p.image}
                alt={p.name}
                className="h-32 w-32 object-cover"
              />
              <div className="flex flex-1 flex-col justify-center p-4">
                <p className="text-sm font-bold text-[#5f7b6c]">NEW</p>
                <h4 className="font-bold text-[#1f2a2c]">{p.name}</h4>
                <p className="text-sm text-[#607066]">{p.nepali}</p>
                <p className="mt-1 font-bold text-[#2f4f3e]">${p.price}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pb-10">
        <div className="rounded-3xl border border-[#d7ddd0] bg-white p-6 shadow-sm">
          <div className="mb-5">
            <p className="text-sm font-bold uppercase tracking-wider text-[#5f7b6c]">
              Delivery & Payment
            </p>
            <h3 className="text-3xl font-black text-[#1f2a2c]">
              Checkout details
            </h3>
          </div>

          <div className="grid gap-8 md:grid-cols-2">
            <div>
              <h4 className="mb-3 text-xl font-bold text-[#1f2a2c]">
                Delivery Address
              </h4>

              <input
                placeholder="Full name"
                value={deliveryAddress.fullName}
                onChange={(e) =>
                  setDeliveryAddress({
                    ...deliveryAddress,
                    fullName: e.target.value,
                  })
                }
                className="mb-3 w-full rounded-xl border border-[#cfd5c7] px-4 py-3 outline-none"
              />

              <input
                placeholder="Phone number"
                value={deliveryAddress.phone}
                onChange={(e) =>
                  setDeliveryAddress({
                    ...deliveryAddress,
                    phone: e.target.value,
                  })
                }
                className="mb-3 w-full rounded-xl border border-[#cfd5c7] px-4 py-3 outline-none"
              />

              <input
                placeholder="Address line 1"
                value={deliveryAddress.addressLine1}
                onChange={(e) =>
                  setDeliveryAddress({
                    ...deliveryAddress,
                    addressLine1: e.target.value,
                  })
                }
                className="mb-3 w-full rounded-xl border border-[#cfd5c7] px-4 py-3 outline-none"
              />

              <input
                placeholder="Address line 2"
                value={deliveryAddress.addressLine2}
                onChange={(e) =>
                  setDeliveryAddress({
                    ...deliveryAddress,
                    addressLine2: e.target.value,
                  })
                }
                className="mb-3 w-full rounded-xl border border-[#cfd5c7] px-4 py-3 outline-none"
              />

              <div className="grid grid-cols-2 gap-3">
                <input
                  placeholder="Suburb"
                  value={deliveryAddress.suburb}
                  onChange={(e) =>
                    setDeliveryAddress({
                      ...deliveryAddress,
                      suburb: e.target.value,
                    })
                  }
                  className="mb-3 w-full rounded-xl border border-[#cfd5c7] px-4 py-3 outline-none"
                />

                <input
                  placeholder="Postcode"
                  value={deliveryAddress.postcode}
                  onChange={(e) =>
                    setDeliveryAddress({
                      ...deliveryAddress,
                      postcode: e.target.value,
                    })
                  }
                  className="mb-3 w-full rounded-xl border border-[#cfd5c7] px-4 py-3 outline-none"
                />
              </div>

              <textarea
                placeholder="Delivery instructions"
                value={deliveryAddress.instructions}
                onChange={(e) =>
                  setDeliveryAddress({
                    ...deliveryAddress,
                    instructions: e.target.value,
                  })
                }
                className="mb-3 w-full rounded-xl border border-[#cfd5c7] px-4 py-3 outline-none"
                rows={4}
              />

              <label className="mb-2 mt-4 block text-sm font-semibold text-[#1f2a2c]">
                Preferred delivery date
              </label>

              <div className="mb-3 flex items-center gap-3">
                <input
                  type="text"
                  readOnly
                  value={formatDisplayDate(selectedDateObject)}
                  className="w-full rounded-xl border border-[#cfd5c7] bg-[#f8f6f0] px-4 py-3 outline-none"
                />

                <button
                  type="button"
                  onClick={handleOpenCalendar}
                  className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#2f4f3e] text-white shadow-sm hover:bg-[#264033]"
                  aria-label="Open preferred delivery date calendar"
                  title="Open preferred delivery date calendar"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-6 w-6"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M8 7V3m8 4V3m-9 8h10m-13 9h16a2 2 0 002-2V7a2 2 0 00-2-2H4a2 2 0 00-2 2v11a2 2 0 002 2z"
                    />
                  </svg>
                </button>
              </div>

              <div
                className={`mb-4 rounded-2xl p-4 text-sm ${
                  selectedDateDeliveryInfo.isDeliveryDay
                    ? "bg-[#edf6ef] text-[#2f6b48]"
                    : "bg-[#f8ece9] text-[#9b3d30]"
                }`}
              >
                {selectedDateDeliveryInfo.isDeliveryDay
                  ? `Delivery available on ${formatDisplayDate(
                      selectedDateObject
                    )}. Order before ${selectedDateDeliveryInfo.cutoff}.`
                  : `No delivery available on ${formatDisplayDate(
                      selectedDateObject
                    )}. Please choose another date.`}
              </div>

              <button
                onClick={handleSaveAddress}
                className="rounded-xl bg-[#2f4f3e] px-5 py-3 font-semibold text-white"
              >
                Save Address
              </button>
            </div>

            <div>
              <div className="mb-6 rounded-2xl border border-[#d7ddd0] bg-[#f8f6f0] p-5">
                <div className="mb-4 flex items-center gap-3">
                  <img
                    src={logo}
                    alt="Nepal Harvest logo"
                    className="h-12 w-auto object-contain"
                  />
                  <div>
                    <p className="font-bold text-[#1f2a2c]">Nepal Harvest</p>
                    <p className="text-sm text-[#607066]">
                      Authentic Nepali groceries
                    </p>
                  </div>
                </div>
                <p className="text-sm text-[#607066]">
                  Delivery schedule follows your logo-inspired natural brand palette
                  and your Port Stephens delivery cycle.
                </p>
              </div>

              <h4 className="mb-3 text-xl font-bold text-[#1f2a2c]">
                Payment Method
              </h4>

              <div className="space-y-3">
                <label className="flex items-center gap-3 rounded-xl border border-[#d7ddd0] p-4">
                  <input
                    type="radio"
                    name="payment"
                    checked={selectedPayment === "mastercard"}
                    onChange={() => setSelectedPayment("mastercard")}
                  />
                  <span>Master Card</span>
                </label>

                <label className="flex items-center gap-3 rounded-xl border border-[#d7ddd0] p-4">
                  <input
                    type="radio"
                    name="payment"
                    checked={selectedPayment === "applepay"}
                    onChange={() => setSelectedPayment("applepay")}
                  />
                  <span>Apple Pay</span>
                </label>

                <label className="flex items-center gap-3 rounded-xl border border-[#d7ddd0] p-4">
                  <input
                    type="radio"
                    name="payment"
                    checked={selectedPayment === "banktransfer"}
                    onChange={() => setSelectedPayment("banktransfer")}
                  />
                  <span>Bank Transfer</span>
                </label>
              </div>

              <div className="mt-4 rounded-2xl bg-[#f8f6f0] p-4 text-sm text-[#607066]">
                Selected payment: <strong>{selectedPayment}</strong>
              </div>

              {customerLoggedIn && verifiedContact && (
                <div className="mt-4 rounded-2xl bg-[#edf6ef] p-4 text-sm text-[#2f6b48]">
                  Signed in as: <strong>{maskContact(verifiedContact)}</strong>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {customerOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
          <div className="w-full max-w-lg rounded-3xl bg-white p-6 shadow-xl">
            <h3 className="mb-4 text-2xl font-black text-[#1f2a2c]">
              Customer Sign Up
            </h3>

            <div className="mb-4 flex gap-3">
              <button
                onClick={() => setSignupMethod("gmail")}
                className={`rounded-xl px-4 py-2 ${
                  signupMethod === "gmail"
                    ? "bg-[#2f4f3e] text-white"
                    : "border border-[#cfd5c7] bg-white"
                }`}
              >
                Gmail
              </button>
              <button
                onClick={() => setSignupMethod("number")}
                className={`rounded-xl px-4 py-2 ${
                  signupMethod === "number"
                    ? "bg-[#2f4f3e] text-white"
                    : "border border-[#cfd5c7] bg-white"
                }`}
              >
                Number
              </button>
            </div>

            <input
              placeholder="Full name"
              value={signupForm.name}
              onChange={(e) =>
                setSignupForm({ ...signupForm, name: e.target.value })
              }
              className="mb-3 w-full rounded-xl border border-[#cfd5c7] px-4 py-3 outline-none"
            />

            <input
              placeholder={
                signupMethod === "gmail"
                  ? "Enter Gmail address"
                  : "Enter phone number"
              }
              value={signupForm.contact}
              onChange={(e) =>
                setSignupForm({ ...signupForm, contact: e.target.value })
              }
              className="mb-3 w-full rounded-xl border border-[#cfd5c7] px-4 py-3 outline-none"
            />

            <div className="mb-3 flex gap-2">
              <input
                placeholder="Verification code"
                value={signupForm.otp}
                onChange={(e) =>
                  setSignupForm({ ...signupForm, otp: e.target.value })
                }
                className="w-full rounded-xl border border-[#cfd5c7] px-4 py-3 outline-none"
              />
              <button
                onClick={handleSendVerificationCode}
                className="rounded-xl bg-[#1f2a2c] px-4 py-3 text-white"
              >
                Send Code
              </button>
            </div>

            <p className="mb-4 text-sm text-[#607066]">
              Demo only: this currently uses a demo OTP in the frontend.
            </p>

            <div className="flex gap-3">
              <button
                onClick={handleCustomerSignup}
                className="rounded-xl bg-[#2f4f3e] px-4 py-3 font-semibold text-white"
              >
                Sign Up
              </button>
              <button
                onClick={() => setCustomerOpen(false)}
                className="rounded-xl border border-[#cfd5c7] px-4 py-3 font-semibold"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {adminOpen && !adminLoggedIn && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-xl">
            <h3 className="mb-4 text-2xl font-black text-[#1f2a2c]">
              Admin Login
            </h3>

            <input
              placeholder="Username"
              value={adminUser}
              onChange={(e) => setAdminUser(e.target.value)}
              className="mb-3 w-full rounded-xl border border-[#cfd5c7] px-4 py-3 outline-none"
            />

            <input
              type="password"
              placeholder="Password"
              value={adminPass}
              onChange={(e) => setAdminPass(e.target.value)}
              className="mb-4 w-full rounded-xl border border-[#cfd5c7] px-4 py-3 outline-none"
            />

            <div className="flex gap-3">
              <button
                onClick={handleAdminLogin}
                className="rounded-xl bg-[#2f4f3e] px-4 py-3 font-semibold text-white"
              >
                Login
              </button>
              <button
                onClick={() => setAdminOpen(false)}
                className="rounded-xl border border-[#cfd5c7] px-4 py-3 font-semibold"
              >
                Close
              </button>
            </div>

            <p className="mt-3 text-sm text-[#607066]">
              Demo login: admin / nepalharvest123
            </p>
          </div>
        </div>
      )}

      {adminLoggedIn && (
        <section className="mx-auto max-w-7xl px-4 pb-10">
          <div className="rounded-3xl border border-[#d7ddd0] bg-white p-6 shadow-sm">
            <h3 className="mb-5 text-3xl font-black text-[#1f2a2c]">
              Admin Panel
            </h3>

            <div className="grid gap-8 md:grid-cols-2">
              <div>
                <h4 className="mb-3 text-xl font-bold text-[#1f2a2c]">
                  Add Product
                </h4>

                <input
                  placeholder="Name"
                  value={newProduct.name}
                  onChange={(e) =>
                    setNewProduct({ ...newProduct, name: e.target.value })
                  }
                  className="mb-3 w-full rounded-xl border border-[#cfd5c7] px-4 py-3 outline-none"
                />

                <input
                  placeholder="Nepali name"
                  value={newProduct.nepali}
                  onChange={(e) =>
                    setNewProduct({ ...newProduct, nepali: e.target.value })
                  }
                  className="mb-3 w-full rounded-xl border border-[#cfd5c7] px-4 py-3 outline-none"
                />

                <input
                  placeholder="Price"
                  value={newProduct.price}
                  onChange={(e) =>
                    setNewProduct({ ...newProduct, price: e.target.value })
                  }
                  className="mb-3 w-full rounded-xl border border-[#cfd5c7] px-4 py-3 outline-none"
                />

                <select
                  value={newProduct.category}
                  onChange={(e) =>
                    setNewProduct({ ...newProduct, category: e.target.value })
                  }
                  className="mb-3 w-full rounded-xl border border-[#cfd5c7] px-4 py-3 outline-none"
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>

                <input
                  type="file"
                  accept="image/*"
                  onChange={handleAddImageFile}
                  className="mb-3 w-full rounded-xl border border-[#cfd5c7] px-4 py-3 outline-none"
                  ref={addImageInputRef}
                />

                {newProduct.image && (
                  <img
                    src={newProduct.image}
                    alt="Preview"
                    className="mb-3 h-28 w-28 rounded-xl border border-[#cfd5c7] object-cover"
                  />
                )}

                <button
                  onClick={handleAddProduct}
                  className="rounded-xl bg-[#2f6b48] px-5 py-3 font-semibold text-white"
                >
                  Add Product
                </button>
              </div>

              <div>
                <h4 className="mb-3 text-xl font-bold text-[#1f2a2c]">
                  Manage Product Images
                </h4>

                <input
                  type="file"
                  accept="image/*"
                  onChange={handleReplaceImageFile}
                  ref={replaceImageInputRef}
                  className="hidden"
                />

                <div className="space-y-3">
                  {products.map((p) => (
                    <div
                      key={p.id}
                      className="flex items-center gap-3 rounded-2xl border border-[#d7ddd0] p-3"
                    >
                      <img
                        src={p.image}
                        alt={p.name}
                        className="h-16 w-16 rounded-xl object-cover"
                      />
                      <div className="flex-1">
                        <p className="font-semibold text-[#1f2a2c]">{p.name}</p>
                        <p className="text-sm text-[#607066]">{p.nepali}</p>
                      </div>
                      <div className="flex flex-col gap-2">
                        <button
                          onClick={() => startReplaceImage(p.id)}
                          className="rounded-lg bg-[#5f7b6c] px-3 py-1 text-sm text-white"
                        >
                          Replace
                        </button>
                        <button
                          onClick={() => handleDeleteImage(p.id)}
                          className="rounded-lg bg-[#9b3d30] px-3 py-1 text-sm text-white"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      <footer className="bg-[#1f2a2c] text-[#f6f2e8]">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 md:grid-cols-3">
          <div>
            <div className="mb-3 flex items-center gap-3">
              <img
                src={logo}
                alt="Nepal Harvest logo"
                className="h-12 w-auto rounded-md bg-[#f6f2e8] p-1 object-contain"
              />
              <h4 className="text-xl font-black">Nepal Harvest</h4>
            </div>
            <p className="mt-2 text-sm text-[#d5ddd7]">
              Authentic Nepali groceries delivered across Port Stephens.
            </p>
          </div>
          <div>
            <h4 className="font-bold">Departments</h4>
            <ul className="mt-2 space-y-1 text-sm text-[#d5ddd7]">
              <li>Fresh Veggies</li>
              <li>Frozen</li>
              <li>Spices</li>
              <li>Rice & Grains</li>
            </ul>
          </div>
          <div>
            <h4 className="font-bold">Delivery Information</h4>
            <p className="mt-2 text-sm text-[#d5ddd7]">
              Same-day delivery across all Port Stephens area
            </p>
            <p className="text-sm text-[#d5ddd7]">
              Week 1: Friday–Monday (order before 2:00 PM)
            </p>
            <p className="text-sm text-[#d5ddd7]">
              Week 2: Monday only (order before 12:00 PM)
            </p>
            <p className="mt-2 text-sm text-[#d5ddd7]">
              Cycle start date: {SERVICE_START_DATE}
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}