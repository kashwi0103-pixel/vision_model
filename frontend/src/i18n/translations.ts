export type AppLanguage = 'en' | 'hi';

export interface Translations {
  // Brand & common
  appTitle: string;
  brandSubtext: string;
  backToDashboard: string;
  loading: string;
  close: string;

  // Navigation & layout shell
  workspaceSection: string;
  systemSection: string;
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
  searchInspectionsAria: string;
  selectLanguageAria: string;
  openMenuAria: string;
  closeNavAria: string;
  collapseSidebarAria: string;
  expandSidebarAria: string;
  notifications: string;
  notificationsAria: string;

  // Hero & Dashboard
  heroEyebrow: string;
  heroTitle: string;
  heroDesc: string;
  heroCta: string;
  heroSecondary: string;
  heroImgAlt: string;
  kpiSectionAria: string;
  noPending: string;
  kpiTotal: string;
  kpiTotalMeta: string;
  kpiCompleted: string;
  kpiCompletedMeta: string;
  kpiPending: string;
  kpiPendingMeta: string;
  kpiRetakes: string;
  kpiRetakesMeta: string;
  quickActions: string;
  startInspection: string;
  startInspectionDesc: string;
  uploadEvidence: string;
  uploadEvidenceDesc: string;
  voiceAssistant: string;
  voiceAssistantDesc: string;
  viewReports: string;
  viewReportsDesc: string;
  activityTitle: string;
  activitySubtitle: string;
  legendCompleted: string;
  legendPendingReview: string;
  legendRetakes: string;
  pendingPanelTitle: string;
  pendingPanelSubtitle: string;
  reviewNow: string;
  aiReviewWarning: string;
  recentInspections: string;
  recentSubtitle: string;
  viewAll: string;
  viewDetails: string;
  noMatchingInspections: string;
  noMatchingInspectionsDesc: (query: string) => string;
  tableVehicle: string;
  tableInspectionId: string;
  tableDateTime: string;
  tableWorker: string;
  tableStatus: string;
  tableAction: string;

  // Record & review status badges
  statusCompleted: string;
  statusReviewRequired: string;
  statusNeedsRecapture: string;
  statusDraft: string;
  statusLowRefCoverage: string;
  statusNoCandidate: string;
  statusInsufficientRef: string;

  // Splash page
  splashSubtitle: string;
  splashTagline: string;
  skipIntro: string;

  // Auth pages
  authBadgePlatform: string;
  authBadgeOnboarding: string;
  authCardTitle: string;
  authCardDesc: string;
  authSignupCardTitle: string;
  authSignupCardDesc: string;
  authHeadlineLine1: string;
  authHeadlineLine2: string;
  authLoginDesc: string;
  authSignupDesc: string;
  authFeatureCapture: string;
  authFeatureVoice: string;
  authTechImgAlt: string;
  authWelcomeBack: string;
  authResetPassword: string;
  authResetDesc: string;
  authSignInDesc: string;
  authWorkEmail: string;
  authPassword: string;
  authConfirmPassword: string;
  authFullName: string;
  authWorkspaceRole: string;
  authRoleInspector: string;
  authRoleReviewer: string;
  authRoleSupervisor: string;
  authRememberMe: string;
  authForgotPassword: string;
  authLogIn: string;
  authOrQuickAccess: string;
  authQuickSignIn: string;
  authSendResetLink: string;
  authBackToSignIn: string;
  authResetSentPrefix: string;
  authResetSentSuffix: string;
  authNoAccount: string;
  authCreateAccount: string;
  authAlreadyRegistered: string;
  authSignIn: string;
  authEmailPlaceholder: string;
  authPasswordPlaceholder: string;
  authNamePlaceholder: string;
  authMinCharsPlaceholder: string;
  authReenterPasswordPlaceholder: string;
  authShowPassword: string;
  authHidePassword: string;
  authTermsText: string;
  authFooterNote: string;
  authSignupSubtitle: string;
  authErrEmail: string;
  authErrResetEmail: string;
  authErrPassword: string;
  authErrPassword8: string;
  authErrPasswordMatch: string;
  authErrName: string;
  authErrTerms: string;
  toastSignedIn: string;
  toastQuickSignedIn: string;
  toastResetSent: string;
  toastAccountCreated: string;

  // Inspection Page
  inspEyebrow: string;
  inspTitle: string;
  workerOnline: string;
  workerReconnect: string;
  progressAria: string;
  step1Label: string;
  step2Label: string;
  step3Label: string;
  step3ReviewLabel: string;
  stepOf: (current: number, total: number) => string;
  step1Heading: string;
  step1Legend: string;
  step1AuthorizedPrefix: string;
  localReviewHint: string;
  step1NoPackInfo: string;
  step1PhotoSelectedAlt: string;
  step1UploadedPhoto: string;
  step1SampleLoaded: string;
  step1PhotoReady: string;
  step1Remove: string;
  step1UploadPhoto: string;
  step1ChangePhoto: string;
  step1LoadSample: string;
  step1ContinueToRegion: string;
  step2Heading: string;
  sampleBadge: string;
  inspEvidenceAlt: string;
  step2SampleHint: string;
  step2DragHint: string;
  back: string;
  fullImage: string;
  continueToAnalysis: string;
  confirmRegion: string;
  step3Heading: string;
  step3ReviewHeading: string;
  step3AnalyzedAlt: string;
  step3SelectedPreviewAlt: string;
  step3Submitting: string;
  step3SamplePrompt: string;
  step3NoWorker: string;
  step3NoPack: string;
  step3Ready: string;
  step3KeepOpen: string;
  unconfirmedExpertReview: string;
  referencesLabel: string;
  evidencePrefix: string;
  startOver: string;
  analyzing: string;
  analyzeSample: string;
  saveAndAnalyze: string;
  openSavedInspection: string;
  inspFooterNote: string;
  errFileTypeOrSize: string;
  errFileOpen: string;
  errImageLoad: string;
  errImageTooLarge: string;
  errUploadFailed: string;
  errUnexpectedMode: string;
  errAnalysisFailed: string;
  errWorkerTimeout: string;
  errJobUnavailable: string;
  errWorkerUnreachable: string;

