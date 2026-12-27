import React, { createContext, useContext, useState } from 'react';

export type AppLanguage = 'en' | 'hi';

type Dictionary = {
  dashboard: string;
  newInspection: string;
  aiAssistant: string;
  history: string;
  reports: string;
  expertReview: string;
  settings: string;
  helpSupport: string;
  logout: string;
  searchPlaceholder: string;
  heroEyebrow: string;
  heroTitle: string;
  heroDesc: string;
  heroCta: string;
  heroSecondary: string;
  kpiTotal: string;
  kpiCompleted: string;
  kpiPending: string;
  kpiRetakes: string;
  quickActions: string;
  startInspection: string;
  startInspectionDesc: string;
  uploadEvidence: string;
  uploadEvidenceDesc: string;
  voiceAssistant: string;
  voiceAssistantDesc: string;
  viewReports: string;
  viewReportsDesc: string;
  recentInspections: string;
  recentSubtitle: string;
  viewAll: string;
  activityTitle: string;
  activitySubtitle: string;
  pendingPanelTitle: string;
  pendingPanelSubtitle: string;
  reviewNow: string;
  viewDetails: string;
  demoBanner: string;
};

const dictionaries: Record<AppLanguage, Dictionary> = {
  en: {
    dashboard: 'Dashboard',
    newInspection: 'New Inspection',
    aiAssistant: 'AI Assistant',
    history: 'Inspection History',
    reports: 'Reports',
    expertReview: 'Expert Review',
    settings: 'Settings',
    helpSupport: 'Help & Support',
    logout: 'Logout',
    searchPlaceholder: 'Search inspection ID, vehicle, or worker...',
    heroEyebrow: 'EY Techathon 7.0 · Field Copilot',
    heroTitle: 'AI-Powered Vehicle Inspection',
    heroDesc:
      'Capture evidence, identify visual anomalies and generate review-ready inspection reports.',
    heroCta: 'Start New Inspection',
    heroSecondary: 'Upload Evidence',
    kpiTotal: 'Total Inspections',
    kpiCompleted: 'Completed Inspections',
    kpiPending: 'Pending Reviews',
    kpiRetakes: 'Retakes Required',
    quickActions: 'Quick Actions',
    startInspection: 'Start Inspection',
    startInspectionDesc: 'Begin guided checklist',
    uploadEvidence: 'Upload Evidence',
    uploadEvidenceDesc: 'Select part & ROI frame',
    voiceAssistant: 'Voice Assistant',
    voiceAssistantDesc: 'EN / HI / Hinglish help',
    viewReports: 'View Reports',
    viewReportsDesc: 'Export printable PDF',
    recentInspections: 'Recent Inspections',
    recentSubtitle: 'Latest two-wheeler inspection records from your service hub',
    viewAll: 'View All',
    activityTitle: 'Inspection Activity',
    activitySubtitle: 'Last 7 days across completed, review, and retake queues',
    pendingPanelTitle: 'Pending Review',
    pendingPanelSubtitle: 'Unconfirmed AI observations awaiting human sign-off',
    reviewNow: 'Review',
    viewDetails: 'View Details',
    demoBanner: 'Demonstration Mode · Showing sample inspection records',
  },
  hi: {
    dashboard: 'डैशबोर्ड',
    newInspection: 'नया निरीक्षण',
    aiAssistant: 'एआई सहायक',
    history: 'निरीक्षण इतिहास',
    reports: 'रिपोर्ट्स',
    expertReview: 'विशेषज्ञ समीक्षा',
    settings: 'सेटिंग्स',
    helpSupport: 'सहायता',
    logout: 'लॉग आउट',
    searchPlaceholder: 'निरीक्षण आईडी, वाहन या कर्मचारी खोजें...',
    heroEyebrow: 'EY Techathon 7.0 · फील्ड कोपायलट',
    heroTitle: 'एआई-संचालित वाहन निरीक्षण',
    heroDesc:
      'साक्ष्य कैप्चर करें, दृश्य असामान्यताओं की पहचान करें और समीक्षा-तैयार रिपोर्ट बनाएं।',
    heroCta: 'नया निरीक्षण शुरू करें',
    heroSecondary: 'साक्ष्य अपलोड करें',
    kpiTotal: 'कुल निरीक्षण',
    kpiCompleted: 'पूर्ण निरीक्षण',
    kpiPending: 'लंबित समीक्षाएं',
    kpiRetakes: 'पुनः फोटो आवश्यक',
    quickActions: 'त्वरित कार्य',
    startInspection: 'निरीक्षण शुरू करें',
    startInspectionDesc: 'चेकलिस्ट शुरू करें',
    uploadEvidence: 'साक्ष्य अपलोड करें',
    uploadEvidenceDesc: 'भाग और ROI चुनें',
    voiceAssistant: 'वॉयस सहायक',
    voiceAssistantDesc: 'EN / HI / Hinglish',
    viewReports: 'रिपोर्ट देखें',
    viewReportsDesc: 'प्रिंट योग्य PDF',
    recentInspections: 'हाल के निरीक्षण',
    recentSubtitle: 'आपके सर्विस हब के नवीनतम दो-पहिया निरीक्षण रिकॉर्ड',
    viewAll: 'सभी देखें',
    activityTitle: 'निरीक्षण गतिविधि',
    activitySubtitle: 'पिछले 7 दिनों की पूर्ण, समीक्षा और पुनः कैप्चर स्थिति',
    pendingPanelTitle: 'लंबित समीक्षा',
    pendingPanelSubtitle: 'मानव समीक्षा हेतु अपुष्ट एआई अवलोकन',
    reviewNow: 'समीक्षा करें',
    viewDetails: 'विवरण देखें',
    demoBanner: 'डेमो मोड · नमूना निरीक्षण डेटा दिखाया जा रहा है',
  },
};

interface LanguageContextValue {
  language: AppLanguage;
  setLanguage: (lang: AppLanguage) => void;
  t: Dictionary;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguage] = useState<AppLanguage>('en');

  return (
    <LanguageContext.Provider
      value={{
        language,
        setLanguage,
        t: dictionaries[language],
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
};

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error('useLanguage must be used inside LanguageProvider');
  }
  return ctx;
}
