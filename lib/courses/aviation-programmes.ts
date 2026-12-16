export type AviationProgramme = {
  slug: string; title: string; titleLead: string; titleAccent: string; headline: string;
  intro: string; overview: [string, string, string]; facts: [string, string, string];
  learning: [{ title: string; text: string }, { title: string; text: string }, { title: string; text: string }];
  faqs: [string, string][];
};

export const aviationProgrammes: AviationProgramme[] = [
  {
    slug: "pilot-training", title: "Pilot Training", titleLead: "Pilot", titleAccent: "Training",
    headline: "Take the first step towards the cockpit.",
    intro: "Explore a pathway into flying through aviation theory, practical flight training and guidance at ASET. Discover the knowledge and preparation involved in pursuing a professional pilot licence.",
    overview: ["Pilot training introduces aspiring pilots to the theory, skills and discipline involved in flying. ASET describes a pathway combining B.Sc. Aviation, ground classes and flight training guidance.", "Students can discuss theory preparation and flight training at ASET Flying School in Thoothukudi with the admissions team. Training plans, schedules and costs should be confirmed before enrolment.", "A professional flying career requires the applicable flight training, examinations, medical assessments and licences. Further qualifications and employer requirements may apply."],
    facts: ["B.Sc. + pilot pathway", "3 years + CPL", "10+2 with PCM"],
    learning: [{title:"Aviation theory",text:"Explore subjects such as air navigation, meteorology, aircraft systems and air regulations."},{title:"Flight training",text:"Develop flying skills through a structured training pathway under qualified instruction."},{title:"Licensing preparation",text:"Understand the examinations, medical requirements and flight training involved in the CPL pathway."}],
    faqs: [["Does the course guarantee a pilot licence?", "No. A licence requires meeting applicable training, examination, medical and regulatory requirements."],["Where is flight training offered?", "ASET lists its flying school in Thoothukudi. Contact admissions for current training arrangements and availability."],["What is the eligibility?", "ASET lists PCM in HSC for this pathway. Contact admissions for current academic, medical and other requirements."]],
  },
  {
    slug:"dgca-ground-classes", title:"DGCA Ground Classes, RTR Exam & DGCA Exam Preparation", titleLead:"DGCA Ground Classes", titleAccent:"RTR & DGCA Exam Preparation",
    headline:"Build a strong foundation for your pilot theory and exams.",
    intro:"Prepare for your aviation journey with DGCA ground classes, RTR exam guidance and DGCA exam preparation at ASET's aviation department.",
    overview:["This combined programme supports aspiring pilots as they study aviation theory and prepare for the DGCA and RTR examinations relevant to their pilot pathway.","Students can explore aviation topics such as navigation, meteorology, aircraft systems and air regulations, alongside radio communication and examination preparation. Contact ASET to confirm the current syllabus and teaching arrangements.","Ground classes and examination preparation form part of a wider pilot journey. Flight training, examinations, medical assessments and licences are subject to separate requirements."],
    facts:["Ground classes & exam preparation", "6 months", "10+2 with PCM"],
    learning:[{title:"DGCA ground classes",text:"Explore aviation theory including navigation, meteorology, aircraft systems and air regulations."},{title:"RTR exam preparation",text:"Develop familiarity with aviation radio communication and prepare for the RTR examination."},{title:"DGCA exam preparation",text:"Review aviation theory, practise applying concepts and prepare for relevant DGCA examinations."}],
    faqs:[["What does this programme cover?","It combines DGCA ground classes, RTR exam guidance and DGCA exam preparation. Ask admissions for the current syllabus and schedule."],["How long is the programme?","ASET lists six months for this combined programme. Confirm the current schedule with admissions."],["What is the eligibility?","ASET lists PCM in HSC. Contact admissions to confirm current eligibility and requirements."],["Do ground classes alone qualify me to fly?","No. A pilot licence also requires applicable flight training, medical assessments, examinations and regulatory approval."]],
  },
  {
    slug:"bba-airline-airport-management", title:"BBA Airline & Airport Management", titleLead:"BBA", titleAccent:"Airline & Airport Management",
    headline:"Build your future in the business of aviation.",
    intro:"Explore how airlines and airports operate, and develop a foundation in business, service and aviation management with ASET College.",
    overview:["The BBA in Airline & Airport Management offers an undergraduate pathway for students interested in the business and operations of aviation.","Explore how airport teams, airlines and customer-facing services work together, alongside broader management and professional skills. Contact admissions for the current curriculum.","Graduates can explore opportunities in airline services, airport operations, ground handling and related roles, or consider further study. Opportunities depend on skills and employer requirements."],
    facts:["Undergraduate degree", "3 years", "HSC"],
    learning:[{title:"Airline operations",text:"Explore the services and teams that support airline operations and passenger journeys."},{title:"Airport management",text:"Understand the coordination of airport facilities, ground services and operations."},{title:"Business & people skills",text:"Develop an awareness of communication, customer service and management in aviation."}],
    faqs:[["What is this BBA about?","It is an undergraduate programme focused on airline and airport management and the business of aviation."],["How long is the programme?","ASET lists the BBA as a three-year programme. Confirm current details with admissions."],["What careers can I explore?","Depending on skills and employer requirements, graduates can explore airline services, airport operations and related ground roles."]],
  },
  {
    slug:"mba-airline-airport-management", title:"MBA Airline & Airport Management", titleLead:"MBA", titleAccent:"Airline & Airport Management",
    headline:"Take your aviation ambitions further.",
    intro:"Explore management, leadership and operational challenges in the airline and airport industry through ASET's postgraduate aviation pathway.",
    overview:["The MBA in Airline & Airport Management is a postgraduate pathway for graduates interested in the management of aviation businesses and services.","Students can explore airline and airport operations alongside management and professional skills. Contact admissions for the current curriculum, delivery and eligibility requirements.","Graduates may explore management and operational roles across aviation and related service organisations, depending on their experience, skills and employer requirements."],
    facts:["Postgraduate degree", "2 years", "Any degree"],
    learning:[{title:"Aviation management",text:"Explore how airline and airport organisations plan and manage their operations."},{title:"Operations & service",text:"Understand the coordination of teams, processes and the passenger experience."},{title:"Leadership & strategy",text:"Develop a management perspective on decision-making and professional growth."}],
    faqs:[["Who can enquire about the MBA?","ASET lists any degree as the eligibility requirement. Contact admissions for current requirements and selection details."],["How long is the programme?","ASET lists the MBA as a two-year programme. Confirm current details with admissions."],["What opportunities can graduates explore?","Depending on experience and employer requirements, graduates may explore airline, airport and related service management roles."]],
  },
];