  // Records Page (History / Reports / Expert Review / Voice Notes)
  recordsTitleReports: string;
  recordsTitleReview: string;
  recordsTitleAssistant: string;
  recordsTitleHistory: string;
  recordsSubtitle: string;
  recordsRefreshError: string;
  recordsCountLabel: (count: number) => string;
  refreshRecordsAria: string;
  recordsSearchPlaceholder: string;
  filterRecordsAria: string;
  filterAll: string;
  filterPending: string;
  filterReviewed: string;
  filterSample: string;
  filterReal: string;
  recordsReviewedTag: string;
  recordsLoading: string;
  recordsChooseSaved: string;
  recordsEmptyTitle: string;
  recordsEmptyDesc: string;
  recordsSampleTag: string;
  recordsLocalEvidenceTag: string;
  recordsInspectionSuffix: string;
  printSavePdf: string;
  savedEvidenceAlt: string;
  imageUnavailablePrintDisabled: string;
  showCandidateBoxes: string;
  visibilityLabel: string;
  visualFindingsLabel: string;
  noLocalizedFinding: string;
  unconfirmedPrefix: string;
  jobLabel: string;
  noReferenceBank: string;
  reportDisclaimer: string;
  tabReport: string;
  tabReview: string;
  tabNotes: string;
  addReviewHeading: string;
  addFieldNoteHeading: string;
  addReviewDesc: string;
  addFieldNoteDesc: string;
  yourNameLabel: string;
  reviewDecisionLabel: string;
  decisionFollowUp: string;
  decisionRetake: string;
  decisionReviewed: string;
  discard: string;
  stopRecording: string;
  recordVoiceNote: string;
  observationsAria: string;
  reviewPlaceholder: string;
  notePlaceholder: string;
  saveReview: string;
  saveNote: string;
  notesHistoryHeading: string;
  noNotesRecorded: string;
  fieldNoteLabel: string;
  localAudioAttachment: string;
  msgShorterRecording: string;
  msgMicUnavailable: string;
  msgSavedLocally: string;
  msgCouldNotSave: string;

  // Settings & Help pages
  settingsTitle: string;
  settingsDescription: string;
  settingsSectionStatus: string;
  settingsLanguageLabel: string;
  settingsLanguageDesc: string;
  settingsLangEnglish: string;
  settingsLangHindi: string;
  settingsItem1: string;
  settingsItem2: string;
  settingsItem3: string;
  helpTitle: string;
  helpDescription: string;
  helpSectionGuide: string;
  helpItem1: string;
  helpItem2: string;
  helpItem3: string;
  workspaceBadge: string;
}

