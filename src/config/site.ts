export const SITE = {
  name: "LoanPilot AI",
  tagline: "Find the Right Loan in Minutes with AI",
  description:
    "Check your loan eligibility for free, get an AI powered assessment, compare offers from multiple lenders and apply. LoanPilot AI is a loan aggregator, not a lender.",
  url: "https://loanpilot.ai",
};

export interface LoanCategory {
  slug: string;
  productType: string;
  name: string;
  shortDescription: string;
  description: string;
  icon:
    | "Wallet"
    | "Home"
    | "Briefcase"
    | "Building2"
    | "GraduationCap"
    | "Car"
    | "Gem"
    | "Landmark"
    | "Rocket"
    | "CreditCard"
    | "Factory";
  amountRange: string;
  rateRange: string;
}

export const LOAN_CATEGORIES: LoanCategory[] = [
  {
    slug: "personal-loan",
    productType: "personal",
    name: "Personal Loan",
    shortDescription: "For weddings, travel, medical bills or any personal need",
    description:
      "An unsecured loan you can use for anything - weddings, travel, medical expenses or consolidating debt. No collateral required, with quick disbursal.",
    icon: "Wallet",
    amountRange: "₹25,000 - ₹20,00,000",
    rateRange: "10.5% - 24%",
  },
  {
    slug: "home-loan",
    productType: "home",
    name: "Home Loan",
    shortDescription: "Buy, build or renovate your home with long tenures",
    description:
      "Finance the purchase, construction or renovation of your home with tenures up to 30 years and competitive floating or fixed rates.",
    icon: "Home",
    amountRange: "₹5,00,000 - ₹7.5 Cr",
    rateRange: "8.25% - 10.75%",
  },
  {
    slug: "business-loan",
    productType: "business",
    name: "Business Loan",
    shortDescription: "Grow your business with flexible working capital",
    description:
      "Unsecured funding for inventory, expansion or operating expenses, matched to your business vintage and bank statement profile.",
    icon: "Briefcase",
    amountRange: "₹1,00,000 - ₹50,00,000",
    rateRange: "14% - 22%",
  },
  {
    slug: "msme-loan",
    productType: "msme",
    name: "MSME Loan",
    shortDescription: "Collateral-light credit for small and medium enterprises",
    description:
      "Purpose built credit lines for micro, small and medium enterprises based on GST returns and banking history.",
    icon: "Factory",
    amountRange: "₹1,00,000 - ₹20,00,000",
    rateRange: "15% - 23%",
  },
  {
    slug: "education-loan",
    productType: "education",
    name: "Education Loan",
    shortDescription: "Fund higher education in India or abroad",
    description:
      "Cover tuition, living expenses and travel for higher education, with moratorium options while you study.",
    icon: "GraduationCap",
    amountRange: "₹1,00,000 - ₹40,00,000",
    rateRange: "9.5% - 13.5%",
  },
  {
    slug: "car-loan",
    productType: "car",
    name: "Car Loan",
    shortDescription: "Drive home a new or used car with fast approvals",
    description:
      "Finance up to 90% of your car's on-road price with quick approvals and tenures up to 7 years.",
    icon: "Car",
    amountRange: "₹1,00,000 - ₹30,00,000",
    rateRange: "9% - 13%",
  },
  {
    slug: "gold-loan",
    productType: "gold",
    name: "Gold Loan",
    shortDescription: "Unlock the value of your gold in minutes",
    description:
      "Pledge your gold jewellery for a quick, low documentation loan with same-day disbursal.",
    icon: "Gem",
    amountRange: "₹10,000 - ₹25,00,000",
    rateRange: "9.5% - 16%",
  },
  {
    slug: "loan-against-property",
    productType: "loan_against_property",
    name: "Loan Against Property",
    shortDescription: "Leverage your property for large funding needs",
    description:
      "Borrow against residential or commercial property for business expansion, education or major expenses at home loan-like rates.",
    icon: "Landmark",
    amountRange: "₹5,00,000 - ₹3 Cr",
    rateRange: "9.5% - 12.5%",
  },
  {
    slug: "startup-loan",
    productType: "business",
    name: "Startup Loan",
    shortDescription: "Early-stage funding for new ventures",
    description:
      "Working capital and term loans designed for early-stage businesses with limited operating history.",
    icon: "Rocket",
    amountRange: "₹1,00,000 - ₹50,00,000",
    rateRange: "14% - 22%",
  },
  {
    slug: "working-capital-loan",
    productType: "working_capital",
    name: "Working Capital Loan",
    shortDescription: "Bridge cash flow gaps in your business cycle",
    description:
      "Short term funding lines secured against receivables or cash flow to keep your business running smoothly.",
    icon: "Briefcase",
    amountRange: "₹2,00,000 - ₹1 Cr",
    rateRange: "13.5% - 20%",
  },
  {
    slug: "credit-cards",
    productType: "credit_card",
    name: "Credit Cards",
    shortDescription: "Compare cards matched to your spending profile",
    description:
      "Compare credit cards with rewards, cashback and travel benefits matched to your income and spending pattern.",
    icon: "CreditCard",
    amountRange: "Credit limit varies",
    rateRange: "Up to 3.5% monthly",
  },
];

