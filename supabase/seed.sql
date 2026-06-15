-- LoanPilot AI - sample lenders and products for local development.
--
-- These are fictional placeholder partners used to exercise the matching
-- engine end to end. They do not represent real partnership agreements.
-- Replace with real lender data once DSA / partnership agreements exist.

insert into lenders (id, name, type, logo_url, active) values
  ('11111111-1111-1111-1111-111111111101', 'Horizon National Bank', 'bank', '/lenders/horizon-national-bank.svg', true),
  ('11111111-1111-1111-1111-111111111102', 'Suvidha Bank', 'bank', '/lenders/suvidha-bank.svg', true),
  ('11111111-1111-1111-1111-111111111103', 'Bharat Trust Bank', 'bank', '/lenders/bharat-trust-bank.svg', true),
  ('11111111-1111-1111-1111-111111111104', 'QuickCred NBFC', 'nbfc', '/lenders/quickcred-nbfc.svg', true),
  ('11111111-1111-1111-1111-111111111105', 'Sahayata Finance', 'nbfc', '/lenders/sahayata-finance.svg', true),
  ('11111111-1111-1111-1111-111111111106', 'Vriddhi Capital', 'nbfc', '/lenders/vriddhi-capital.svg', true);

-- ---------------------------------------------------------------------------
-- Personal loans
-- ---------------------------------------------------------------------------

insert into lender_products (
  lender_id, product_type, min_amount, max_amount, min_interest, max_interest,
  processing_fee_pct, min_credit_score, min_income, max_foir,
  typical_approval_days, required_docs, active
) values
  ('11111111-1111-1111-1111-111111111101', 'personal', 50000, 1500000, 10.50, 16.00,
    1.50, 700, 25000, 0.50, 2,
    '["PAN", "Aadhaar availability", "Bank statements (3 months)", "Salary slips (3 months)"]', true),

  ('11111111-1111-1111-1111-111111111102', 'personal', 50000, 2000000, 10.99, 18.00,
    2.00, 680, 20000, 0.55, 3,
    '["PAN", "Aadhaar availability", "Bank statements (3 months)", "Salary slips (3 months)"]', true),

  ('11111111-1111-1111-1111-111111111104', 'personal', 25000, 500000, 13.00, 24.00,
    2.50, 600, 15000, 0.60, 1,
    '["PAN", "Aadhaar availability", "Bank statements (3 months)"]', true);

-- ---------------------------------------------------------------------------
-- Home loans
-- ---------------------------------------------------------------------------

insert into lender_products (
  lender_id, product_type, min_amount, max_amount, min_interest, max_interest,
  processing_fee_pct, min_credit_score, min_income, max_foir,
  typical_approval_days, required_docs, active
) values
  ('11111111-1111-1111-1111-111111111101', 'home', 500000, 50000000, 8.40, 10.50,
    0.50, 700, 30000, 0.50, 10,
    '["PAN", "Aadhaar availability", "ITR (2 years)", "Bank statements (6 months)", "Property documents"]', true),

  ('11111111-1111-1111-1111-111111111103', 'home', 500000, 75000000, 8.25, 10.75,
    0.35, 650, 25000, 0.55, 12,
    '["PAN", "Aadhaar availability", "ITR (2 years)", "Bank statements (6 months)", "Property documents"]', true);

-- ---------------------------------------------------------------------------
-- Business / MSME / working capital
-- ---------------------------------------------------------------------------

insert into lender_products (
  lender_id, product_type, min_amount, max_amount, min_interest, max_interest,
  processing_fee_pct, min_credit_score, min_income, max_foir,
  typical_approval_days, required_docs, active
) values
  ('11111111-1111-1111-1111-111111111105', 'business', 100000, 5000000, 14.00, 22.00,
    2.00, 650, null, 0.55, 4,
    '["PAN", "GST returns", "Bank statements (6 months)", "ITR (2 years)"]', true),

  ('11111111-1111-1111-1111-111111111106', 'working_capital', 200000, 10000000, 13.50, 20.00,
    1.75, 650, null, 0.55, 5,
    '["PAN", "GST returns", "Bank statements (12 months)"]', true),

  ('11111111-1111-1111-1111-111111111104', 'msme', 100000, 2000000, 15.00, 23.00,
    2.25, 600, null, 0.60, 3,
    '["PAN", "GST returns", "Bank statements (6 months)"]', true);

-- ---------------------------------------------------------------------------
-- Education
-- ---------------------------------------------------------------------------

insert into lender_products (
  lender_id, product_type, min_amount, max_amount, min_interest, max_interest,
  processing_fee_pct, min_credit_score, min_income, max_foir,
  typical_approval_days, required_docs, active
) values
  ('11111111-1111-1111-1111-111111111102', 'education', 100000, 4000000, 9.50, 13.50,
    1.00, null, null, 0.50, 7,
    '["PAN", "Aadhaar availability", "Admission letter", "Co-applicant income proof"]', true);

-- ---------------------------------------------------------------------------
-- Vehicle / car
-- ---------------------------------------------------------------------------

insert into lender_products (
  lender_id, product_type, min_amount, max_amount, min_interest, max_interest,
  processing_fee_pct, min_credit_score, min_income, max_foir,
  typical_approval_days, required_docs, active
) values
  ('11111111-1111-1111-1111-111111111103', 'car', 100000, 3000000, 9.00, 13.00,
    1.00, 650, 20000, 0.55, 3,
    '["PAN", "Aadhaar availability", "Bank statements (3 months)", "Salary slips (3 months)"]', true);

-- ---------------------------------------------------------------------------
-- Gold loan
-- ---------------------------------------------------------------------------

insert into lender_products (
  lender_id, product_type, min_amount, max_amount, min_interest, max_interest,
  processing_fee_pct, min_credit_score, min_income, max_foir,
  typical_approval_days, required_docs, active
) values
  ('11111111-1111-1111-1111-111111111106', 'gold', 10000, 2500000, 9.50, 16.00,
    1.00, null, null, null, 1,
    '["PAN", "Aadhaar availability"]', true);

-- ---------------------------------------------------------------------------
-- Loan against property
-- ---------------------------------------------------------------------------

insert into lender_products (
  lender_id, product_type, min_amount, max_amount, min_interest, max_interest,
  processing_fee_pct, min_credit_score, min_income, max_foir,
  typical_approval_days, required_docs, active
) values
  ('11111111-1111-1111-1111-111111111101', 'loan_against_property', 500000, 30000000, 9.50, 12.50,
    0.75, 700, 40000, 0.55, 10,
    '["PAN", "Aadhaar availability", "ITR (2 years)", "Property documents", "Bank statements (6 months)"]', true);