export const translations: Record<AppLanguage, Translations> = {
  en: {
    appTitle: 'AutoCheck Pro — AI Vehicle Inspection Copilot',
    brandSubtext: 'Field Service Copilot',
    backToDashboard: 'Back to Dashboard',
    loading: 'Loading…',
    close: 'Close',

    workspaceSection: 'Workspace',
    systemSection: 'System',
    dashboard: 'Dashboard',
    newInspection: 'New Inspection',
    aiAssistant: 'Field Notes',
    history: 'Inspection History',
    reports: 'Reports',
    expertReview: 'Expert Review',
    settings: 'Settings',
    helpSupport: 'Help & Support',
    logout: 'Logout',
    searchPlaceholder: 'Search ID, part, model or inspector…',
    searchInspectionsAria: 'Search inspections',
    selectLanguageAria: 'Select language',
    openMenuAria: 'Open navigation menu',
    closeNavAria: 'Close navigation',
    collapseSidebarAria: 'Collapse sidebar',
    expandSidebarAria: 'Expand sidebar',
    notifications: 'Notifications',
    notificationsAria: 'Notifications',

    heroEyebrow: 'Field Service Copilot',
    heroTitle: 'AI-Powered Vehicle Inspection',
    heroDesc:
      'Capture evidence, identify visual anomalies and generate review-ready inspection reports.',
    heroCta: 'Start New Inspection',
    heroSecondary: 'Upload Evidence',
    heroImgAlt: 'Modern white and charcoal electric scooter with orange accent trim',
    kpiSectionAria: 'Inspection summary metrics',
    noPending: 'No inspections awaiting review.',
    kpiTotal: 'Total Inspections',
    kpiTotalMeta: 'All saved inspections',
    kpiCompleted: 'Completed Inspections',
    kpiCompletedMeta: 'Reviewed by a person',
    kpiPending: 'Pending Reviews',
    kpiPendingMeta: 'Awaiting human review',
    kpiRetakes: 'Retakes Required',
    kpiRetakesMeta: 'Requested by reviewer',
    quickActions: 'Quick Actions',
    startInspection: 'Start Inspection',
    startInspectionDesc: 'Begin guided checklist',
    uploadEvidence: 'Upload Evidence',
    uploadEvidenceDesc: 'Select part & ROI frame',
    voiceAssistant: 'Voice & Field Notes',
    voiceAssistantDesc: 'Attach audio or text',
    viewReports: 'View Reports',
    viewReportsDesc: 'Export printable PDF',
    activityTitle: 'Inspection Activity',
    activitySubtitle: 'Last 7 days across completed, review, and retake queues',
    legendCompleted: 'Completed',
    legendPendingReview: 'Pending Review',
    legendRetakes: 'Retakes',
    pendingPanelTitle: 'Pending Review',
    pendingPanelSubtitle: 'Unconfirmed AI observations awaiting human sign-off',
    reviewNow: 'Review',
    aiReviewWarning: 'AI observations require human review before any decision.',
    recentInspections: 'Recent Inspections',
    recentSubtitle: 'Latest two-wheeler inspection records from your service hub',
    viewAll: 'View All',
    viewDetails: 'View Details',
    noMatchingInspections: 'No matching inspections',
    noMatchingInspectionsDesc: (q) =>
      `No records match "${q}". Try searching by ID, model, or worker name.`,
    tableVehicle: 'Part / model',
    tableInspectionId: 'Inspection ID',
    tableDateTime: 'Date & Time',
    tableWorker: 'Inspector',
    tableStatus: 'Status',
    tableAction: 'Action',

    statusCompleted: 'Completed',
    statusReviewRequired: 'Review Required',
    statusNeedsRecapture: 'Needs Recapture',
    statusDraft: 'Draft',
    statusLowRefCoverage: 'Low Ref Coverage',
    statusNoCandidate: 'No Candidate in Captured Region',
    statusInsufficientRef: 'Insufficient Reference Coverage',

    splashSubtitle: 'AI-Powered Vehicle Inspection & Field Service Copilot',
    splashTagline: 'AutoCheck Pro · AI for Every Worker',
    skipIntro: 'Skip intro →',

    authBadgePlatform: 'AI Inspection Platform',
    authBadgeOnboarding: 'Field Worker Onboarding',
    authCardTitle: 'Evidence-First AI Workflow',
    authCardDesc: 'Photo evidence · Human review',
    authSignupCardTitle: 'Built for Every Field Worker',
    authSignupCardDesc: 'Clear guided capture checklists & multilingual support',
    authHeadlineLine1: 'Smarter Inspections.',
    authHeadlineLine2: 'Better Decisions.',
    authLoginDesc:
      'AutoCheck Pro helps field workers capture clean vehicle evidence, highlight unconfirmed visual anomalies, and prepare review-ready service reports faster.',
    authSignupDesc:
      'Set up your inspector profile to access guided evidence capture, region selection, and review-ready report generation.',
    authFeatureCapture: 'Guided Part Capture',
    authFeatureVoice: 'Voice & field notes',
    authTechImgAlt: 'Field technician inspecting a modern electric scooter with a digital tablet',
    authWelcomeBack: 'Welcome Back',
    authResetPassword: 'Reset Password',
    authResetDesc: 'Enter your email address to receive a password reset link.',
    authSignInDesc: 'Use your local account or open the shared demo. Anyone using Quick Inspector can see demo photos and notes.',
    authWorkEmail: 'Work Email',
    authPassword: 'Password',
    authConfirmPassword: 'Confirm Password',
    authFullName: 'Full Name',
    authWorkspaceRole: 'Workspace Role',
    authRoleInspector: 'Field Inspector',
    authRoleReviewer: 'Expert Reviewer',
    authRoleSupervisor: 'Hub Supervisor',
    authRememberMe: 'Remember me',
    authForgotPassword: 'Forgot password?',
    authLogIn: 'Log In',
    authOrQuickAccess: 'or quick access',
    authQuickSignIn: 'Quick Inspector Sign In',
    authSendResetLink: 'Send Reset Link',
    authBackToSignIn: 'Back to Sign In',
    authResetSentPrefix: 'Password reset instructions prepared for',
    authResetSentSuffix: 'Check your inbox or contact your hub supervisor.',
    authNoAccount: "Don't have an account?",
    authCreateAccount: 'Create Account',
    authAlreadyRegistered: 'Already registered?',
    authSignIn: 'Sign In',
    authEmailPlaceholder: 'name@company.com',
    authPasswordPlaceholder: 'Enter your password',
    authNamePlaceholder: 'e.g. Priya Verma',
    authMinCharsPlaceholder: 'Minimum 8 characters',
    authReenterPasswordPlaceholder: 'Re-enter password',
    authShowPassword: 'Show password',
    authHidePassword: 'Hide password',
    authTermsText:
      'I agree to the workspace guidelines and confirm I am authorized to inspect assigned vehicles.',
    authFooterNote:
      'Authorized vehicle inspection workspace. All AI observations require human review.',
    authSignupSubtitle: 'Your inspections stay in this account on this computer. Email recovery is unavailable.',
    authErrEmail: 'Please enter a valid work email address.',
    authErrResetEmail: 'Enter your registered email address to reset your password.',
    authErrPassword: 'Password must be at least 6 characters.',
    authErrPassword8: 'Use at least 8 characters.',
    authErrPasswordMatch: 'Passwords do not match.',
    authErrName: 'Please enter your full name.',
    authErrTerms: 'Please accept the workspace guidelines to continue.',
    toastSignedIn: 'Signed in successfully.',
    toastQuickSignedIn: 'Shared demo opened.',
    toastResetSent: 'Password reset request submitted.',
    toastAccountCreated: 'Account created. Welcome to AutoCheck Pro!',

    inspEyebrow: 'Inspection workspace',
    inspTitle: 'Inspect a vehicle part',
    workerOnline: 'Local worker online',
    workerReconnect: 'Reconnect local worker',
    progressAria: 'Inspection progress',
    step1Label: 'Select part',
    step2Label: 'Confirm region',
    step3Label: 'Run analysis',
    step3ReviewLabel: 'Review evidence',
    stepOf: (current, total) => `Step ${current} of ${total}`,
    step1Heading: 'Select part & upload photo',
    step1Legend: 'Which part are you inspecting?',
    localReviewHint: 'Upload an authorized two-wheeler photo. The model suggests three areas to check, even on healthy surfaces. A person must confirm any damage.',
    step1AuthorizedPrefix: 'Use only authorized photos of',
    step1NoPackInfo:
      'No approved task pack loaded. You can preview your own photo or try the sample test image.',
    step1PhotoSelectedAlt: 'Selected inspection photo',
    step1UploadedPhoto: 'Uploaded photo',
    step1SampleLoaded: 'Sample test image loaded',
    step1PhotoReady: 'Photo ready for region selection',
    step1Remove: 'Remove',
    step1UploadPhoto: 'Upload photo',
    step1ChangePhoto: 'Change photo',
    step1LoadSample: 'Load sample',
    step1ContinueToRegion: 'Continue to region',
    step2Heading: 'Confirm region',
    sampleBadge: 'Test image · Local AI',
    inspEvidenceAlt: 'Inspection evidence',
    step2SampleHint: 'Fixed test region selected for this sample image.',
    step2DragHint: 'Drag on the photo to outline the entire part. Drag again to redraw.',
    back: 'Back',
    fullImage: 'Full image',
    continueToAnalysis: 'Continue to analysis',
    confirmRegion: 'Confirm region',
    step3Heading: 'Run analysis',
    step3ReviewHeading: 'Review evidence',
    step3AnalyzedAlt: 'Analyzed inspection evidence',
    step3SelectedPreviewAlt: 'Selected region preview',
    step3Submitting: 'Submitting image…',
    step3SamplePrompt: 'Run visual inspection models on the sample test image.',
    step3NoWorker: 'Start the local worker and reconnect.',
    step3NoPack:
      'Photo analysis requires an approved task pack. Go back and choose Load sample to run a test.',
    step3Ready: 'Ready for local processing.',
    step3KeepOpen: 'Keep this page open. Loading the models can take several minutes.',
    unconfirmedExpertReview: 'Unconfirmed · Expert review',
    referencesLabel: 'References',
    evidencePrefix: 'Evidence',
    startOver: 'Start over',
    analyzing: 'Analyzing…',
    analyzeSample: 'Analyze sample',
    saveAndAnalyze: 'Save & analyze',
    openSavedInspection: 'Open saved inspection',
    inspFooterNote:
      'Submitted evidence and results are saved on this device. Use authorized photos only. All findings require human review.',
    errFileTypeOrSize: 'Choose a PNG or JPEG up to 10 MB.',
    errFileOpen: 'Could not open this file.',
    errImageLoad: 'Image could not be loaded.',
    errImageTooLarge: 'Image exceeds 20 megapixels.',
    errUploadFailed: 'Upload failed.',
    errUnexpectedMode: 'Unexpected analysis mode.',
    errAnalysisFailed: 'Analysis failed.',
    errWorkerTimeout: 'Timed out waiting for the worker.',
    errJobUnavailable: 'Job unavailable. Check the local worker.',
    errWorkerUnreachable: 'Unable to reach the local worker.',

    recordsTitleReports: 'Inspection reports',
    recordsTitleReview: 'Expert review',
    recordsTitleAssistant: 'Voice & field notes',
    recordsTitleHistory: 'Inspection history',
    recordsSubtitle: 'Saved vehicle inspection records from this device.',
    recordsRefreshError: 'Unable to refresh records. Start the local worker and try again.',
    recordsCountLabel: (count) => `Inspections (${count})`,
    refreshRecordsAria: 'Refresh records',
    recordsSearchPlaceholder: 'Search ID, part or status',
    filterRecordsAria: 'Filter inspections',
    filterAll: 'All records',
    filterPending: 'Awaiting review',
    filterReviewed: 'Reviewed',
    filterSample: 'Test images only',
    filterReal: 'Vehicle photos only',
    recordsReviewedTag: 'Reviewed',
    recordsLoading: 'Loading…',
    recordsChooseSaved: 'Choose a saved inspection',
    recordsEmptyTitle: 'No matching inspections',
    recordsEmptyDesc: 'Complete an inspection from New Inspection to view records here.',
    recordsSampleTag: 'Test image · Local AI',
    recordsLocalEvidenceTag: 'Saved evidence',
    recordsInspectionSuffix: 'inspection',
    printSavePdf: 'Print / Save PDF',
    savedEvidenceAlt: 'Saved inspection evidence',
    imageUnavailablePrintDisabled: 'Image unavailable. Print disabled.',
    showCandidateBoxes: 'Show candidate boxes',
    visibilityLabel: 'Visibility',
    visualFindingsLabel: 'Visual findings',
    noLocalizedFinding: 'No localized finding. Follow the requested action above.',
    unconfirmedPrefix: 'Unconfirmed',
    jobLabel: 'Job',
    noReferenceBank: 'No reference bank',
    reportDisclaimer:
      'Observations require human review. This report provides no safety or repair clearance.',
    tabReport: 'Report',
    tabReview: 'Review',
    tabNotes: 'Notes',
    addReviewHeading: 'Add a review',
    addFieldNoteHeading: 'Add a field note',
    addReviewDesc: 'Record your assessment separately from the AI model observation.',
    addFieldNoteDesc:
      'Record up to 60 seconds or type in your preferred language. Audio stays on this device.',
    yourNameLabel: 'Your name',
    reviewDecisionLabel: 'Review decision',
    decisionFollowUp: 'Follow up',
    decisionRetake: 'Request a retake',
    decisionReviewed: 'Mark reviewed',
    discard: 'Discard',
    stopRecording: 'Stop recording',
    recordVoiceNote: 'Record voice note',
    observationsAria: 'Observations',
    reviewPlaceholder: 'What did you observe? What should happen next?',
    notePlaceholder: 'Add context about the photo or recording…',
    saveReview: 'Save review',
    saveNote: 'Save note',
    notesHistoryHeading: 'Notes & review history',
    noNotesRecorded: 'No notes or reviews recorded.',
    fieldNoteLabel: 'Field note',
    localAudioAttachment: 'Audio attachment',
    msgShorterRecording: 'Try a shorter recording.',
    msgMicUnavailable: 'Microphone unavailable. You can type your note below.',
    msgSavedLocally: 'Saved. The original model result is unchanged.',
    msgCouldNotSave: 'Could not save. Check the local worker and recording format.',

    settingsTitle: 'Workspace Settings',
    settingsDescription: 'Choose your display language and check the local inspection service.',
    settingsSectionStatus: 'Local inspection service',
    settingsLanguageLabel: 'Display Language',
    settingsLanguageDesc: 'Switch the entire application between English and Hindi.',
    settingsLangEnglish: 'English',
    settingsLangHindi: 'हिन्दी (Hindi)',
    settingsItem1: 'Select a side panel or front mudguard for inspection.',
    settingsItem2: 'One photo runs at a time. Each analysis suggests three areas for review.',
    settingsItem3: 'Photos and notes are stored locally. Quick Inspector uses a shared demo archive.',
    helpTitle: 'Help & Support',
    helpDescription:
      'Field capture guidelines, region framing instructions, and troubleshooting resources for two-wheeler inspections.',
    helpSectionGuide: 'Quick Reference Guides',
    helpItem1: 'Use an in-focus JPEG or PNG up to 10 MiB and 20 MP. Avoid glare and keep the whole part visible.',
    helpItem2: 'Drag over the panel or use Full image. Confirm a region at least 32 pixels on each side, then select Save & analyze.',
    helpItem3: 'Inspect all three suggestions, including on clean panels. Open Field Notes to record observations or Expert Review to request another photo. Print the saved report from Reports.',
    workspaceBadge: 'Active Workspace',
  },

  hi: {
    appTitle: 'AutoCheck Pro — एआई वाहन निरीक्षण कोपायलट',
    brandSubtext: 'फील्ड सर्विस कोपायलट',
    backToDashboard: 'डैशबोर्ड पर वापस जाएं',
    loading: 'लोड हो रहा है…',
    close: 'बंद करें',

    workspaceSection: 'कार्यक्षेत्र',
    systemSection: 'सिस्टम',
    dashboard: 'डैशबोर्ड',
    newInspection: 'नया निरीक्षण',
    aiAssistant: 'फील्ड नोट्स',
    history: 'निरीक्षण इतिहास',
    reports: 'रिपोर्ट्स',
    expertReview: 'विशेषज्ञ समीक्षा',
    settings: 'सेटिंग्स',
    helpSupport: 'सहायता और समर्थन',
    logout: 'लॉग आउट',
    searchPlaceholder: 'आईडी, भाग, मॉडल या निरीक्षक खोजें…',
    searchInspectionsAria: 'निरीक्षण खोजें',
    selectLanguageAria: 'भाषा चुनें',
    openMenuAria: 'नेविगेशन मेनू खोलें',
    closeNavAria: 'नेविगेशन बंद करें',
    collapseSidebarAria: 'साइडबार छोटा करें',
    expandSidebarAria: 'साइडबार बड़ा करें',
    notifications: 'सूचनाएं',
    notificationsAria: 'सूचनाएं',

    heroEyebrow: 'फील्ड सर्विस कोपायलट',
    heroTitle: 'एआई-संचालित वाहन निरीक्षण',
    heroDesc:
      'साक्ष्य कैप्चर करें, दृश्य असामान्यताओं की पहचान करें और समीक्षा के लिए तैयार निरीक्षण रिपोर्ट बनाएं।',
    heroCta: 'नया निरीक्षण शुरू करें',
    heroSecondary: 'साक्ष्य अपलोड करें',
    heroImgAlt: 'नारंगी एक्सेंट वाला आधुनिक सफेद और चारकोल इलेक्ट्रिक स्कूटर',
    kpiSectionAria: 'निरीक्षण सारांश आंकड़े',
    noPending: 'कोई समीक्षा लंबित नहीं है।',
    kpiTotal: 'कुल निरीक्षण',
    kpiTotalMeta: 'सभी सहेजे गए निरीक्षण',
    kpiCompleted: 'पूर्ण निरीक्षण',
    kpiCompletedMeta: 'समीक्षा पूरी हुई',
    kpiPending: 'लंबित समीक्षाएं',
    kpiPendingMeta: 'मानव समीक्षा की प्रतीक्षा में',
    kpiRetakes: 'पुनः फोटो आवश्यक',
    kpiRetakesMeta: 'समीक्षक का अनुरोध',
    quickActions: 'त्वरित कार्य',
    startInspection: 'निरीक्षण शुरू करें',
    startInspectionDesc: 'निर्देशित चेकलिस्ट शुरू करें',
    uploadEvidence: 'साक्ष्य अपलोड करें',
    uploadEvidenceDesc: 'भाग और क्षेत्र (ROI) चुनें',
    voiceAssistant: 'वॉयस और फील्ड नोट्स',
    voiceAssistantDesc: 'ऑडियो या टेक्स्ट जोड़ें',
    viewReports: 'रिपोर्ट देखें',
    viewReportsDesc: 'प्रिंट योग्य PDF निर्यात करें',
    activityTitle: 'निरीक्षण गतिविधि',
    activitySubtitle: 'पिछले 7 दिनों की पूर्ण, समीक्षा और पुनः फोटो स्थिति',
    legendCompleted: 'पूर्ण',
    legendPendingReview: 'लंबित समीक्षा',
    legendRetakes: 'पुनः फोटो',
    pendingPanelTitle: 'लंबित समीक्षा',
    pendingPanelSubtitle: 'मानव स्वीकृति हेतु अपुष्ट एआई अवलोकन',
    reviewNow: 'समीक्षा करें',
    aiReviewWarning: 'किसी भी निर्णय से पहले एआई अवलोकनों की मानव समीक्षा आवश्यक है।',
    recentInspections: 'हाल के निरीक्षण',
    recentSubtitle: 'आपके सर्विस हब के नवीनतम दो-पहिया निरीक्षण रिकॉर्ड',
    viewAll: 'सभी देखें',
    viewDetails: 'विवरण देखें',
    noMatchingInspections: 'कोई मेल खाने वाला निरीक्षण नहीं मिला',
    noMatchingInspectionsDesc: (q) =>
      `"${q}" से मेल खाने वाला कोई रिकॉर्ड नहीं मिला। आईडी, मॉडल या कर्मचारी के नाम से खोजें।`,
    tableVehicle: 'वाहन',
    tableInspectionId: 'निरीक्षण आईडी',
    tableDateTime: 'तिथि और समय',
    tableWorker: 'नियुक्त कर्मचारी',
    tableStatus: 'स्थिति',
    tableAction: 'कार्रवाई',

    statusCompleted: 'पूर्ण',
    statusReviewRequired: 'समीक्षा आवश्यक',
    statusNeedsRecapture: 'पुनः फोटो आवश्यक',
    statusDraft: 'ड्राफ्ट',
    statusLowRefCoverage: 'कम संदर्भ कवरेज',
    statusNoCandidate: 'कैप्चर क्षेत्र में कोई समस्या नहीं',
    statusInsufficientRef: 'अपर्याप्त संदर्भ कवरेज',

    splashSubtitle: 'एआई-संचालित वाहन निरीक्षण और फील्ड सर्विस कोपायलट',
    splashTagline: 'AutoCheck Pro · हर कर्मचारी के लिए एआई',
    skipIntro: 'परिचय छोड़ें →',

    authBadgePlatform: 'एआई निरीक्षण प्लेटफ़ॉर्म',
    authBadgeOnboarding: 'फील्ड कर्मचारी पंजीकरण',
    authCardTitle: 'साक्ष्य-प्रथम एआई कार्यप्रणाली',
    authCardDesc: 'फोटो साक्ष्य · मानव समीक्षा',
    authSignupCardTitle: 'हर फील्ड कर्मचारी के लिए निर्मित',
    authSignupCardDesc: 'सरल निर्देशित चेकलिस्ट और बहुभाषी सहायता',
    authHeadlineLine1: 'बेहतर निरीक्षण।',
    authHeadlineLine2: 'सही निर्णय।',
    authLoginDesc:
      'AutoCheck Pro फील्ड कर्मचारियों को स्पष्ट वाहन साक्ष्य कैप्चर करने, अपुष्ट दृश्य असामान्यताओं को चिन्हित करने और समीक्षा के लिए तैयार सेवा रिपोर्ट तेजी से बनाने में मदद करता है।',
    authSignupDesc:
      'निर्देशित साक्ष्य कैप्चर, क्षेत्र चयन और समीक्षा-तैयार रिपोर्ट बनाने के लिए अपनी निरीक्षक प्रोफ़ाइल सेट करें।',
    authFeatureCapture: 'निर्देशित भाग कैप्चर',
    authFeatureVoice: 'वॉयस और फील्ड नोट्स',
    authTechImgAlt: 'डिजिटल टैबलेट से आधुनिक इलेक्ट्रिक स्कूटर का निरीक्षण करते फील्ड तकनीशियन',
    authWelcomeBack: 'पुनः स्वागत है',
    authResetPassword: 'पासवर्ड रीसेट करें',
    authResetDesc: 'पासवर्ड रीसेट लिंक प्राप्त करने के लिए अपना ईमेल पता दर्ज करें।',
    authSignInDesc: 'अपने स्थानीय खाते से लॉग इन करें। क्विक इंस्पेक्टर के डेमो में सभी को डेमो फोटो और नोट्स दिखते हैं।',
    authWorkEmail: 'कार्य ईमेल',
    authPassword: 'पासवर्ड',
    authConfirmPassword: 'पासवर्ड की पुष्टि करें',
    authFullName: 'पूरा नाम',
    authWorkspaceRole: 'कार्यक्षेत्र भूमिका',
    authRoleInspector: 'फील्ड निरीक्षक',
    authRoleReviewer: 'विशेषज्ञ समीक्षक',
    authRoleSupervisor: 'हब पर्यवेक्षक',
    authRememberMe: 'मुझे याद रखें',
    authForgotPassword: 'पासवर्ड भूल गए?',
    authLogIn: 'लॉग इन करें',
    authOrQuickAccess: 'या त्वरित प्रवेश',
    authQuickSignIn: 'त्वरित निरीक्षक लॉग इन',
    authSendResetLink: 'रीसेट लिंक भेजें',
    authBackToSignIn: 'लॉग इन पर वापस जाएं',
    authResetSentPrefix: 'पासवर्ड रीसेट निर्देश तैयार कर दिए गए हैं:',
    authResetSentSuffix: 'अपना इनबॉक्स जांचें या अपने हब पर्यवेक्षक से संपर्क करें।',
    authNoAccount: 'खाता नहीं है?',
    authCreateAccount: 'खाता बनाएं',
    authAlreadyRegistered: 'पहले से पंजीकृत हैं?',
    authSignIn: 'लॉग इन करें',
    authEmailPlaceholder: 'name@company.com',
    authPasswordPlaceholder: 'अपना पासवर्ड दर्ज करें',
    authNamePlaceholder: 'उदा. प्रिया वर्मा',
    authMinCharsPlaceholder: 'न्यूनतम 8 अक्षर',
    authReenterPasswordPlaceholder: 'पासवर्ड दोबारा दर्ज करें',
    authShowPassword: 'पासवर्ड दिखाएं',
    authHidePassword: 'पासवर्ड छिपाएं',
    authTermsText:
      'मैं कार्यक्षेत्र दिशानिर्देशों से सहमत हूं और पुष्टि करता/करती हूं कि मैं नियुक्त वाहनों के निरीक्षण के लिए अधिकृत हूं।',
    authFooterNote:
      'अधिकृत वाहन निरीक्षण कार्यक्षेत्र। सभी एआई अवलोकनों की मानव समीक्षा आवश्यक है।',
    authSignupSubtitle: 'निरीक्षण इसी कंप्यूटर पर आपके खाते में रहेंगे। ईमेल से पासवर्ड रीसेट उपलब्ध नहीं है।',
    authErrEmail: 'कृपया एक वैध कार्य ईमेल पता दर्ज करें।',
    authErrResetEmail: 'पासवर्ड रीसेट करने के लिए अपना पंजीकृत ईमेल दर्ज करें।',
    authErrPassword: 'पासवर्ड कम से कम 6 अक्षरों का होना चाहिए।',
    authErrPassword8: 'कम से कम 8 अक्षरों का उपयोग करें।',
    authErrPasswordMatch: 'दोनों पासवर्ड मेल नहीं खाते।',
    authErrName: 'कृपया अपना पूरा नाम दर्ज करें।',
    authErrTerms: 'आगे बढ़ने के लिए कृपया कार्यक्षेत्र दिशानिर्देश स्वीकार करें।',
    toastSignedIn: 'सफलतापूर्वक लॉग इन हो गया।',
    toastQuickSignedIn: 'साझा डेमो खुल गया।',
    toastResetSent: 'पासवर्ड रीसेट अनुरोध भेजा गया।',
    toastAccountCreated: 'खाता बन गया। AutoCheck Pro में आपका स्वागत है!',

    inspEyebrow: 'निरीक्षण कार्यक्षेत्र',
    inspTitle: 'वाहन के भाग का निरीक्षण करें',
    workerOnline: 'स्थानीय वर्कर ऑनलाइन है',
    workerReconnect: 'स्थानीय वर्कर से फिर जुड़ें',
    progressAria: 'निरीक्षण प्रगति',
    step1Label: 'भाग चुनें',
    step2Label: 'क्षेत्र की पुष्टि करें',
    step3Label: 'विश्लेषण चलाएं',
    step3ReviewLabel: 'साक्ष्य की समीक्षा करें',
    stepOf: (current, total) => `चरण ${current} / ${total}`,
    step1Heading: 'भाग चुनें और फोटो अपलोड करें',
    step1Legend: 'आप किस भाग का निरीक्षण कर रहे हैं?',
    localReviewHint: 'दो पहिया वाहन की अधिकृत फ़ोटो अपलोड करें। मॉडल सही सतह पर भी जाँच के लिए तीन जगह दिखाता है। नुकसान की पुष्टि इंसान को करनी होगी।',
    step1AuthorizedPrefix: 'केवल इसके अधिकृत फोटो का उपयोग करें:',
    step1NoPackInfo:
      'कोई अनुमोदित टास्क पैक लोड नहीं है। आप अपना फोटो देख सकते हैं या नमूना परीक्षण छवि आज़मा सकते हैं।',
    step1PhotoSelectedAlt: 'चुनी गई निरीक्षण फोटो',
    step1UploadedPhoto: 'अपलोड की गई फोटो',
    step1SampleLoaded: 'नमूना परीक्षण छवि लोड की गई',
    step1PhotoReady: 'क्षेत्र चयन के लिए फोटो तैयार है',
    step1Remove: 'हटाएं',
    step1UploadPhoto: 'फोटो अपलोड करें',
    step1ChangePhoto: 'फोटो बदलें',
    step1LoadSample: 'नमूना लोड करें',
    step1ContinueToRegion: 'क्षेत्र चुनने के लिए आगे बढ़ें',
    step2Heading: 'क्षेत्र की पुष्टि करें',
    sampleBadge: 'परीक्षण छवि · स्थानीय एआई',
    inspEvidenceAlt: 'निरीक्षण साक्ष्य',
    step2SampleHint: 'इस नमूना छवि के लिए निश्चित परीक्षण क्षेत्र चुना गया है।',
    step2DragHint: 'पूरे भाग को घेरने के लिए फोटो पर ड्रैग करें। दोबारा बनाने के लिए फिर से ड्रैग करें।',
    back: 'पीछे',
    fullImage: 'पूरी छवि',
    continueToAnalysis: 'विश्लेषण पर जाएं',
    confirmRegion: 'क्षेत्र की पुष्टि करें',
    step3Heading: 'विश्लेषण चलाएं',
    step3ReviewHeading: 'साक्ष्य की समीक्षा करें',
    step3AnalyzedAlt: 'विश्लेषित निरीक्षण साक्ष्य',
    step3SelectedPreviewAlt: 'चुने गए क्षेत्र का पूर्वावलोकन',
    step3Submitting: 'छवि भेजी जा रही है…',
    step3SamplePrompt: 'नमूना परीक्षण छवि पर दृश्य निरीक्षण मॉडल चलाएं।',
    step3NoWorker: 'स्थानीय वर्कर शुरू करें और फिर से जुड़ें।',
    step3NoPack:
      'फोटो विश्लेषण के लिए अनुमोदित टास्क पैक आवश्यक है। परीक्षण के लिए पीछे जाएं और नमूना लोड करें चुनें।',
    step3Ready: 'स्थानीय प्रोसेसिंग के लिए तैयार है।',
    step3KeepOpen: 'इस पेज को खुला रखें। मॉडल लोड होने में कई मिनट लग सकते हैं।',
    unconfirmedExpertReview: 'अपुष्ट · विशेषज्ञ समीक्षा',
    referencesLabel: 'संदर्भ',
    evidencePrefix: 'साक्ष्य',
    startOver: 'फिर से शुरू करें',
    analyzing: 'विश्लेषण हो रहा है…',
    analyzeSample: 'नमूने का विश्लेषण करें',
    saveAndAnalyze: 'सहेजें और विश्लेषण करें',
    openSavedInspection: 'सहेजा गया निरीक्षण खोलें',
    inspFooterNote:
      'जमा किए गए साक्ष्य और परिणाम इस डिवाइस पर सहेजे जाते हैं। केवल अधिकृत फोटो का उपयोग करें। सभी निष्कर्षों के लिए मानव समीक्षा आवश्यक है।',
    errFileTypeOrSize: '10 MB तक की PNG या JPEG फ़ाइल चुनें।',
    errFileOpen: 'यह फ़ाइल खोली नहीं जा सकी।',
    errImageLoad: 'छवि लोड नहीं की जा सकी।',
    errImageTooLarge: 'छवि 20 मेगापिक्सल से अधिक है।',
    errUploadFailed: 'अपलोड विफल रहा।',
    errUnexpectedMode: 'अनपेक्षित विश्लेषण मोड।',
    errAnalysisFailed: 'विश्लेषण विफल रहा।',
    errWorkerTimeout: 'वर्कर की प्रतीक्षा का समय समाप्त हो गया।',
    errJobUnavailable: 'कार्य उपलब्ध नहीं है। स्थानीय वर्कर जांचें।',
    errWorkerUnreachable: 'स्थानीय वर्कर से संपर्क नहीं हो पा रहा है।',

    recordsTitleReports: 'निरीक्षण रिपोर्ट्स',
    recordsTitleReview: 'विशेषज्ञ समीक्षा',
    recordsTitleAssistant: 'वॉयस और फील्ड नोट्स',
    recordsTitleHistory: 'निरीक्षण इतिहास',
    recordsSubtitle: 'इस डिवाइस पर सहेजे गए वाहन निरीक्षण रिकॉर्ड।',
    recordsRefreshError: 'रिकॉर्ड रिफ्रेश नहीं हो सके। स्थानीय वर्कर शुरू करें और फिर प्रयास करें।',
    recordsCountLabel: (count) => `निरीक्षण (${count})`,
    refreshRecordsAria: 'रिकॉर्ड रिफ्रेश करें',
    recordsSearchPlaceholder: 'आईडी, भाग या स्थिति खोजें',
    filterRecordsAria: 'निरीक्षण फ़िल्टर करें',
    filterAll: 'सभी रिकॉर्ड',
    filterPending: 'समीक्षा लंबित',
    filterReviewed: 'समीक्षित',
    filterSample: 'केवल परीक्षण छवियां',
    filterReal: 'केवल वाहन फोटो',
    recordsReviewedTag: 'समीक्षित',
    recordsLoading: 'लोड हो रहा है…',
    recordsChooseSaved: 'सहेजा गया निरीक्षण चुनें',
    recordsEmptyTitle: 'कोई मेल खाने वाला निरीक्षण नहीं मिला',
    recordsEmptyDesc: 'यहाँ रिकॉर्ड देखने के लिए नया निरीक्षण से एक निरीक्षण पूरा करें।',
    recordsSampleTag: 'परीक्षण छवि · स्थानीय एआई',
    recordsLocalEvidenceTag: 'सहेजा गया साक्ष्य',
    recordsInspectionSuffix: 'निरीक्षण',
    printSavePdf: 'प्रिंट / PDF सहेजें',
    savedEvidenceAlt: 'सहेजा गया निरीक्षण साक्ष्य',
    imageUnavailablePrintDisabled: 'छवि उपलब्ध नहीं है। प्रिंट अक्षम है।',
    showCandidateBoxes: 'संभावित क्षेत्र बॉक्स दिखाएं',
    visibilityLabel: 'दृश्यता',
    visualFindingsLabel: 'दृश्य निष्कर्ष',
    noLocalizedFinding: 'कोई चिन्हित निष्कर्ष नहीं मिला। ऊपर दी गई कार्रवाई का पालन करें।',
    unconfirmedPrefix: 'अपुष्ट',
    jobLabel: 'कार्य',
    noReferenceBank: 'कोई संदर्भ बैंक नहीं',
    reportDisclaimer:
      'अवलोकनों के लिए मानव समीक्षा आवश्यक है। यह रिपोर्ट कोई सुरक्षा या मरम्मत स्वीकृति नहीं देती।',
    tabReport: 'रिपोर्ट',
    tabReview: 'समीक्षा',
    tabNotes: 'नोट्स',
    addReviewHeading: 'समीक्षा जोड़ें',
    addFieldNoteHeading: 'फील्ड नोट जोड़ें',
    addReviewDesc: 'एआई मॉडल के अवलोकन से अलग अपना मूल्यांकन दर्ज करें।',
    addFieldNoteDesc:
      '60 सेकंड तक रिकॉर्ड करें या अपनी पसंदीदा भाषा में लिखें। ऑडियो इसी डिवाइस पर रहता है।',
    yourNameLabel: 'आपका नाम',
    reviewDecisionLabel: 'समीक्षा निर्णय',
    decisionFollowUp: 'अनुवर्ती कार्रवाई',
    decisionRetake: 'पुनः फोटो का अनुरोध करें',
    decisionReviewed: 'समीक्षित चिन्हित करें',
    discard: 'हटाएं',
    stopRecording: 'रिकॉर्डिंग रोकें',
    recordVoiceNote: 'वॉयस नोट रिकॉर्ड करें',
    observationsAria: 'अवलोकन',
    reviewPlaceholder: 'आपने क्या देखा? आगे क्या किया जाना चाहिए?',
    notePlaceholder: 'फोटो या रिकॉर्डिंग के बारे में विवरण जोड़ें…',
    saveReview: 'समीक्षा सहेजें',
    saveNote: 'नोट सहेजें',
    notesHistoryHeading: 'नोट्स और समीक्षा इतिहास',
    noNotesRecorded: 'कोई नोट या समीक्षा दर्ज नहीं की गई है।',
    fieldNoteLabel: 'फील्ड नोट',
    localAudioAttachment: 'ऑडियो संलग्नक',
    msgShorterRecording: 'छोटी रिकॉर्डिंग का प्रयास करें।',
    msgMicUnavailable: 'माइक्रोफ़ोन उपलब्ध नहीं है। आप नीचे अपना नोट लिख सकते हैं।',
    msgSavedLocally: 'सहेजा गया। मूल मॉडल परिणाम अपरिवर्तित है।',
    msgCouldNotSave: 'सहेजा नहीं जा सका। स्थानीय वर्कर और रिकॉर्डिंग फ़ॉर्मेट जांचें।',

    settingsTitle: 'कार्यक्षेत्र सेटिंग्स',
    settingsDescription: 'इंटरफ़ेस की भाषा चुनें और स्थानीय निरीक्षण सेवा की स्थिति जाँचें।',
    settingsSectionStatus: 'स्थानीय निरीक्षण सेवा',
    settingsLanguageLabel: 'प्रदर्शन भाषा',
    settingsLanguageDesc: 'पूरे एप्लिकेशन को अंग्रेज़ी और हिन्दी के बीच बदलें।',
    settingsLangEnglish: 'English',
    settingsLangHindi: 'हिन्दी (Hindi)',
    settingsItem1: 'साइड पैनल या फ्रंट मडगार्ड चुनें।',
    settingsItem2: 'एक बार में एक फोटो की जाँच होती है। हर बार तीन स्थान सुझाए जाते हैं।',
    settingsItem3: 'फोटो और नोट्स इस कंप्यूटर पर रहते हैं। क्विक इंस्पेक्टर का डेमो सभी के लिए साझा है।',
    helpTitle: 'सहायता और समर्थन',
    helpDescription:
      'दो-पहिया निरीक्षणों के लिए फोटो लेने के दिशा-निर्देश, क्षेत्र चयन और समस्या निवारण संसाधन।',
    helpSectionGuide: 'त्वरित संदर्भ मार्गदर्शिका',
    helpItem1: 'साफ़ JPEG या PNG लें, अधिकतम 10 MiB और 20 MP। चमक से बचें और पूरा भाग दिखाएँ।',
    helpItem2: 'भाग पर खींचकर या पूरी फोटो चुनकर कम से कम 32 × 32 पिक्सेल का क्षेत्र तय करें। पुष्टि के बाद विश्लेषण शुरू करें।',
    helpItem3: 'साफ़ पैनल पर भी तीनों सुझाव जाँचें। फील्ड नोट्स में अवलोकन जोड़ें या विशेषज्ञ समीक्षा में नई फोटो मांगें। रिपोर्ट से प्रिंट निकालें।',
    workspaceBadge: 'सक्रिय कार्यक्षेत्र',
  },
};