export const HOW_IT_WORKS_STEPS = [
  {
    title: "Check eligibility",
    description: "Answer a few questions about your income, employment and credit profile.",
  },
  {
    title: "Get AI analysis",
    description:
      "Our rules engine scores your profile and explains what helps and what to improve.",
  },
  {
    title: "Compare lenders",
    description: "See every matching offer with its rate, fees and approval time - side by side.",
  },
  {
    title: "Apply",
    description: "Choose an offer and apply directly. We never charge you a fee.",
  },
  {
    title: "Track",
    description: "Follow your application status until disbursal, with reminders along the way.",
  },
];

export interface AiFeature {
  name: string;
  description: string;
  icon: "Gauge" | "HeartPulse" | "Calculator" | "GitCompare" | "FileSearch" | "ShieldCheck";
}

export const AI_FEATURES: AiFeature[] = [
  {
    name: "Approval Predictor",
    description:
      "Estimates your approval chance as a Low / Medium / High band, based on transparent, explainable rules.",
    icon: "Gauge",
  },
  {
    name: "Credit Health Coach",
    description:
      "Explains what is helping and hurting your application in plain language, with steps to improve.",
    icon: "HeartPulse",
  },
  {
    name: "EMI Optimizer",
    description:
      "Suggests a loan amount, EMI and tenure that fits comfortably within your monthly budget.",
    icon: "Calculator",
  },
  {
    name: "Loan Comparison Engine",
    description:
      "Lines up every matching lender offer side by side on rate, fees and approval time.",
    icon: "GitCompare",
  },
  {
    name: "Document Analyzer",
    description:
      "Tells you which documents you'll need before you apply, based on the loan type and lender.",
    icon: "FileSearch",
  },
  {
    name: "Rejection Prevention",
    description:
      "Flags likely reasons for rejection upfront so you can fix them before you apply.",
    icon: "ShieldCheck",
  },
];

export const TESTIMONIALS = [
  {
    name: "Priya Sharma",
    location: "Pune, Maharashtra",
    quote:
      "I checked my eligibility in five minutes and could see exactly which lenders matched my profile. The coach told me my credit card usage was hurting my score - I paid it down before applying.",
    loanType: "Personal Loan",
  },
  {
    name: "Arjun Mehta",
    location: "Bengaluru, Karnataka",
    quote:
      "Comparing home loan offers side by side with the actual processing fees saved me a lot of back and forth with banks.",
    loanType: "Home Loan",
  },
  {
    name: "Fatima Khan",
    location: "Hyderabad, Telangana",
    quote:
      "As a small business owner, I didn't think I'd qualify for much. The eligibility check showed me lenders that work with GST returns instead of just salary slips.",
    loanType: "Business Loan",
  },
];

export const FAQS = [
  {
    question: "Is LoanPilot AI a bank or a lender?",
    answer:
      "No. LoanPilot AI is a loan aggregator and Lending Service Provider. We help you discover and compare offers from partner banks and NBFCs. The lender you choose makes the final decision and is responsible for the loan.",
  },
  {
    question: "Is this really free for me?",
    answer:
      "Yes. Checking your eligibility, getting your AI analysis and comparing offers is completely free for borrowers. We are paid a commission by the lender only if your loan is disbursed - you never pay us anything.",
  },
  {
    question: "What happens to my data?",
    answer:
      "We only collect what the eligibility engine needs, and we ask for your explicit consent before storing anything. We never store your raw Aadhaar number - only whether you have one available. Read our Privacy Policy for full details, including how to request erasure of your data.",
  },
  {
    question: "Is the eligibility result a loan approval?",
    answer:
      "No. Every result is an indicative estimate based on the information you provide. Final eligibility, interest rate and terms are decided by the lender after their own verification.",
  },
  {
    question: "How does LoanPilot AI decide which lenders to show me?",
    answer:
      "Our rules engine matches your profile against every active lender product and shows every offer that matches your request - not just the ones that pay us the most. See \"How we rank these offers\" on the results page for details.",
  },
  {
    question: "What if I'm self-employed?",
    answer:
      "You can apply as self-employed and provide your business details, GST returns and bank statements instead of salary slips. Many of our partner lenders specialise in MSME and business lending.",
  },
];

export const GRIEVANCE_OFFICER = {
  name: "Aditi Rao",
  title: "Grievance Officer",
  email: "grievance@loanpilot.ai",
  phone: "+91 22 4000 1234",
  address: "LoanPilot Technologies Pvt. Ltd., 4th Floor, BKC, Mumbai, Maharashtra 400051",
  note: "Placeholder contact for development. Update with a real appointed officer before launch.",
};
