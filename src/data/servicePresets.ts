import { PaymentCategory, PaymentFrequency } from "@/types/payments";

export interface ServicePreset {
  id: string;
  name: string;
  amount: string;
  category: PaymentCategory;
  frequency: PaymentFrequency;
  iconKey: string;
  isTrial?: boolean;
  reminderTiming?: "Same day" | "1 day before" | "3 days before" | "7 days before";
}

export const servicePresets: ServicePreset[] = [
  {
    id: "netflix",
    name: "Netflix",
    amount: "19.99",
    category: "Subscription",
    frequency: "Monthly",
    iconKey: "play-circle",
    reminderTiming: "1 day before",
  },
  {
    id: "spotify",
    name: "Spotify",
    amount: "11.99",
    category: "Subscription",
    frequency: "Monthly",
    iconKey: "musical-notes",
    reminderTiming: "1 day before",
  },
  {
    id: "youtube-premium",
    name: "YouTube Premium",
    amount: "13.99",
    category: "Subscription",
    frequency: "Monthly",
    iconKey: "logo-youtube",
    reminderTiming: "1 day before",
  },
  {
    id: "disney-plus",
    name: "Disney+",
    amount: "13.99",
    category: "Subscription",
    frequency: "Monthly",
    iconKey: "tv",
    reminderTiming: "1 day before",
  },
  {
    id: "amazon-prime",
    name: "Amazon Prime",
    amount: "14.99",
    category: "Subscription",
    frequency: "Monthly",
    iconKey: "cube",
    reminderTiming: "3 days before",
  },
  {
    id: "icloud",
    name: "iCloud+",
    amount: "9.99",
    category: "Subscription",
    frequency: "Monthly",
    iconKey: "cloud",
    reminderTiming: "1 day before",
  },
  {
    id: "google-one",
    name: "Google One",
    amount: "9.99",
    category: "Subscription",
    frequency: "Monthly",
    iconKey: "logo-google",
    reminderTiming: "1 day before",
  },
  {
    id: "gym",
    name: "Gym Membership",
    amount: "49.00",
    category: "Membership",
    frequency: "Monthly",
    iconKey: "barbell",
    reminderTiming: "3 days before",
  },
  {
    id: "rent",
    name: "Rent",
    amount: "1500",
    category: "Rent",
    frequency: "Monthly",
    iconKey: "home",
    reminderTiming: "3 days before",
  },
  {
    id: "internet",
    name: "Internet",
    amount: "79",
    category: "Utility",
    frequency: "Monthly",
    iconKey: "wifi",
    reminderTiming: "3 days before",
  },
  {
    id: "phone",
    name: "Phone",
    amount: "65",
    category: "Bill",
    frequency: "Monthly",
    iconKey: "phone-portrait",
    reminderTiming: "3 days before",
  },
  {
    id: "insurance",
    name: "Insurance",
    amount: "120",
    category: "Insurance",
    frequency: "Monthly",
    iconKey: "shield-checkmark",
    reminderTiming: "3 days before",
  },
  {
    id: "utilities",
    name: "Utilities",
    amount: "140",
    category: "Utility",
    frequency: "Monthly",
    iconKey: "flash",
    reminderTiming: "3 days before",
  },
  {
    id: "trial",
    name: "Free Trial",
    amount: "14.99",
    category: "Subscription",
    frequency: "Monthly",
    iconKey: "gift",
    isTrial: true,
    reminderTiming: "3 days before",
  },
];
