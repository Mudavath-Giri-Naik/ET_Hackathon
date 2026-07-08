export type RiskCategory =
  | "Digital Arrest"
  | "Investment Scam"
  | "KYC Fraud"
  | "Courier Scam"
  | "Sextortion"
  | "Job Scam"
  | "Safe";

export type RiskAnalysis = {
  risk_score: number;
  risk_category: RiskCategory;
  red_flags: string[];
  explanation: string;
};

export type FraudRecord = {
  id: string;
  phone_number: string;
  upi_id: string;
  shared_ip_block: string;
  shared_bank: string;
  reported_count: number;
  risk_level: "high" | "medium" | "low";
  linked_to: string[];
};

export type CrimeLocation = {
  id: string;
  location_name: string;
  latitude: number;
  longitude: number;
  incident_type:
    | "digital_arrest"
    | "upi_fraud"
    | "counterfeit"
    | "investment_scam";
  severity: "high" | "medium" | "low";
  reported_date: string;
};

export type ChatbotResponse = {
  verdict: string;
  advisory_en: string;
  next_action: string;
  response_regional: string;
};