const hiTerms: Record<string, string> = {
  // Vehicle parts
  side_panel: 'साइड पैनल',
  'side panel': 'साइड पैनल',
  'side panel (left)': 'साइड पैनल (बायां)',
  'side panel (right)': 'साइड पैनल (दायां)',
  'left side panel': 'बायां साइड पैनल',
  'right side panel': 'दायां साइड पैनल',
  front_mudguard: 'फ्रंट मडगार्ड',
  'front mudguard': 'फ्रंट मडगार्ड',

  // Roles & modes
  'field inspector': 'फील्ड निरीक्षक',
  'expert reviewer': 'विशेषज्ञ समीक्षक',
  'hub supervisor': 'हब पर्यवेक्षक',
  synthetic: 'परीक्षण छवि',
  real: 'वाहन फोटो',

  // Weekdays
  mon: 'सोम',
  tue: 'मंगल',
  wed: 'बुध',
  thu: 'गुरु',
  fri: 'शुक्र',
  sat: 'शनि',
  sun: 'रवि',

  // Job & inspection statuses
  completed: 'पूर्ण',
  running: 'चल रहा है',
  queued: 'कतार में',
  failed: 'विफल',
  pending: 'लंबित',
  draft: 'ड्राफ्ट',
  reviewed: 'समीक्षित',
  follow_up: 'अनुवर्ती कार्रवाई',
  'follow up': 'अनुवर्ती कार्रवाई',
  retake: 'पुनः फोटो',
  review_location: 'जाँच की जगह',
  inspect_highlighted_areas: 'चिह्नित जगहों को जाँचें',
  healthy_surfaces_also_receive_suggestions: 'सही सतहों पर भी सुझाव मिलते हैं',
  not_assessed: 'आकलन नहीं हुआ',
  analyzing_selected_region: 'चुने हुए क्षेत्र की जाँच हो रही है',
  review_required: 'समीक्षा आवश्यक',
  'review required': 'समीक्षा आवश्यक',
  needs_recapture: 'पुनः फोटो आवश्यक',
  'needs recapture': 'पुनः फोटो आवश्यक',
  no_candidate_in_captured_region: 'कैप्चर क्षेत्र में कोई समस्या नहीं',
  'no candidate in captured region': 'कैप्चर क्षेत्र में कोई समस्या नहीं',
  insufficient_reference_coverage: 'अपर्याप्त संदर्भ कवरेज',
  'insufficient reference coverage': 'अपर्याप्त संदर्भ कवरेज',
  low_ref_coverage: 'कम संदर्भ कवरेज',

  // Common observability / reasons / actions / findings
  clear: 'स्पष्ट',
  visible: 'दृश्यमान',
  partially_visible: 'आंशिक रूप से दृश्यमान',
  poor: 'कमजोर',
  good: 'अच्छा',
  ok: 'ठीक',
  glare: 'चमक (ग्लेयर)',
  blur: 'धुंधलापन',
  blurry: 'धुंधला',
  low_light: 'कम रोशनी',
  dark: 'अंधेरा',
  occlusion: 'अवरोध',
  framing: 'फ्रेमिंग',
  retake_photo: 'दोबारा फोटो लें',
  recapture: 'दोबारा फोटो लें',
  capture_closer: 'करीब से फोटो लें',
  adjust_angle: 'कोण बदलकर फोटो लें',
  expert_review: 'विशेषज्ञ समीक्षा',
  human_review: 'मानव समीक्षा',
  none: 'कोई नहीं',
  no_action: 'किसी कार्रवाई की आवश्यकता नहीं',
  surface_mark_candidate: 'सतह पर निशान की संभावना',
  scratch_candidate: 'खरोंच की संभावना',
  dent_candidate: 'डेंट की संभावना',
  crack_candidate: 'दरार की संभावना',
  crack_like_pattern_candidate: 'दरार जैसे पैटर्न की संभावना',
  unknown_visual_anomaly: 'अज्ञात दृश्य असामान्यता',
  'surface mark candidate & unknown visual anomaly flagged for review':
    'समीक्षा के लिए सतह पर निशान और अज्ञात दृश्य असामान्यता चिन्हित की गई',
  'surface glare detected; crack-like pattern candidate preserved':
    'सतह पर चमक मिली; दरार जैसे पैटर्न की संभावना सुरक्षित रखी गई',
  'insufficient reference coverage near lower mudguard edge':
    'निचले मडगार्ड किनारे के पास अपर्याप्त संदर्भ कवरेज',

  // Notifications
  'review queue updated': 'समीक्षा कतार अपडेट की गई',
  'ins-2026-0418 has 2 unconfirmed candidate regions.':
    'INS-2026-0418 में 2 अपुष्ट संभावित क्षेत्र हैं।',
  'recapture requested': 'पुनः फोटो का अनुरोध किया गया',
  'glare flagged on ins-2026-0416 right side panel photo.':
    'INS-2026-0416 दाएं साइड पैनल के फोटो में चमक पाई गई।',
  'inspection report ready': 'निरीक्षण रिपोर्ट तैयार है',
  'printable inspection packet prepared for ins-2026-0417.':
    'INS-2026-0417 के लिए प्रिंट योग्य निरीक्षण पैकेट तैयार है।',

  // Relative times
  '18m ago': '18 मिनट पहले',
  '18 mins ago': '18 मिनट पहले',
  '1h ago': '1 घंटे पहले',
  '1 hr ago': '1 घंटे पहले',
  '3h ago': '3 घंटे पहले',
  '3 hrs ago': '3 घंटे पहले',
};

