/* =========================================================
   Civic Sathi – Language (EN/HI) & Theme (Light/Dark)
   ========================================================= */
"use strict";

(() => {
  const LANG_KEY = "civicsathi.lang";
  const THEME_KEY = "civicsathi.theme";

  const I18N = {
    en: {
      docTitle: "Civic Sathi | Smart Civic Issue Reporter",
      brandTag: "SMART CITY • BETTER LIVING",
      bannerTag: "YOUR CITY. YOUR VOICE.",
      heroTitle: "Small actions make<br> a <em>better city.</em>",
      authHeroSub: "Report civic issues, follow their progress, and help your municipality respond faster.",
      authNote: "Prototype login for demonstration only. Not production security.",
      roleCitizen: "Citizen",
      roleMunicipal: "Municipal authority",
      emailLabel: "Email",
      passwordLabel: "Password",
      loginBtn: "Log in <span>→</span>",
      demoAccount: "Demo account",
      fillCreds: "Fill credentials",
      createCitizenBtn: "Create a citizen account",
      registerTitle: "Create citizen account",
      fullNameLabel: "Full name",
      createAccountSubmit: "Create account",
      backToLogin: "Back to login",
      resetDemoBtn: "Reset demo data",
      sideCitizen: "CITIZEN",
      sideMunicipal: "MUNICIPAL DESK",
      navOverview: "<span>⌂</span> Overview",
      navReport: "<span>＋</span> Report an issue",
      navMyComplaints: "<span>◎</span> My complaints",
      navDashboard: "<span>▦</span> Dashboard",
      navManage: "<span>▤</span> Manage complaints",
      helpCitizenTitle: "Building a better city",
      helpCitizenBody: "Your report helps make public spaces safer and cleaner.",
      helpMunicipalTitle: "Serving the city",
      helpMunicipalBody: "Review pending reports and keep citizens updated.",
      citizenAccountLabel: "Citizen account",
      logout: "Log out",
      portalCitizen: "CITIZEN PORTAL",
      portalMunicipal: "MUNICIPAL AUTHORITY",
      cityIndore: "Indore, Madhya Pradesh",
      imcName: "Indore Municipal Corporation",
      reportIssueBtn: "＋ <span>Report an issue</span>",
      reportIssueArrow: "Report an issue <span>→</span>",
      welcomeBannerSub: "Notice a civic issue? Report it in a few simple steps and help your community thrive.",
      impactTitle: "Your impact at a glance",
      impactSub: "A quick look at the reports you have submitted.",
      demoDataChip: "DEMO DATA",
      statTotalReports: "Total reports",
      allYourReports: "All your reports",
      statUnderReview: "Under review",
      awaitingAction: "Awaiting action",
      statInProgress: "In progress",
      beingAddressed: "Being addressed",
      statResolved: "Resolved",
      resolutionRateHtml: '<i class="up" id="rate-note">0%</i> resolution rate',
      myReportsByStatus: "My reports by status",
      myReportsByStatusSub: "How your complaints are progressing",
      recentComplaints: "Recent complaints",
      recentComplaintsSub: "Your latest reports",
      viewAll: "View all →",
      howItWorks: "How it works",
      howItWorksSub: "Three simple steps to make a difference",
      step1Title: "Spot an issue",
      step1Sub: "Take a clear photo of the civic problem.",
      step2Title: "Submit a report",
      step2Sub: "Add its category and location details.",
      step3Title: "Track progress",
      step3Sub: "Follow updates until it is resolved.",
      trustNote: "✦   Every report counts toward a better neighbourhood.",
      reportPageHeading: "Report a civic issue",
      reportPageSub: "Share the details below. Your report will be added to the demo dashboard.",
      newReportChip: "NEW REPORT",
      sec1Title: "Issue details",
      sec1Sub: "Tell us what needs attention.",
      issueTitleLabel: "Issue title <sup>*</sup>",
      issueTitlePlaceholder: "e.g. Large pothole near the crossing",
      categoryLabel: "Issue category <sup>*</sup>",
      selectCategory: "Select a category",
      catPothole: "Pothole / Road damage",
      catGarbage: "Garbage accumulation",
      catWater: "Water leakage",
      catDrainage: "Drainage / Sewage",
      catStreetlight: "Streetlight issue",
      catInfrastructure: "Infrastructure",
      catOther: "Other",
      descriptionLabel: "Description <sup>*</sup>",
      descriptionPlaceholder: "Describe the issue and any helpful details...",
      sec2Title: "Photo evidence",
      sec2Sub: "Add a photo to help identify the issue.",
      uploadClick: "Click to upload an image",
      uploadHint: "PNG or JPG · up to 5 MB",
      sec3Title: "Issue location",
      sec3Sub: "Where should the team look?",
      areaLabel: "Area / landmark <sup>*</sup>",
      areaPlaceholder: "e.g. Vijay Nagar, near Scheme 54",
      latLabel: "Latitude <small>(optional)</small>",
      lngLabel: "Longitude <small>(optional)</small>",
      useLocationBtn: "⌖ Use my current location",
      locatingBtn: "Locating…",
      clearForm: "Clear form",
      submitReportBtn: "Submit report <span>→</span>",
      sideLocateTitle: "Help us locate it",
      sideLocateSub: "Accurate location details help the right civic team understand where the issue is.",
      mapPlaceholder: "Map preview appears after Maps integration",
      mapSearchPlaceholder: "Search area or landmark...",
      mapSearchBtn: "Find",
      mapHint: "Click anywhere on the map or drag the pin to autofill the address and coordinates.",
      mapSearching: "Searching location…",
      mapFetchingAddress: "Finding landmark & address…",
      mapPickedCoords: "Pin set at {lat}, {lng}",
      mapDetectedAddress: "Selected: {address}",
      mapSearchNotFound: "Could not find that place. Try another landmark or click on the map.",
      mapOfflineFallback: "Map tiles unavailable offline. You can still enter area and coordinates manually.",
      liveTrackLabel: "Live",
      liveTrackTitle: "Live track my current location",
      liveTrackOn: "Live GPS tracking enabled. Pin will follow your movement.",
      liveTrackOff: "Live GPS tracking stopped.",
      privacyNote: "▣   Prototype mode: reports are stored in the project Supabase database for demonstration.",
      trackPageHeading: "Track complaints",
      trackPageSub: "Enter a complaint ID to see its details and progress.",
      liveDemoView: "LIVE DEMO VIEW",
      complaintIdLabel: "Complaint ID",
      trackPlaceholder: "e.g. CS-1028",
      trackBtn: "Track <span>→</span>",
      myComplaintsTitle: "My complaints",
      myComplaintsSub: "Select a complaint ID to view its progress",
      citizenSearchPlaceholder: "⌕  Search by ID, category or area...",
      allStatuses: "All statuses",
      statusSubmitted: "Submitted",
      statusPending: "Pending",
      statusInProgress: "In Progress",
      statusResolved: "Resolved",
      statusRejected: "Rejected",
      thComplaint: "COMPLAINT",
      thLocation: "LOCATION",
      thDate: "DATE",
      thStatus: "STATUS",
      footerCopy: "© 2026 Civic Sathi",
      footerNote: "Prototype interface · Demo accounts only",
      adminOverviewTitle: "Complaint overview",
      adminOverviewSub: "Statistics across every complaint submitted by citizens.",
      adminDemoChip: "ADMIN DEMO",
      statTotalComplaints: "Total complaints",
      fromAllCitizens: "From all citizens",
      needReview: "Need review",
      assignedOngoing: "Assigned / ongoing",
      markedComplete: "Marked complete",
      closedWithoutAction: "Closed without action",
      statusDistribution: "Status distribution",
      statusDistributionSub: "Share of all complaints",
      complaintsWord: "complaints",
      complaintsByCategory: "Complaints by category",
      complaintsByCategorySub: "Where citizens report the most issues",
      needsAttention: "Needs attention",
      needsAttentionSub: "Pending complaints awaiting review",
      manageAll: "Manage all →",
      managePageTitle: "Manage complaints",
      managePageSub: "Open any report to see its photo and details, then update its status.",
      adminSearchPlaceholder: "⌕  Search by ID, issue or citizen...",
      allCategories: "All categories",
      adminLocationPlaceholder: "Filter by location...",
      allPriorities: "All priorities",
      priorityLow: "Low",
      priorityMedium: "Medium",
      priorityHigh: "High",
      thIdIssue: "ID / ISSUE",
      thReportedBy: "REPORTED BY",
      thReported: "REPORTED",
      thUpdateStatus: "UPDATE STATUS",
      // Dynamic strings
      pageOverview: "Overview",
      pageReport: "Report an issue",
      pageTrack: "Track your complaints",
      pageDashboard: "Municipal dashboard",
      pageManage: "Manage complaints",
      greetMorning: "Good morning",
      greetAfternoon: "Good afternoon",
      greetEvening: "Good evening",
      loginCitizenTitle: "Citizen login",
      loginCitizenSub: "Report civic issues and track your own complaints.",
      loginCitizenHint: "Aarav Sharma: citizen@civicsathi.in / citizen123. Second citizen: priya@civicsathi.in / citizen123.",
      loginMunicipalTitle: "Municipal authority login",
      loginMunicipalSub: "Review and resolve complaints from every citizen.",
      loginMunicipalHint: "Rakesh Joshi: officer@imc.gov.in / officer123.",
      waiting: "Waiting",
      reportedOn: "Reported",
      locationField: "Location",
      priorityField: "Priority",
      coordinatesField: "Coordinates",
      notProvided: "Not provided",
      reportedByField: "Reported by",
      descriptionField: "Description",
      updatesAndHistory: "Updates and history",
      updateStatusHeading: "Update status",
      remarkPlaceholder: "Remark for the citizen (optional)",
      saveUpdate: "Save update",
      viewBtn: "View",
      noMatchingComplaints: "No matching complaints found.",
      trackEmptyPrompt: "Enter a complaint ID above, or select one from the table below.",
      noReportsYet: "You haven’t reported anything yet.",
      noPendingComplaints: "No pending complaints. Great work!",
      rejectedCountNote: "{n} rejected",
      errTitle: "Please enter a title (at least 3 characters).",
      errCategory: "Please select an issue category.",
      errDescription: "Please describe the issue (at least 10 characters).",
      errArea: "Please enter the area or a nearby landmark.",
      errLat: "Latitude must be a number between -90 and 90.",
      errLng: "Longitude must be a number between -180 and 180.",
      errImageType: "Please choose an image file (PNG or JPG).",
      errImageSize: "The image must be smaller than {n} MB.",
      errImageRead: "That image couldn't be read. Please try another file.",
      errFixFields: "Please fix the highlighted fields.",
      errSubmitGeneric: "Something went wrong while submitting. Please try again.",
      toastSubmittedNoPhoto: "Report submitted ({id}), but the photo was too large to store.",
      toastSubmitted: "Report submitted! Your complaint ID is {id}",
      aiSuggested: "✦ Suggested category:",
      useThis: "Use this",
      geoUnsupported: "Geolocation is not supported by this browser.",
      geoAdded: "Location added to the form.",
      geoDenied: "Location permission denied. Please enter the area manually.",
      geoFailed: "Couldn't get your location. Please enter the area manually.",
      errEnterTrackId: "Please enter a complaint ID.",
      errNotFoundId: "No complaint found with ID {id} in your account. Check the ID and try again.",
      toastStatusUpdated: "{id} status updated to {status}",
      toastUpdated: "{id} updated to {status}",
      confirmReset: "Reset all demo users and complaints to the original sample data?",
      toastResetDone: "Demo data has been reset.",
      toastLoggedOut: "You have been logged out.",
      toastWelcome: "Welcome, {name}",
      langToggleLabel: "हिंदी",
      langToggleTitle: "हिंदी में बदलें",
      themeLightLabel: "Light",
      themeDarkLabel: "Dark",
      themeToDarkTitle: "Switch to dark mode",
      themeToLightTitle: "Switch to light mode"
    },
    hi: {
      docTitle: "Civic Sathi | स्मार्ट नागरिक समस्या पोर्टल",
      brandTag: "स्मार्ट सिटी • बेहतर जीवन",
      bannerTag: "आपका शहर। आपकी आवाज़।",
      heroTitle: "छोटे कदम बनाते हैं<br> एक <em>बेहतर शहर।</em>",
      authHeroSub: "नागरिक समस्याएं दर्ज करें, उनकी स्थिति देखें और अपने नगर निगम की त्वरित मदद करें।",
      authNote: "यह केवल डेमो लॉगिन है। प्रोडक्शन सुरक्षा के लिए नहीं है।",
      roleCitizen: "नागरिक",
      roleMunicipal: "नगर निगम अधिकारी",
      emailLabel: "ईमेल",
      passwordLabel: "पासवर्ड",
      loginBtn: "लॉग इन करें <span>→</span>",
      demoAccount: "डेमो खाता",
      fillCreds: "विवरण भरें",
      createCitizenBtn: "नया नागरिक खाता बनाएं",
      registerTitle: "नागरिक खाता बनाएं",
      fullNameLabel: "पूरा नाम",
      createAccountSubmit: "खाता बनाएं",
      backToLogin: "लॉगिन पर वापस जाएं",
      resetDemoBtn: "डेमो डेटा रीसेट करें",
      sideCitizen: "नागरिक",
      sideMunicipal: "नगर निगम डेस्क",
      navOverview: "<span>⌂</span> अवलोकन",
      navReport: "<span>＋</span> समस्या दर्ज करें",
      navMyComplaints: "<span>◎</span> मेरी शिकायतें",
      navDashboard: "<span>▦</span> डैशबोर्ड",
      navManage: "<span>▤</span> शिकायत प्रबंधन",
      helpCitizenTitle: "बेहतर शहर का निर्माण",
      helpCitizenBody: "आपकी रिपोर्ट सार्वजनिक स्थानों को सुरक्षित और स्वच्छ बनाने में मदद करती है।",
      helpMunicipalTitle: "शहर की सेवा में",
      helpMunicipalBody: "लंबित शिकायतों की समीक्षा करें और नागरिकों को अपडेट रखें।",
      citizenAccountLabel: "नागरिक खाता",
      logout: "लॉग आउट",
      portalCitizen: "नागरिक पोर्टल",
      portalMunicipal: "नगर निगम प्राधिकरण",
      cityIndore: "इंदौर, मध्य प्रदेश",
      imcName: "इंदौर नगर निगम",
      reportIssueBtn: "＋ <span>समस्या दर्ज करें</span>",
      reportIssueArrow: "समस्या दर्ज करें <span>→</span>",
      welcomeBannerSub: "कोई नागरिक समस्या दिखी? कुछ आसान चरणों में दर्ज करें और अपने क्षेत्र को बेहतर बनाएं।",
      impactTitle: "आपका योगदान एक नज़र में",
      impactSub: "आपके द्वारा दर्ज की गई शिकायतों का संक्षिप्त विवरण।",
      demoDataChip: "डेमो डेटा",
      statTotalReports: "कुल शिकायतें",
      allYourReports: "आपकी सभी शिकायतें",
      statUnderReview: "समीक्षाधीन",
      awaitingAction: "कार्रवाई की प्रतीक्षा",
      statInProgress: "प्रगति पर",
      beingAddressed: "कार्य जारी है",
      statResolved: "समाधान हो गया",
      resolutionRateHtml: '<i class="up" id="rate-note">0%</i> समाधान दर',
      myReportsByStatus: "स्थिति के अनुसार मेरी शिकायतें",
      myReportsByStatusSub: "आपकी शिकायतों की प्रगति",
      recentComplaints: "हाल की शिकायतें",
      recentComplaintsSub: "आपकी नवीनतम रिपोर्ट",
      viewAll: "सभी देखें →",
      howItWorks: "यह कैसे काम करता है",
      howItWorksSub: "बदलाव लाने के तीन आसान चरण",
      step1Title: "समस्या पहचानें",
      step1Sub: "नागरिक समस्या की एक स्पष्ट फ़ोटो लें।",
      step2Title: "रिपोर्ट दर्ज करें",
      step2Sub: "श्रेणी और स्थान का विवरण जोड़ें।",
      step3Title: "प्रगति ट्रैक करें",
      step3Sub: "समाधान होने तक हर अपडेट देखें।",
      trustNote: "✦   हर रिपोर्ट बेहतर मोहल्ले और शहर की ओर एक कदम है।",
      reportPageHeading: "नागरिक समस्या दर्ज करें",
      reportPageSub: "नीचे विवरण भरें। आपकी रिपोर्ट डेमो डैशबोर्ड में जुड़ जाएगी।",
      newReportChip: "नई रिपोर्ट",
      sec1Title: "समस्या का विवरण",
      sec1Sub: "बताएं कि किस बात पर ध्यान देने की आवश्यकता है।",
      issueTitleLabel: "समस्या का शीर्षक <sup>*</sup>",
      issueTitlePlaceholder: "जैसे: चौराहे के पास बड़ा गड्ढा",
      categoryLabel: "समस्या श्रेणी <sup>*</sup>",
      selectCategory: "श्रेणी चुनें",
      catPothole: "गड्ढा / सड़क क्षति",
      catGarbage: "कचरा जमाव",
      catWater: "पानी का रिसाव",
      catDrainage: "जल निकासी / सीवेज",
      catStreetlight: "स्ट्रीटलाइट समस्या",
      catInfrastructure: "बुनियादी ढांचा",
      catOther: "अन्य",
      descriptionLabel: "विवरण <sup>*</sup>",
      descriptionPlaceholder: "समस्या और अन्य उपयोगी जानकारी लिखें...",
      sec2Title: "फ़ोटो प्रमाण",
      sec2Sub: "समस्या पहचानने के लिए एक फ़ोटो जोड़ें।",
      uploadClick: "फ़ोटो अपलोड करने के लिए क्लिक करें",
      uploadHint: "PNG या JPG · अधिकतम 5 MB",
      sec3Title: "समस्या का स्थान",
      sec3Sub: "टीम को कहाँ जांच करनी चाहिए?",
      areaLabel: "क्षेत्र / लैंडमार्क <sup>*</sup>",
      areaPlaceholder: "जैसे: विजय नगर, स्कीम 54 के पास",
      latLabel: "अक्षांश <small>(वैकल्पिक)</small>",
      lngLabel: "देशांतर <small>(वैकल्पिक)</small>",
      useLocationBtn: "⌖ मेरा वर्तमान स्थान उपयोग करें",
      locatingBtn: "स्थान खोजा जा रहा है…",
      clearForm: "फ़ॉर्म साफ़ करें",
      submitReportBtn: "रिपोर्ट सबमिट करें <span>→</span>",
      sideLocateTitle: "सही स्थान बताएं",
      sideLocateSub: "सटीक स्थान की जानकारी सही टीम को समस्या तक जल्दी पहुँचने में मदद करती है।",
      mapPlaceholder: "मैप्स एकीकरण के बाद मानचित्र पूर्वावलोकन दिखेगा",
      mapSearchPlaceholder: "क्षेत्र या लैंडमार्क खोजें...",
      mapSearchBtn: "खोजें",
      mapHint: "पता और निर्देशांक अपने आप भरने के लिए मानचित्र पर क्लिक करें या पिन को खींचें।",
      mapSearching: "स्थान खोजा जा रहा है…",
      mapFetchingAddress: "लैंडमार्क और पता खोजा जा रहा है…",
      mapPickedCoords: "पिन सेट किया गया: {lat}, {lng}",
      mapDetectedAddress: "चयनित स्थान: {address}",
      mapSearchNotFound: "वह स्थान नहीं मिला। कोई अन्य लैंडमार्क आज़माएं या मानचित्र पर क्लिक करें।",
      mapOfflineFallback: "ऑफ़लाइन होने के कारण मानचित्र उपलब्ध नहीं है। आप क्षेत्र और निर्देशांक मैन्युअल रूप से दर्ज कर सकते हैं।",
      liveTrackLabel: "लाइव",
      liveTrackTitle: "मेरा वर्तमान स्थान लाइव ट्रैक करें",
      liveTrackOn: "लाइव जीपीएस ट्रैकिंग चालू है। पिन आपके स्थान के अनुसार अपडेट होगा।",
      liveTrackOff: "लाइव जीपीएस ट्रैकिंग बंद कर दी गई।",
      privacyNote: "▣   प्रोटोटाइप मोड: डेमो के लिए रिपोर्ट प्रोजेक्ट के Supabase डेटाबेस में सहेजी जाती हैं।",
      trackPageHeading: "शिकायत ट्रैक करें",
      trackPageSub: "विवरण और प्रगति देखने के लिए शिकायत आईडी दर्ज करें।",
      liveDemoView: "लाइव डेमो दृश्य",
      complaintIdLabel: "शिकायत आईडी",
      trackPlaceholder: "जैसे: CS-1028",
      trackBtn: "ट्रैक करें <span>→</span>",
      myComplaintsTitle: "मेरी शिकायतें",
      myComplaintsSub: "प्रगति देखने के लिए किसी शिकायत आईडी पर क्लिक करें",
      citizenSearchPlaceholder: "⌕  आईडी, श्रेणी या क्षेत्र से खोजें...",
      allStatuses: "सभी स्थितियाँ",
      statusSubmitted: "दर्ज",
      statusPending: "लंबित",
      statusInProgress: "प्रगति पर",
      statusResolved: "समाधान हो गया",
      statusRejected: "अस्वीकृत",
      thComplaint: "शिकायत",
      thLocation: "स्थान",
      thDate: "दिनांक",
      thStatus: "स्थिति",
      footerCopy: "© 2026 Civic Sathi",
      footerNote: "प्रोटोटाइप इंटरफ़ेस · केवल डेमो खाते",
      adminOverviewTitle: "शिकायत अवलोकन",
      adminOverviewSub: "नागरिकों द्वारा दर्ज सभी शिकायतों के आँकड़े।",
      adminDemoChip: "एडमिन डेमो",
      statTotalComplaints: "कुल शिकायतें",
      fromAllCitizens: "सभी नागरिकों से",
      needReview: "समीक्षा आवश्यक",
      assignedOngoing: "सौंपा गया / जारी",
      markedComplete: "पूर्ण चिह्नित",
      closedWithoutAction: "कार्रवाई के बिना बंद",
      statusDistribution: "स्थिति वितरण",
      statusDistributionSub: "सभी शिकायतों का अनुपात",
      complaintsWord: "शिकायतें",
      complaintsByCategory: "श्रेणी के अनुसार शिकायतें",
      complaintsByCategorySub: "नागरिक कहाँ सबसे अधिक समस्याएं दर्ज करते हैं",
      needsAttention: "ध्यान देने योग्य",
      needsAttentionSub: "समीक्षा की प्रतीक्षा में लंबित शिकायतें",
      manageAll: "सभी प्रबंधित करें →",
      managePageTitle: "शिकायत प्रबंधन",
      managePageSub: "फ़ोटो व विवरण देखने के लिए कोई रिपोर्ट खोलें, फिर उसकी स्थिति अपडेट करें।",
      adminSearchPlaceholder: "⌕  आईडी, समस्या या नागरिक से खोजें...",
      allCategories: "सभी श्रेणियाँ",
      adminLocationPlaceholder: "स्थान से फ़िल्टर करें...",
      allPriorities: "सभी प्राथमिकताएं",
      priorityLow: "कम",
      priorityMedium: "मध्यम",
      priorityHigh: "उच्च",
      thIdIssue: "आईडी / समस्या",
      thReportedBy: "शिकायतकर्ता",
      thReported: "दर्ज दिनांक",
      thUpdateStatus: "स्थिति अपडेट करें",
      // Dynamic strings
      pageOverview: "अवलोकन",
      pageReport: "समस्या दर्ज करें",
      pageTrack: "मेरी शिकायतें ट्रैक करें",
      pageDashboard: "नगर निगम डैशबोर्ड",
      pageManage: "शिकायत प्रबंधन",
      greetMorning: "सुप्रभात",
      greetAfternoon: "नमस्कार",
      greetEvening: "शुभ संध्या",
      loginCitizenTitle: "नागरिक लॉगिन",
      loginCitizenSub: "नागरिक समस्याएं दर्ज करें और अपनी शिकायतों को ट्रैक करें।",
      loginCitizenHint: "आरव शर्मा: citizen@civicsathi.in / citizen123. दूसरा नागरिक: priya@civicsathi.in / citizen123.",
      loginMunicipalTitle: "नगर निगम अधिकारी लॉगिन",
      loginMunicipalSub: "सभी नागरिकों की शिकायतों की समीक्षा और समाधान करें।",
      loginMunicipalHint: "राकेश जोशी: officer@imc.gov.in / officer123.",
      waiting: "प्रतीक्षारत",
      reportedOn: "दर्ज",
      locationField: "स्थान",
      priorityField: "प्राथमिकता",
      coordinatesField: "निर्देशांक",
      notProvided: "उपलब्ध नहीं",
      reportedByField: "शिकायतकर्ता",
      descriptionField: "विवरण",
      updatesAndHistory: "अपडेट और इतिहास",
      updateStatusHeading: "स्थिति अपडेट करें",
      remarkPlaceholder: "नागरिक के लिए टिप्पणी (वैकल्पिक)",
      saveUpdate: "अपडेट सहेजें",
      viewBtn: "देखें",
      noMatchingComplaints: "कोई मेल खाती शिकायत नहीं मिली।",
      trackEmptyPrompt: "ऊपर शिकायत आईडी दर्ज करें, या नीचे दी गई तालिका से चुनें।",
      noReportsYet: "आपने अभी तक कोई शिकायत दर्ज नहीं की है।",
      noPendingComplaints: "कोई लंबित शिकायत नहीं है। बढ़िया कार्य!",
      rejectedCountNote: "{n} अस्वीकृत",
      errTitle: "कृपया शीर्षक दर्ज करें (कम से कम 3 अक्षर)।",
      errCategory: "कृपया समस्या श्रेणी चुनें।",
      errDescription: "कृपया समस्या का विवरण लिखें (कम से कम 10 अक्षर)।",
      errArea: "कृपया क्षेत्र या पास का लैंडमार्क दर्ज करें।",
      errLat: "अक्षांश -90 से 90 के बीच की संख्या होनी चाहिए।",
      errLng: "देशांतर -180 से 180 के बीच की संख्या होनी चाहिए।",
      errImageType: "कृपया एक इमेज फ़ाइल चुनें (PNG या JPG)।",
      errImageSize: "इमेज का आकार {n} MB से कम होना चाहिए।",
      errImageRead: "यह इमेज पढ़ी नहीं जा सकी। कृपया दूसरी फ़ाइल चुनें।",
      errFixFields: "कृपया चिह्नित फ़ील्ड को सही करें।",
      errSubmitGeneric: "सबमिट करते समय कुछ गलत हो गया। कृपया पुनः प्रयास करें।",
      toastSubmittedNoPhoto: "रिपोर्ट दर्ज हो गई ({id}), लेकिन फ़ोटो सहेजने के लिए बहुत बड़ी थी।",
      toastSubmitted: "रिपोर्ट दर्ज हो गई! आपकी शिकायत आईडी है: {id}",
      aiSuggested: "✦ सुझाई गई श्रेणी:",
      useThis: "यह चुनें",
      geoUnsupported: "यह ब्राउज़र लोकेशन सेवा का समर्थन नहीं करता।",
      geoAdded: "फ़ॉर्म में स्थान जोड़ दिया गया है।",
      geoDenied: "स्थान अनुमति अस्वीकार की गई। कृपया क्षेत्र मैन्युअल रूप से दर्ज करें।",
      geoFailed: "आपका स्थान प्राप्त नहीं हो सका। कृपया क्षेत्र मैन्युअल रूप से दर्ज करें।",
      errEnterTrackId: "कृपया शिकायत आईडी दर्ज करें।",
      errNotFoundId: "आपके खाते में आईडी {id} वाली कोई शिकायत नहीं मिली। कृपया आईडी जांचें।",
      toastStatusUpdated: "{id} की स्थिति अपडेट होकर {status} हो गई",
      toastUpdated: "{id} अपडेट होकर {status} हो गया",
      confirmReset: "क्या सभी डेमो उपयोगकर्ताओं और शिकायतों को मूल सैंपल डेटा पर रीसेट करना है?",
      toastResetDone: "डेमो डेटा रीसेट हो गया है।",
      toastLoggedOut: "आप लॉग आउट हो गए हैं।",
      toastWelcome: "स्वागत है, {name}",
      langToggleLabel: "English",
      langToggleTitle: "Switch to English",
      themeLightLabel: "लाइट",
      themeDarkLabel: "डार्क",
      themeToDarkTitle: "डार्क मोड चालू करें",
      themeToLightTitle: "लाइट मोड चालू करें"
    }
  };

  const STATUS_KEYS = {
    Submitted: "statusSubmitted",
    Pending: "statusPending",
    "In Progress": "statusInProgress",
    Resolved: "statusResolved",
    Rejected: "statusRejected"
  };

  const PRIORITY_KEYS = {
    Low: "priorityLow",
    Medium: "priorityMedium",
    High: "priorityHigh"
  };

  const CATEGORY_KEYS = {
    "Pothole / Road damage": "catPothole",
    "Garbage accumulation": "catGarbage",
    "Water leakage": "catWater",
    "Drainage / Sewage": "catDrainage",
    "Streetlight issue": "catStreetlight",
    Infrastructure: "catInfrastructure",
    Other: "catOther"
  };

  let currentLang = localStorage.getItem(LANG_KEY) === "hi" ? "hi" : "en";
  let currentTheme = localStorage.getItem(THEME_KEY) === "dark" ? "dark" : "light";
  const listeners = [];

  function t(key, vars = {}) {
    const dict = I18N[currentLang] || I18N.en;
    let str = dict[key] ?? I18N.en[key] ?? key;
    for (const [k, v] of Object.entries(vars)) {
      str = str.replaceAll(`{${k}}`, String(v));
    }
    return str;
  }

  function translateValue(map, value) {
    const key = map[value];
    return key ? t(key) : value;
  }

  function applyTheme(theme = currentTheme) {
    currentTheme = theme === "dark" ? "dark" : "light";
    document.documentElement.dataset.theme = currentTheme;
    document.documentElement.classList.toggle("theme-dark", currentTheme === "dark");
    try { localStorage.setItem(THEME_KEY, currentTheme); } catch { /* ignore */ }
    updateToggleButtons();
  }

  function updateToggleButtons() {
    document.querySelectorAll("[data-lang-toggle]").forEach(btn => {
      btn.querySelectorAll("[data-lang-opt]").forEach(pill => {
        pill.classList.toggle("active", pill.dataset.langOpt === currentLang);
      });
      btn.title = t("langToggleTitle");
      btn.setAttribute("aria-label", t("langToggleTitle"));
      btn.setAttribute("aria-pressed", String(currentLang === "hi"));
    });
    document.querySelectorAll("[data-theme-toggle]").forEach(btn => {
      const isDark = currentTheme === "dark";
      const label = btn.querySelector(".theme-switch-label");
      if (label) label.textContent = isDark ? t("themeDarkLabel") : t("themeLightLabel");
      const title = isDark ? t("themeToLightTitle") : t("themeToDarkTitle");
      btn.title = title;
      btn.setAttribute("aria-label", title);
      btn.setAttribute("aria-checked", String(isDark));
    });
  }

  function applyTranslations(lang = currentLang) {
    currentLang = lang === "hi" ? "hi" : "en";
    document.documentElement.lang = currentLang;
    document.title = t("docTitle");
    try { localStorage.setItem(LANG_KEY, currentLang); } catch { /* ignore */ }

    document.querySelectorAll("[data-i18n]").forEach(el => {
      el.textContent = t(el.dataset.i18n);
    });
    document.querySelectorAll("[data-i18n-html]").forEach(el => {
      el.innerHTML = t(el.dataset.i18nHtml);
    });
    document.querySelectorAll("[data-i18n-placeholder]").forEach(el => {
      el.placeholder = t(el.dataset.i18nPlaceholder);
    });
    document.querySelectorAll("[data-i18n-title]").forEach(el => {
      el.title = t(el.dataset.i18nTitle);
    });
    document.querySelectorAll("[data-i18n-aria]").forEach(el => {
      el.setAttribute("aria-label", t(el.dataset.i18nAria));
    });
    updateToggleButtons();
  }

  function toggleLang() {
    applyTranslations(currentLang === "en" ? "hi" : "en");
    listeners.forEach(fn => fn({ lang: currentLang, theme: currentTheme }));
  }

  function toggleTheme() {
    applyTheme(currentTheme === "dark" ? "light" : "dark");
    listeners.forEach(fn => fn({ lang: currentLang, theme: currentTheme }));
  }

  document.addEventListener("click", e => {
    if (e.target.closest("[data-lang-toggle]")) toggleLang();
    else if (e.target.closest("[data-theme-toggle]")) toggleTheme();
  });

  // Apply saved theme immediately; translations run after DOM is parsed.
  applyTheme(currentTheme);
  applyTranslations(currentLang);

  window.CivicI18n = {
    t,
    getLang: () => currentLang,
    getLocale: () => (currentLang === "hi" ? "hi-IN" : "en-IN"),
    getTheme: () => currentTheme,
    tStatus: s => translateValue(STATUS_KEYS, s),
    tPriority: p => translateValue(PRIORITY_KEYS, p || "Medium"),
    tCategory: c => translateValue(CATEGORY_KEYS, c),
    applyTranslations,
    onChange: fn => listeners.push(fn)
  };
})();
