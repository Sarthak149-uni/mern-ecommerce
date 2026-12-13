const PLANS = Object.freeze({
  free: {
    code: "free", name: "Free", productLimit: 20, storeLimit: 1,
    features: ["One public storefront", "Up to 20 affiliate products", "Click tracking", "Manual product links"],
  },
  starter: {
    code: "starter", name: "Starter", productLimit: 100, storeLimit: 1,
    features: ["One public storefront", "Up to 100 affiliate products", "Click tracking", "Store branding"],
  },
  growth: {
    code: "growth", name: "Growth", productLimit: 500, storeLimit: 3,
    features: ["Up to 3 storefronts", "Up to 500 products per store", "Advanced analytics (planned)", "Priority support (planned)"],
  },
  pro: {
    code: "pro", name: "Pro", productLimit: 2000, storeLimit: 10,
    features: ["Up to 10 storefronts", "Up to 2,000 products per store", "Advanced analytics (planned)", "Custom domain support (planned)"],
  },
});

const getPlan = (planCode = "free") => PLANS[planCode] || PLANS.free;
const getPublicPlans = () => Object.values(PLANS).map(({ code, name, productLimit, storeLimit, features }) => ({
  code, name, productLimit, storeLimit, features,
}));

module.exports = { PLANS, getPlan, getPublicPlans };
