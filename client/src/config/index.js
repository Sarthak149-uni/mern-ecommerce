export const registerFormControls = [
  { name: "userName", label: "User Name", placeholder: "Enter your user name", componentType: "input", type: "text" },
  { name: "email", label: "Email", placeholder: "Enter your email", componentType: "input", type: "email" },
  { name: "password", label: "Password", placeholder: "Enter your password", componentType: "input", type: "password" },
];
export const loginFormControls = [
  { name: "email", label: "Email", placeholder: "Enter your email", componentType: "input", type: "email" },
  { name: "password", label: "Password", placeholder: "Enter your password", componentType: "input", type: "password" },
];
export const addProductFormElements = [
  { label: "Listing Type", name: "listingType", componentType: "select", options: [{ id: "affiliate", label: "Affiliate product" }, { id: "inventory", label: "Store inventory" }] },
  { label: "Title", name: "title", componentType: "input", type: "text", placeholder: "Enter product title" },
  { label: "Description", name: "description", componentType: "textarea", placeholder: "Enter product description" },
  { label: "Category", name: "category", componentType: "select", options: [
    { id: "men", label: "Men" }, { id: "women", label: "Women" }, { id: "kids", label: "Kids" }, { id: "accessories", label: "Accessories" }, { id: "footwear", label: "Footwear" }, { id: "electronics", label: "Electronics" }, { id: "home-kitchen", label: "Home & Kitchen" }, { id: "beauty", label: "Beauty" }, { id: "sports", label: "Sports & Fitness" },
  ] },
  { label: "Brand", name: "brand", componentType: "input", type: "text", placeholder: "Enter brand" },
  { label: "Price (INR)", name: "price", componentType: "input", type: "number", placeholder: "Enter displayed price" },
  { label: "Sale Price (optional)", name: "salePrice", componentType: "input", type: "number", placeholder: "Optional sale price" },
  { label: "Stock (inventory products only)", name: "totalStock", componentType: "input", type: "number", placeholder: "Enter stock quantity" },
  { label: "Merchant Name (affiliate)", name: "merchantName", componentType: "input", type: "text", placeholder: "Amazon India, Flipkart, etc." },
  { label: "Affiliate Destination URL (HTTPS)", name: "affiliateUrl", componentType: "input", type: "url", placeholder: "Paste your approved affiliate link" },
  { label: "Affiliate Network / Tracking Label", name: "affiliateNetwork", componentType: "input", type: "text", placeholder: "Amazon Associates, etc." },
];
export const shoppingViewHeaderMenuItems = [
  { id: "home", label: "Home", path: "/shop/home" },
  { id: "products", label: "Products", path: "/shop/listing" },
  { id: "men", label: "Men", path: "/shop/listing" },
  { id: "women", label: "Women", path: "/shop/listing" },
  { id: "kids", label: "Kids", path: "/shop/listing" },
  { id: "footwear", label: "Footwear", path: "/shop/listing" },
  { id: "accessories", label: "Accessories", path: "/shop/listing" },
  { id: "electronics", label: "Electronics", path: "/shop/listing" },
  { id: "home-kitchen", label: "Home & Kitchen", path: "/shop/listing" },
  { id: "beauty", label: "Beauty", path: "/shop/listing" },
  { id: "sports", label: "Sports", path: "/shop/listing" },
  { id: "search", label: "Search", path: "/shop/search" },
];
export const categoryOptionsMap = { men: "Men", women: "Women", kids: "Kids", accessories: "Accessories", footwear: "Footwear", electronics: "Electronics", "home-kitchen": "Home & Kitchen", beauty: "Beauty", sports: "Sports & Fitness" };
export const brandOptionsMap = { nike: "Nike", adidas: "Adidas", puma: "Puma", levi: "Levi's", zara: "Zara", "h&m": "H&M" };
export const filterOptions = {
  category: [
    { id: "men", label: "Men" }, { id: "women", label: "Women" }, { id: "kids", label: "Kids" }, { id: "accessories", label: "Accessories" }, { id: "footwear", label: "Footwear" }, { id: "electronics", label: "Electronics" }, { id: "home-kitchen", label: "Home & Kitchen" }, { id: "beauty", label: "Beauty" }, { id: "sports", label: "Sports & Fitness" },
  ],
  brand: [{ id: "nike", label: "Nike" }, { id: "adidas", label: "Adidas" }, { id: "puma", label: "Puma" }, { id: "levi", label: "Levi's" }, { id: "zara", label: "Zara" }, { id: "h&m", label: "H&M" }],
};
export const sortOptions = [
  { id: "price-lowtohigh", label: "Price: Low to High" }, { id: "price-hightolow", label: "Price: High to Low" }, { id: "title-atoz", label: "Title: A to Z" }, { id: "title-ztoa", label: "Title: Z to A" },
];
export const addressFormControls = [
  { label: "Address", name: "address", componentType: "input", type: "text", placeholder: "Enter your address" },
  { label: "City", name: "city", componentType: "input", type: "text", placeholder: "Enter your city" },
  { label: "Pincode", name: "pincode", componentType: "input", type: "text", placeholder: "Enter your pincode" },
  { label: "Phone", name: "phone", componentType: "input", type: "text", placeholder: "Enter your phone number" },
  { label: "Notes", name: "notes", componentType: "textarea", placeholder: "Enter any additional notes" },
];
