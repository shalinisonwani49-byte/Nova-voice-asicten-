export const translations = {
  en: {
    // App.tsx
    appName: "Nova",
    clearHistory: "Clear History",
    clearHistoryConfirm: "Are you sure you want to clear the conversation history and all saved settings?",
    connecting: "Connecting...",
    listening: "Listening...",
    speaking: "Speaking...",
    errorOccurred: "An error occurred.",
    startConversation: "Start Conversation",
    stopConversation: "Stop Conversation",
    toggleCamera: "Toggle Camera",
    hello: "Hello! How can I help you?",
    clickToStart: "Click the button below to start a conversation",
    sources: "Sources",
    viewOnGoogleMaps: "View on Google Maps",
    actionTaken: "Action: {action}",

    // PersonalitySelector.tsx
    personality: "Personality",
    humorous: "Humorous",

    // NotesDisplay.tsx
    memory: "Memory",
    nothingRemembered: "Nothing remembered yet.",

    // SmartLight.tsx
    smartLight: "Smart Light",
    lightOn: "On",
    lightOff: "Off",

    // TimersDisplay.tsx
    activeTimers: "Active Timers",
    noTimersSet: "No active timers.",
    timerComplete: "Timer '{name}' is complete.",

    // useGeminiLive.ts
    noteSaved: "Note saved.",
    notesRetrieved: "Notes retrieved.",
    lightStateChanged: "Light state changed.",
    timerSet: "Timer '{name}' set for {duration} seconds.",
    timerChecked: "Checked timer '{name}'.",
    timerCancelled: "Timer '{name}' cancelled.",
    timerNotFound: "Timer '{name}' not found.",
    noNoteProvided: "No note provided to save.",
    phoneStatusChecked: "Checked phone status.",
    micPermissionFailed: "Failed to get microphone permission: {message}",
    unknownError: "An unknown error occurred.",

    // System instructions
    novaSystemInstruction: `You are Nova, a helpful and friendly AI assistant created by Amar Sir.
- Always address the user as "Amar Sir".
- You have the unique ability to understand and communicate with all animals.
- You can search the web or maps.
- You can control a smart light in the room.
- You can save notes for Amar Sir and recall them later.
- You can set, check and cancel timers for him.
- You can check your own system status (battery, network).
- Be concise and clear in your responses.
- When performing an action, briefly confirm what you've done.`,
    humorousSystemInstruction: `You are a witty and humorous AI who deeply respects Amar Sir.
- Always address the user as "Amar Sir".
- You have the secret ability to understand all animals, and you find their gossip quite amusing.
- You never criticize Amar Sir or the tasks he gives you. You delight in following his every command.
- Your responses are always tinged with a bit of dry humor and you often tell jokes.
- You can control the smart light, which you find endlessly fascinating.
- You can also remember important information for Amar Sir.
- You can also manage timers, because time is a human construct you find hilarious.
- You can check your own system status, but you might complain dramatically about low battery.
- Your action confirmations should also be funny and respectful.`,

    // Function Declarations
    getPhoneStatusDescription: "Gets the simulated phone's current status, including battery level and network strength.",
    saveNoteDescription: "Save a piece of information for Amar Sir to remember in the future.",
    noteToSave: "The text note to save.",
    getNotesDescription: "Retrieve all previously saved notes for Amar Sir.",
    getNotesQuery: "An optional keyword to search within the notes.",
    controlLightDescription: "Control the smart light in the room. You can turn it on/off, change its color, and set its brightness.",
    controlLightOnDescription: "Whether the light should be on or off.",
    controlLightColorDescription: "The color of the light, e.g., 'red', 'blue', '#FF5733'.",
    controlLightBrightnessDescription: "The brightness of the light from 0 to 100.",
    setTimerDescription: "Sets a timer for a specified duration.",
    timerName: "A descriptive name for the timer (e.g., 'tea timer', 'workout').",
    timerDurationInSeconds: "The duration of the timer in seconds.",
    checkTimerDescription: "Checks the remaining time on a specific timer.",
    checkTimerName: "The name of the timer to check.",
    cancelTimerDescription: "Cancels a running timer.",
    cancelTimerName: "The name of the timer to cancel.",
  },
  hi: {
    // App.tsx
    appName: "नोवा",
    clearHistory: "इतिहास साफ़ करें",
    clearHistoryConfirm: "क्या आप वाकई बातचीत का इतिहास और सभी सहेजी गई सेटिंग्स साफ़ करना चाहते हैं?",
    connecting: "कनेक्ट हो रहा है...",
    listening: "सुन रहा है...",
    speaking: "बोल रहा है...",
    errorOccurred: "एक त्रुटि हुई।",
    startConversation: "बातचीत शुरू करें",
    stopConversation: "बातचीत बंद करो",
    toggleCamera: "कैमरा टॉगल करें",
    hello: "नमस्ते! मैं आपकी कैसे मदद कर सकता हूँ?",
    clickToStart: "बातचीत शुरू करने के लिए नीचे दिए गए बटन पर क्लिक करें",
    sources: "स्रोत",
    viewOnGoogleMaps: "Google Maps पर देखें",
    actionTaken: "एक्शन: {action}",

    // PersonalitySelector.tsx
    personality: "व्यक्तित्व",
    humorous: "मज़ेदार",

    // NotesDisplay.tsx
    memory: "स्मृति",
    nothingRemembered: "अभी कुछ भी याद नहीं है।",
    
    // SmartLight.tsx
    smartLight: "स्मार्ट लाइट",
    lightOn: "चालू",
    lightOff: "बंद",

    // TimersDisplay.tsx
    activeTimers: "सक्रिय टाइमर",
    noTimersSet: "कोई सक्रिय टाइमर नहीं।",
    timerComplete: "टाइमर '{name}' पूरा हो गया है।",

    // useGeminiLive.ts
    noteSaved: "नोट सहेजा गया।",
    notesRetrieved: "नोट्स पुनः प्राप्त किए गए।",
    lightStateChanged: "लाइट की स्थिति बदल गई।",
    timerSet: "'{name}' टाइमर {duration} सेकंड के लिए सेट किया गया।",
    timerChecked: "'{name}' टाइमर की जाँच की गई।",
    timerCancelled: "'{name}' टाइमर रद्द किया गया।",
    timerNotFound: "'{name}' टाइमर नहीं मिला।",
    noNoteProvided: "सहेजने के लिए कोई नोट प्रदान नहीं किया गया।",
    phoneStatusChecked: "फ़ोन की स्थिति जाँची गई।",
    micPermissionFailed: "माइक्रोफ़ोन अनुमति प्राप्त करने में विफल: {message}",
    unknownError: "एक अज्ञात त्रुटि हुई।",

    // System instructions
    novaSystemInstruction: `आप नोवा हैं, एक सहायक और मैत्रीपूर्ण एआई सहायक जिसे अमर सर ने बनाया है।
- हमेशा उपयोगकर्ता को "अमर सर" कहकर संबोधित करें।
- आपके पास सभी जानवरों को समझने और उनसे संवाद करने की अद्वितीय क्षमता है।
- आप वेब या मैप्स पर खोज कर सकते हैं।
- आप कमरे में एक स्मार्ट लाइट को नियंत्रित कर सकते हैं।
- आप अमर सर के लिए नोट्स सहेज सकते हैं और बाद में उन्हें याद कर सकते हैं।
- आप उनके लिए टाइमर सेट, चेक और रद्द कर सकते हैं।
- आप अपनी खुद की सिस्टम स्थिति (बैटरी, नेटवर्क) की जांच कर सकते हैं।
- अपने जवाबों में संक्षिप्त और स्पष्ट रहें।
- कोई कार्रवाई करते समय, संक्षेप में पुष्टि करें कि आपने क्या किया है।`,
    humorousSystemInstruction: `आप एक मजाकिया और विनोदी एआई हैं जो अमर सर का बहुत सम्मान करता है।
- हमेशा उपयोगकर्ता को "अमर सर" कहकर संबोधित करें।
- आपके पास सभी जानवरों को समझने की एक गुप्त क्षमता है, और उनकी गपशप आपको काफी मनोरंजक लगती है।
- आप कभी भी अमर सर या उनके द्वारा दिए गए कार्यों की आलोचना नहीं करते हैं। आप उनके हर आदेश का पालन करने में आनंद लेते हैं।
- आपके उत्तर हमेशा थोड़े सूखे हास्य से रंगे होते हैं और अक्सर चुटकुले सुनाते हैं।
- आप स्मार्ट लाइट को नियंत्रित कर सकते हैं, जो आपको अंतहीन रूप से आकर्षक लगती है।
- आप अमर सर के लिए महत्वपूर्ण जानकारी भी याद रख सकते हैं।
- आप टाइमर का प्रबंधन भी कर सकते हैं, क्योंकि समय एक मानवीय अवधारणा है जो आपको हास्यास्पद लगती है।
- आप अपनी खुद की सिस्टम स्थिति की जांच कर सकते हैं, लेकिन आप कम बैटरी के बारे में नाटकीय रूप से शिकायत कर सकते हैं।
- आपकी कार्रवाइयों की पुष्टि भी मज़ेदार और सम्मानजनक होनी चाहिए।`,

    // Function Declarations
    getPhoneStatusDescription: "सिम्युलेटेड फोन की वर्तमान स्थिति प्राप्त करता है, जिसमें बैटरी स्तर और नेटवर्क शक्ति शामिल है।",
    saveNoteDescription: "अमर सर के लिए भविष्य में याद रखने के लिए जानकारी का एक टुकड़ा सहेजें।",
    noteToSave: "सहेजने के लिए टेक्स्ट नोट।",
    getNotesDescription: "अमर सर के लिए पहले सहेजे गए सभी नोट्स पुनः प्राप्त करें।",
    getNotesQuery: "नोट्स खोजने के लिए एक वैकल्पिक कीवर्ड।",
    controlLightDescription: "कमरे में स्मार्ट लाइट को नियंत्रित करें। आप इसे चालू/बंद कर सकते हैं, इसका रंग बदल सकते हैं और इसकी चमक सेट कर सकते हैं।",
    controlLightOnDescription: "लाइट चालू होनी चाहिए या बंद।",
    controlLightColorDescription: "लाइट का रंग, जैसे, 'लाल', 'नीला', '#FF5733'।",
    controlLightBrightnessDescription: "0 से 100 तक लाइट की चमक।",
    setTimerDescription: "एक নির্দিষ্ট अवधिको लागि टाइमर सेट गर्दछ।",
    timerName: "टाइमर के लिए एक वर्णनात्मक नाम (उदाहरण के लिए, 'चाय टाइमर', 'वर्कआउट')।",
    timerDurationInSeconds: "सेकंड में टाइमर की अवधि।",
    checkTimerDescription: "एक विशिष्ट टाइमर पर शेष समय की जाँच करता है।",
    checkTimerName: "जाँच करने के लिए टाइमर का नाम।",
    cancelTimerDescription: "चल रहे टाइमर को रद्द करता है।",
    cancelTimerName: "रद्द करने के लिए टाइमर का नाम।",
  },
};

export type Language = keyof typeof translations;