export function localizeTerm(value: string, language: AppLanguage): string {
  const trimmed = value.trim();
  if (!trimmed) return value;
  if (language === 'hi') {
    const lowerKey = trimmed.toLowerCase();
    if (hiTerms[lowerKey]) return hiTerms[lowerKey];
    const spaceKey = lowerKey.replace(/_/g, ' ');
    if (hiTerms[spaceKey]) return hiTerms[spaceKey];
  }
  return trimmed.toLowerCase().replace(/_/g, ' ').replace(/^./, (c) => c.toUpperCase());
}

export function localizeDateTime(iso: string, language: AppLanguage): string {
  const locale = language === 'hi' ? 'hi-IN' : 'en-IN';
  return new Date(iso).toLocaleString(locale, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function localizeTableDate(dateStr: string, language: AppLanguage): string {
  if (language === 'en') return dateStr;
  return dateStr
    .replace(/\bDec\b/g, 'दिसं.')
    .replace(/\bJan\b/g, 'जन.')
    .replace(/\bFeb\b/g, 'फ़र.')
    .replace(/\bMar\b/g, 'मार्च')
    .replace(/\bApr\b/g, 'अप्रै.')
    .replace(/\bMay\b/g, 'मई')
    .replace(/\bJun\b/g, 'जून')
    .replace(/\bJul\b/g, 'जुल.')
    .replace(/\bAug\b/g, 'अग.')
    .replace(/\bSep\b/g, 'सितं.')
    .replace(/\bOct\b/g, 'अक्टू.')
    .replace(/\bNov\b/g, 'नवं.')
    .replace(/\bAM\b/g, 'सुबह')
    .replace(/\bPM\b/g, 'शाम');
}
